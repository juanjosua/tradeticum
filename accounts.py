"""Accounts and progress sync. Progress is one JSON blob per user (quiz scores, drills, trades, calculator);
the browser keeps working without an account and pushes the blob here when logged in."""
import hashlib
import hmac
import json
import os
import secrets
import sqlite3
import time
from collections import defaultdict

from fastapi import APIRouter, HTTPException, Request, Response
from pydantic import BaseModel, Field

DB = os.environ.get("TRADETICUM_DB", os.path.join(os.path.dirname(__file__), "tradeticum.db"))
COOKIE, YEAR = "tt_session", 365 * 86400
MAX_PROGRESS = 1_000_000  # bytes; roughly 3-5k trainer trades plus a journal, archived samples included
router = APIRouter(prefix="/api")
_fails: dict = defaultdict(list)
_recent: dict = defaultdict(list)  # shortcut: keys never expire, fine at this traffic; prune if memory grows
SIGNUPS, PUSHES = (5, 3600), (60, 300)  # (max, seconds): sign-ups per IP, progress saves per user


def db():
    c = sqlite3.connect(DB)
    c.execute("PRAGMA foreign_keys = ON")
    return c


with db() as c:
    c.executescript("""
    CREATE TABLE IF NOT EXISTS users (id INTEGER PRIMARY KEY, username TEXT UNIQUE NOT NULL COLLATE NOCASE,
        pw TEXT NOT NULL, progress TEXT, created INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS sessions (token_hash TEXT PRIMARY KEY,
        user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE, expires INTEGER NOT NULL);""")


def _hash_pw(pw: str, salt: bytes | None = None) -> str:
    salt = salt or secrets.token_bytes(16)
    return salt.hex() + ":" + hashlib.scrypt(pw.encode(), salt=salt, n=2**14, r=8, p=1).hex()


def _check_pw(pw: str, stored: str) -> bool:
    salt, _ = stored.split(":")
    return hmac.compare_digest(_hash_pw(pw, bytes.fromhex(salt)), stored)


def _sha(token: str) -> str:
    return hashlib.sha256(token.encode()).hexdigest()


def _ip(req: Request) -> str:
    """Client IP. cloudflared reaches us from loopback, and only then is cf-connecting-ip set by Cloudflare;
    from anywhere else the header is the client's own claim, so use the socket peer.
    Needs uvicorn --no-proxy-headers, else client.host is already rewritten from X-Forwarded-For."""
    peer = req.client.host if req.client else "?"
    return req.headers.get("cf-connecting-ip", peer) if peer in ("127.0.0.1", "::1") else peer


def _limit(key, rule):
    """Sliding-window limit: raise 429 once `rule[0]` hits fell inside the last `rule[1]` seconds, else record one."""
    now, (n, window) = time.time(), rule
    _recent[key] = [t for t in _recent[key] if now - t < window]
    if len(_recent[key]) >= n:
        raise HTTPException(429, "Too many requests — slow down and try again later.")
    _recent[key].append(now)


def _throttle(req: Request):
    """Max 10 failed logins per IP per 15 minutes."""
    now, ip = time.time(), _ip(req)
    _fails[ip] = [t for t in _fails[ip] if now - t < 900]
    if len(_fails[ip]) >= 10:
        raise HTTPException(429, "Too many attempts — wait 15 minutes.")


def _start_session(resp: Response, req: Request, user_id: int):
    token = secrets.token_urlsafe(32)
    with db() as c:
        c.execute("DELETE FROM sessions WHERE expires < ?", (int(time.time()),))
        c.execute("INSERT INTO sessions VALUES (?, ?, ?)", (_sha(token), user_id, int(time.time()) + YEAR))
    resp.set_cookie(COOKIE, token, max_age=YEAR, httponly=True, samesite="lax",
                    # x-forwarded-proto: Cloudflare's, read directly since proxy headers are off; a spoof only hides the user's own cookie
                    secure=req.url.scheme == "https" or req.headers.get("x-forwarded-proto") == "https")


def current_user(req: Request):
    token = req.cookies.get(COOKIE)
    if not token:
        return None
    with db() as c:
        return c.execute("SELECT u.id, u.username, u.progress FROM sessions s JOIN users u ON u.id = s.user_id "
                         "WHERE s.token_hash = ? AND s.expires > ?", (_sha(token), int(time.time()))).fetchone()


