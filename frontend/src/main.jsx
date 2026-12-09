import React, { lazy, Suspense, useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, NavLink, Route, Routes, useLocation } from "react-router-dom";
import "./style.css";
import { Home, Learn, Lesson, Drills, Calc } from "./pages.jsx";
import Account from "./Account.jsx";
// pages with charts or big data load on demand so the first visit stays small.
// After a deploy the old page files are gone: reload once to pick up the new version instead of showing a blank screen.
const page = f => lazy(() => f().then(m => (sessionStorage.removeItem("tt_reload"), m), e => {
  if (sessionStorage.getItem("tt_reload")) throw e;
  sessionStorage.setItem("tt_reload", "1"); location.reload(); return new Promise(() => {});
}));
const Chart = page(() => import("./Chart.jsx"));
const Journal = page(() => import("./Journal.jsx"));
const Glossary = page(() => import("./Glossary.jsx"));
const Gym = page(() => import("./Gym.jsx"));
const Review = page(() => import("./Review.jsx"));
const Cheatsheet = page(() => import("./Cheatsheet.jsx"));
const Achievements = page(() => import("./Achievements.jsx"));
const Daily = page(() => import("./Daily.jsx"));
import { api, applyProgress, pushNow, sync, syncState, Auth, isDirty, mergeProgress, localProgress } from "./util.js";

// Phones (720px and under): a bottom tab bar replaces the top nav. "More" opens a sheet with every other section.
const TABS = [["/", "🏠", "Home"], ["/learn", "📚", "Learn"], ["/gym", "🎯", "Gym"], ["/chart", "📈", "Trainer"], ["/journal", "📒", "Journal"]];
const MORE = [["/drills", "Risk drills"], ["/daily", "Daily challenge"], ["/review", "Review & exam"], ["/calc", "Calculator"],
  ["/glossary", "Glossary"], ["/cheatsheet", "Cheat sheet"], ["/achievements", "Achievements"], ["/account", "Account"]];
function TabBar({ user }) {
  const [open, setOpen] = useState(false), { pathname } = useLocation();
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => { if (!open) return; const k = e => e.key === "Escape" && setOpen(false); addEventListener("keydown", k); return () => removeEventListener("keydown", k); }, [open]);
  const inMore = MORE.some(([to]) => pathname.startsWith(to));
  return <>
    {open && <div className="moresheet" onClick={() => setOpen(false)}><nav aria-label="More sections" onClick={e => e.stopPropagation()}>
      {MORE.map(([to, label]) => <NavLink key={to} to={to}>{to === "/account" && user ? "👤 " + user : label}</NavLink>)}</nav></div>}
    <nav className="tabbar" aria-label="Main sections">
      {TABS.map(([to, icon, label]) => <NavLink key={to} to={to} end={to === "/"}><span aria-hidden="true">{icon}</span>{label}</NavLink>)}
      <button className={"tabmore" + (inMore || open ? " active" : "")} aria-expanded={open} onClick={() => setOpen(o => !o)}><span aria-hidden="true">☰</span>More</button>
    </nav>
  </>;
}

// Shown while saving progress to the account fails. Progress is always kept on this device first.
function SyncNote({ user }) {
  const [fail, setFail] = useState(syncState.fail);
  useEffect(() => { const h = () => setFail(syncState.fail); addEventListener("tt-sync", h); return () => removeEventListener("tt-sync", h); }, []);
  if (!user || !fail) return null;
  const msg = fail === "offline" ? "You're offline. Progress is saved on this device and syncs to your account when you're back online."
    : fail === "rate" ? "Too many saves in a short time: syncing to your account resumes in a minute. Progress is safe on this device."
    : fail === "large" ? "Your progress is over the 1 MB account limit, so it no longer syncs. It is still on this device. Deleting old journal entries makes it smaller."
    : `Couldn't save to your account (error ${fail}). Progress is safe on this device; the next change retries.`;
  return <p className="syncnote" role="status">{msg} <button className="ghost" onClick={() => pushNow()}>Retry now</button></p>;
}

function ScrollTop() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return null;
}

function App() {
  const [user, setUser] = useState(null);
  const [ver, setVer] = useState(0); // bump to re-render pages after progress is replaced from the server
  const login = (username, progress) => { sync.user = username; setUser(username); if (progress) applyProgress(progress); setVer(v => v + 1); };
  const logout = () => { sync.user = null; setUser(null); setVer(v => v + 1); };
  useEffect(() => {
    // A logged-in device takes the server copy as the truth, then keeps pushing its changes.
    // If this device has changes the server never got (offline, closed too fast), merge instead of overwriting them.
    api("me").then(m => {
      if (!m.username) return;
      const dirty = isDirty();
      login(m.username, dirty && m.progress ? mergeProgress(m.progress, localProgress()) : m.progress);
      if (dirty || !m.progress) pushNow();
    }).catch(() => {});
    const out = () => { sync.user = null; setUser(null); setVer(v => v + 1); }; // session ended elsewhere (password changed, account deleted)
    addEventListener("tt-logout", out);
    return () => removeEventListener("tt-logout", out);
  }, []);
  return (
    <Auth.Provider value={{ user, login, logout }}>
      <BrowserRouter>
        <ScrollTop />
        <header className="top">
          <NavLink to="/" className="brand" aria-label="Tradeticum home"><img src="/brand/logo.png" alt="Tradeticum" /></NavLink>
          <nav>
            <NavLink to="/learn">Learn</NavLink>
            <NavLink to="/drills">Risk drills</NavLink>
            <NavLink to="/gym">Chart gym</NavLink>
            <NavLink to="/chart">Chart trainer</NavLink>
            <NavLink to="/review">Review</NavLink>
            <NavLink to="/calc">Calculator</NavLink>
            <NavLink to="/journal">Journal</NavLink>
            <NavLink to="/glossary">Glossary</NavLink>
            <NavLink to="/account" className="acct">{user ? "👤 " + user : "Log in"}</NavLink>
          </nav>
        </header>
        <SyncNote user={user} />
        <main key={ver}>
          <Suspense fallback={<p className="muted">Loading…</p>}><Routes>
            <Route path="/" element={<Home />} />
            <Route path="/learn" element={<Learn />} />
            <Route path="/lesson/:id" element={<Lesson />} />
            <Route path="/drills" element={<Drills />} />
            <Route path="/chart" element={<Chart />} />
            <Route path="/calc" element={<Calc />} />
            <Route path="/gym" element={<Gym />} />
            <Route path="/review" element={<Review />} />
            <Route path="/daily" element={<Daily />} />
            <Route path="/achievements" element={<Achievements />} />
            <Route path="/cheatsheet" element={<Cheatsheet />} />
            <Route path="/journal" element={<Journal />} />
            <Route path="/glossary" element={<Glossary />} />
            <Route path="/account" element={<Account />} />
            <Route path="*" element={<Home />} />
          </Routes></Suspense>
        </main>
        <TabBar user={user} />
        <footer><NavLink to="/cheatsheet">Cheat sheet</NavLink> · Practice tool for learning. Not financial advice. Charts: historical Binance market data, anonymised.</footer>
      </BrowserRouter>
    </Auth.Provider>
  );
}

createRoot(document.getElementById("root")).render(<App />);
if ("serviceWorker" in navigator && location.hostname !== "localhost") navigator.serviceWorker.register("/sw.js")
  .then(r => addEventListener("visibilitychange", () => document.visibilityState === "visible" && r.update())); // an installed app rarely navigates: look for a new version when it comes back
