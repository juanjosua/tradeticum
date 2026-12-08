"""Self-check for accounts + progress sync: python tests/test_accounts.py"""
import os, sys, tempfile
os.environ["TRADETICUM_DB"] = os.path.join(tempfile.mkdtemp(), "t.db")
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from fastapi.testclient import TestClient
import app

a, b = TestClient(app.app), TestClient(app.app)  # two "devices"
creds = {"username": "trader1", "password": "correct horse"}
assert a.get("/api/me").json() == {"username": None}
assert a.post("/api/register", json=creds).status_code == 200
assert a.post("/api/register", json=creds).status_code == 409
assert a.post("/api/register", json={"username": "x", "password": "short"}).status_code == 422
assert a.put("/api/progress", json={"quiz": {"sizing": 1}}).status_code == 200
assert b.put("/api/progress", json={}).status_code == 401
assert a.put("/api/progress", content=b"not json").status_code == 422
assert b.post("/api/login", json={**creds, "password": "wrong pass"}).status_code == 401
r = b.post("/api/login", json={"username": "TRADER1", "password": "correct horse"})  # case-insensitive username
assert r.json()["progress"] == {"quiz": {"sizing": 1}}, r.json()
assert b.get("/api/me").json()["username"] == "trader1"
b.post("/api/logout")
assert b.get("/api/me").json() == {"username": None}
assert a.get("/api/me").json()["username"] == "trader1"  # other device still logged in
assert a.get("/learn").status_code == 200  # SPA fallback still works
# password change logs out other devices; delete removes the account
b.post("/api/login", json=creds)
assert a.post("/api/password", json={"password": "nope", "new_password": "new password 1"}).status_code == 403
assert a.post("/api/password", json={"password": "correct horse", "new_password": "new password 1"}).status_code == 200
assert a.get("/api/me").json()["username"] == "trader1"  # this device keeps a fresh session
assert b.get("/api/me").json() == {"username": None}  # the other one is logged out
assert b.post("/api/login", json=creds).status_code == 401
assert a.post("/api/delete-account", json={"password": "correct horse"}).status_code == 403
assert a.post("/api/delete-account", json={"password": "new password 1"}).status_code == 200
assert a.get("/api/me").json() == {"username": None}
assert b.post("/api/login", json={**creds, "password": "new password 1"}).status_code == 401
# limits: cf-connecting-ip only trusted from the loopback peer (cloudflared); sign-ups and progress saves capped
from starlette.requests import Request
peer = lambda host, cf: Request({"type": "http", "client": (host, 1), "headers": [(b"cf-connecting-ip", cf.encode())]})
assert app.accounts._ip(peer("127.0.0.1", "9.9.9.9")) == "9.9.9.9"
assert app.accounts._ip(peer("5.5.5.5", "9.9.9.9")) == "5.5.5.5"  # spoofed header from a direct client is ignored
app.accounts.SIGNUPS = (2, 3600); app.accounts._recent.clear()  # earlier sign-ups above count too
c = TestClient(app.app)
assert [c.post("/api/register", json={"username": f"cap{i}", "password": "correct horse"}).status_code for i in range(3)] == [200, 200, 429]
app.accounts.PUSHES = (2, 300)
assert [c.put("/api/progress", json={}).status_code for _ in range(3)] == [200, 200, 429]
print("ok")