def _out(row):
    return {"username": row[1], "progress": json.loads(row[2]) if row[2] else None}


class Creds(BaseModel):
    username: str = Field(pattern=r"^[A-Za-z0-9_.-]{3,30}$")
    password: str = Field(min_length=8, max_length=200)


@router.post("/register")
def register(body: Creds, req: Request, resp: Response):
    _throttle(req)
    _limit(("signup", _ip(req)), SIGNUPS)  # every attempt counts, checked before the scrypt hash
    try:
        with db() as c:
            uid = c.execute("INSERT INTO users (username, pw, created) VALUES (?, ?, ?)",
                            (body.username, _hash_pw(body.password), int(time.time()))).lastrowid
    except sqlite3.IntegrityError:
        _fails[_ip(req)].append(time.time())  # stops username enumeration at speed
        raise HTTPException(409, "That username is taken.")
    _start_session(resp, req, uid)
    return {"username": body.username, "progress": None}


@router.post("/login")
def login(body: Creds, req: Request, resp: Response):
    _throttle(req)
    with db() as c:
        row = c.execute("SELECT id, username, progress, pw FROM users WHERE username = ?", (body.username,)).fetchone()
    if not row or not _check_pw(body.password, row[3]):
        _fails[_ip(req)].append(time.time())
        raise HTTPException(401, "Wrong username or password.")
    _start_session(resp, req, row[0])
    return _out(row)


@router.post("/logout")
def logout(req: Request, resp: Response):
    if token := req.cookies.get(COOKIE):
        with db() as c:
            c.execute("DELETE FROM sessions WHERE token_hash = ?", (_sha(token),))
    resp.delete_cookie(COOKIE)
    return {"ok": True}


@router.get("/me")
def me(req: Request):
    row = current_user(req)
    return _out(row) if row else {"username": None}


@router.put("/progress")
async def put_progress(req: Request):
    row = current_user(req)
    if not row:
        raise HTTPException(401, "Not logged in.")
    _limit(("push", row[0]), PUSHES)  # before reading the up-to-1 MB body
    raw = await req.body()
    if len(raw) > MAX_PROGRESS:
        raise HTTPException(413, "Progress too large.")
    try:
        data = json.loads(raw)
    except ValueError:
        raise HTTPException(422, "Progress must be JSON.")
    if not isinstance(data, dict):
        raise HTTPException(422, "Progress must be an object.")
    with db() as c:
        c.execute("UPDATE users SET progress = ? WHERE id = ?", (json.dumps(data), row[0]))
    return {"ok": True}


class PwChange(BaseModel):
    password: str = Field(min_length=1, max_length=200)
    new_password: str = Field(min_length=8, max_length=200)


class PwConfirm(BaseModel):
    password: str = Field(min_length=1, max_length=200)


def _verified_user(req: Request, password: str):
    """Logged-in user whose current password matches; failures count toward the login throttle."""
    _throttle(req)
    row = current_user(req)
    if not row:
        raise HTTPException(401, "Not logged in.")
    with db() as c:
        stored = c.execute("SELECT pw FROM users WHERE id = ?", (row[0],)).fetchone()[0]
    if not _check_pw(password, stored):
        _fails[_ip(req)].append(time.time())
        raise HTTPException(403, "Current password is wrong.")
    return row


@router.post("/password")
def change_password(body: PwChange, req: Request, resp: Response):
    row = _verified_user(req, body.password)
    with db() as c:
        c.execute("UPDATE users SET pw = ? WHERE id = ?", (_hash_pw(body.new_password), row[0]))
        c.execute("DELETE FROM sessions WHERE user_id = ?", (row[0],))  # log out every other device
    _start_session(resp, req, row[0])
    return {"ok": True}


@router.post("/delete-account")
def delete_account(body: PwConfirm, req: Request, resp: Response):
    row = _verified_user(req, body.password)
    with db() as c:
        c.execute("DELETE FROM users WHERE id = ?", (row[0],))  # sessions go with it (ON DELETE CASCADE)
    resp.delete_cookie(COOKIE)
    return {"ok": True}
