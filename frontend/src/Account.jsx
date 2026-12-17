import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { PageHero } from "./pages.jsx";
import { useAuth, api, applyProgress, clearLocal, localProgress, mergeProgress, pushNow, sync, today, lastSynced, isDirty } from "./util.js";

// Download all progress as a file, or merge one back in (nothing is lost: the merge keeps the best of both).
function Security({ onDeleted }) {
  const [pw, setPw] = useState({ password: "", new_password: "" });
  const [del, setDel] = useState("");
  const [msg, setMsg] = useState(["", ""]);
  const change = async e => {
    e.preventDefault();
    try { await api("password", pw); setPw({ password: "", new_password: "" }); setMsg(["Password changed. Other devices are logged out.", ""]); }
    catch (e2) { setMsg([e2.message, ""]); }
  };
  const remove = async e => {
    e.preventDefault();
    if (!confirm("Delete your account and its synced progress from the server? This cannot be undone.")) return;
    try { await api("delete-account", { password: del }); onDeleted(); }
    catch (e2) { setMsg(["", e2.message]); }
  };
  return <div className="secgrid">
    <form className="card" onSubmit={change}>
      <h2 style={{ marginTop: 0 }}>Change password</h2>
      <label htmlFor="op">Current password</label>
      <input id="op" type="password" autoComplete="current-password" value={pw.password} onChange={e => setPw({ ...pw, password: e.target.value })} required />
      <label htmlFor="np">New password (8+ characters)</label>
      <input id="np" type="password" autoComplete="new-password" value={pw.new_password} onChange={e => setPw({ ...pw, new_password: e.target.value })} required minLength={8} />
      <p className="row" style={{ marginTop: ".8rem" }}><button>Change password</button></p>
      {msg[0] && <p>{msg[0]}</p>}
    </form>
    <form className="card danger" onSubmit={remove}>
      <h2 style={{ marginTop: 0 }}>Delete account</h2>
      <p className="muted">Removes your account and the synced copy of your progress from the server. Progress already in this browser stays here.</p>
      <label htmlFor="dp">Password</label>
      <input id="dp" type="password" autoComplete="current-password" value={del} onChange={e => setDel(e.target.value)} required />
      <p className="row" style={{ marginTop: ".8rem" }}><button className="red">Delete my account</button></p>
      {msg[1] && <p className="bad">{msg[1]}</p>}
    </form>
  </div>;
}

function Backup() {
  const [msg, setMsg] = useState("");
  const download = () => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([JSON.stringify(localProgress(), null, 1)], { type: "application/json" }));
    a.download = `tradeticum-progress-${today()}.json`;
    a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); // revoking at once breaks the download on iOS Safari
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
      const merged = mergeProgress(localProgress(), r.progress || {});
      navigator.storage?.persist?.(); // ask the browser not to clear this device's copy (Safari wipes idle sites' storage)
      applyProgress(merged);
      login(r.username, null);
      await pushNow();
      go("/");
    } catch (e2) { setErr(e2.message); }
    setBusy(false);
  };
  const out = async () => {
    const r = await pushNow();
    if (!r?.ok && r?.status !== 401) return setErr("Couldn't save your progress to the server — check your connection and try again.");
    if (r?.status === 401) return logout(); // session already ended: the server never got the latest changes, so keep them here; logging in again merges them
    await api("logout", {}).catch(() => {});
    clearLocal(); // progress is safe on the server; don't leave it on a shared device
    logout();
  };

  if (user) return <>
    <PageHero kicker="Your account" title="Account" compact />
    <div className="card">
      <p>Logged in as <b>{user}</b>. Your progress (lessons, drills, practice trades) syncs to every device you log in on.</p>
      <p className="muted">Last synced {lastSynced()}{isDirty() && " · this device has changes not yet on the server"}.</p>
      <button className="ghost" onClick={out}>Log out</button>
      {err && <p className="bad">{err}</p>}
    </div>
    <Backup />
    <Security onDeleted={() => logout()} />
  </>;

  return <>
    <PageHero kicker="Your account" title={mode === "login" ? "Log in" : "Create an account"} compact>
      <p>Optional. Without an account, progress stays in this browser only. With one, it syncs across your devices, and any progress already in this browser is kept.</p></PageHero>
    <form className="card" onSubmit={submit} style={{ maxWidth: 420 }}>
      <label htmlFor="u">Username</label>
      <input id="u" autoComplete="username" autoCapitalize="none" autoCorrect="off" spellCheck={false} value={f.username} onChange={e => setF({ ...f, username: e.target.value })} required minLength={3} maxLength={30} pattern="[A-Za-z0-9_.\-]+" />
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
