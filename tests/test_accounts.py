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
assert b.post("/api/login", json={**creds, "password": "wrong pass"}).status_code == 401
r = b.post("/api/login", json={"username": "TRADER1", "password": "correct horse"})  # case-insensitive username
assert r.json()["progress"] == {"quiz": {"sizing": 1}}, r.json()
assert b.get("/api/me").json()["username"] == "trader1"
b.post("/api/logout")
assert b.get("/api/me").json() == {"username": None}
assert a.get("/api/me").json()["username"] == "trader1"  # other device still logged in
assert a.get("/learn").status_code == 200  # SPA fallback still works
print("ok")
