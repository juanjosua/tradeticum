"""Tradeticum server: serves the built React app (site/) and two small AI endpoints via Groq.

Uses the same Groq key as Berlari (GROQ_SECRET_KEY) but a different model, and Groq's free-tier limits are
per model, so Berlari's quota on openai/gpt-oss-120b is untouched. Caps below keep a public site from
burning the daily allowance."""
import json
import os
import time
from collections import defaultdict
from pathlib import Path

import httpx
from fastapi import FastAPI, HTTPException, Request
from fastapi.exception_handlers import http_exception_handler
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field

import accounts

SITE = Path(__file__).parent / "site"
URL = "https://api.groq.com/openai/v1/chat/completions"
MODEL = os.environ.get("TRADETICUM_MODEL", "qwen/qwen3.8-27b")  # read trades better than gpt-oss-20b in tests
PER_IP_DAY, GLOBAL_DAY = 40, 600  # Groq free tier: ~1000 requests/day per model

SYSTEM = ("You are Tradeticum's crypto trading tutor for a beginner. Teach risk-first: position sizing, small fixed risk per "
          "trade, stops, expectancy, honest statistics. Be concise (under 180 words), concrete, plain text, no markdown tables. "
          "Use only numbers you are given; never invent prices or do new arithmetic beyond simple steps. Never give live "
          "buy/sell calls on specific coins or promise profits; this is education, not financial advice. "
          "Reply in the language the student writes in (English or Bahasa Indonesia). "
          "The lesson text is the course's position: stay consistent with it. Core facts: risk per trade = loss if the stop "
          "is hit = position size x stop distance; size comes from the formula size = risk $ / |entry - stop|; leverage only "
          "changes the margin locked and moves liquidation closer, it does not change the loss at the stop. "
          "High leverage is dangerous only when people use it to size up or when liquidation sits before the stop.")

app = FastAPI(docs_url=None, redoc_url=None, openapi_url=None)
app.include_router(accounts.router)
_hits: dict = defaultdict(int)
_day = [time.strftime("%Y-%m-%d")]


def _allow(req: Request):
    today = time.strftime("%Y-%m-%d")
    if today != _day[0]:
        _hits.clear(); _day[0] = today
    ip = req.headers.get("cf-connecting-ip") or (req.client.host if req.client else "?")
    if _hits[ip] >= PER_IP_DAY or _hits["*"] >= GLOBAL_DAY:
        raise HTTPException(429, "AI daily limit reached — try again tomorrow.")
    _hits[ip] += 1; _hits["*"] += 1


def _chat(messages: list) -> str:
    key = os.environ.get("GROQ_SECRET_KEY")
    if not key:
        raise HTTPException(503, "AI tutor is not configured.")
    for attempt in range(2):
        try:
            r = httpx.post(URL, timeout=40, headers={"Authorization": f"Bearer {key}"},
                           json={"model": MODEL, "max_tokens": 1500,
                                 **({"reasoning_effort": "low"} if "gpt-oss" in MODEL else {"reasoning_format": "hidden"}),
                                 "messages": [{"role": "system", "content": SYSTEM}, *messages]})
        except httpx.HTTPError:
            raise HTTPException(502, "AI is unavailable right now.")
        if r.status_code == 429 and attempt == 0:
            time.sleep(min(float(r.headers.get("retry-after", 5)), 10)); continue
        if r.status_code == 429:
            raise HTTPException(429, "AI is busy — wait a minute and try again.")
        if r.status_code != 200:
            raise HTTPException(502, "AI is unavailable right now.")
        return r.json()["choices"][0]["message"]["content"].replace("**", "").strip()


class Msg(BaseModel):
    role: str = Field(pattern="^(user|assistant)$")
    content: str = Field(max_length=2000)


class Ask(BaseModel):
    title: str = Field(max_length=200)
    text: str = Field(max_length=12000)
    messages: list[Msg] = Field(min_length=1, max_length=8)


@app.post("/api/ask")
def ask(body: Ask, req: Request):
    _allow(req)
    ctx = {"role": "user", "content": f"The student is reading the lesson '{body.title}'. Lesson text:\n{body.text}\n\n"
                                      "Answer their questions about it, linking back to the lesson where useful."}
    return {"answer": _chat([ctx, {"role": "assistant", "content": "Understood."}, *[m.model_dump() for m in body.messages]])}


@app.post("/api/review")
def review(data: dict, req: Request):
    if len(json.dumps(data)) > 8000:
        raise HTTPException(413, "Too much data.")
    _allow(req)
    prompt = ("Review this practice trade from a blind chart trainer (prices rescaled, coin hidden). Judge the DECISION, not the "
              "outcome: trend context (EMAs, recent structure from the candles), stop placement vs ATR and recent swing, reward-to-risk "
              "and room to the target, fee drag. Say what was good, what to improve, and one rule to apply next time. "
              "A loss can be a good trade and a win can be a bad one.\n\nTRADE:\n" + json.dumps(data))
    return {"answer": _chat([{"role": "user", "content": prompt}])}


@app.middleware("http")
async def cache_headers(req: Request, call_next):
    resp = await call_next(req)
    if req.url.path.startswith("/assets/"):  # Vite file names carry a content hash, so they never change
        resp.headers["Cache-Control"] = "public, max-age=31536000, immutable"
    elif req.url.path == "/sw.js":
        resp.headers["Cache-Control"] = "no-cache"
    return resp


@app.exception_handler(404)
async def spa(req: Request, exc):
    # React Router owns every non-API path, so unknown GETs get the app shell.
    if req.method == "GET" and not req.url.path.startswith(("/api/", "/assets/", "/data/")):
        return FileResponse(SITE / "index.html")
    return await http_exception_handler(req, exc)


app.mount("/", StaticFiles(directory=SITE, html=True), name="site")
