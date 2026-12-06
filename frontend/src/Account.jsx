import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth, api, applyProgress, clearLocal, localProgress, mergeProgress, pushNow, sync, today } from "./util.js";

// Download all progress as a file, or merge one back in (nothing is lost: the merge keeps the best of both).
function Backup() {
  const [msg, setMsg] = useState("");
  const download = () => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([JSON.stringify(localProgress(), null, 1)], { type: "application/json" }));
    a.download = `tradeticum-progress-${today()}.json`;
    a.click(); URL.revokeObjectURL(a.href);
  };
  const upload = async e => {
    const file = e.target.files[0]; e.target.value = "";
    if (!file) return;
    try {
      const data = JSON.parse(await file.text());
      if (!data || typeof data !== "object" || Array.isArray(data)) throw new Error();
      applyProgress(mergeProgress(localProgress(), data));
      if (sync.user) await pushNow();
      setMsg("Imported — reloading…");
      setTimeout(() => location.reload(), 600);
    } catch { setMsg("That file isn't a Tradeticum progress backup."); }
  };
  return <div className="card">
    <h2 style={{ marginTop: 0 }}>Backup</h2>
    <p className="muted">Download everything (lessons, drills, trades, journal, notes) as a file, or import a backup. Importing merges — it never deletes progress.</p>
    <p className="row"><button className="ghost" onClick={download}>Download backup</button>
      <label className="btn ghostbtn" style={{ margin: 0, color: "var(--text)", fontSize: "1rem" }}>Import backup<input type="file" accept="application/json,.json" onChange={upload} hidden /></label></p>
    {msg && <p>{msg}</p>}
  </div>;
}

export default function Account() {
  const { user, login, logout } = useAuth();
  const [mode, setMode] = useState("login");
  const [f, setF] = useState({ username: "", password: "" });
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const go = useNavigate();

  const submit = async e => {
    e.preventDefault();
    setErr(""); setBusy(true);
    try {
      const r = await api(mode, f);
      // Keep progress made on this device before logging in, combined with what the account already has.
      const merged = mergeProgress(r.progress || {}, localProgress());
      applyProgress(merged);
      login(r.username, null);
      await pushNow();
      go("/");
    } catch (e2) { setErr(e2.message); }
    setBusy(false);
  };
  const out = async () => {
    await pushNow().catch(() => {});
    await api("logout", {}).catch(() => {});
    clearLocal(); // progress is safe on the server; don't leave it on a shared device
    logout();
  };

  if (user) return <>
    <h1>Account</h1>
    <div className="card">
      <p>Logged in as <b>{user}</b>. Your progress (lessons, drills, practice trades) syncs to every device you log in on.</p>
      <button className="ghost" onClick={out}>Log out</button>
    </div>
    <Backup />
  </>;

  return <>
    <h1>{mode === "login" ? "Log in" : "Create an account"}</h1>
    <p className="muted">Optional. Without an account, progress stays in this browser only. With one, it syncs across your devices, and any progress already in this browser is kept.</p>
    <form className="card" onSubmit={submit} style={{ maxWidth: 420 }}>
      <label htmlFor="u">Username</label>
      <input id="u" autoComplete="username" value={f.username} onChange={e => setF({ ...f, username: e.target.value })} required minLength={3} maxLength={30} pattern="[A-Za-z0-9_.\-]+" />
      <label htmlFor="p">Password {mode === "register" && <span>(8+ characters)</span>}</label>
      <input id="p" type="password" autoComplete={mode === "login" ? "current-password" : "new-password"} value={f.password} onChange={e => setF({ ...f, password: e.target.value })} required minLength={8} />
      {err && <p className="bad">{err}</p>}
      <p className="row" style={{ marginTop: "1rem" }}>
        <button disabled={busy}>{mode === "login" ? "Log in" : "Create account"}</button>
        <button type="button" className="ghost" onClick={() => { setMode(mode === "login" ? "register" : "login"); setErr(""); }}>
          {mode === "login" ? "New here? Create an account" : "Have an account? Log in"}</button>
      </p>
    </form>
    <Backup />
  </>;
}
