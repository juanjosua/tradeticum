import React, { lazy, Suspense, useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, NavLink, Route, Routes, useLocation, useNavigationType } from "react-router-dom";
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
import { Icon } from "./icons.jsx";
import { api, applyProgress, pushNow, sync, syncState, syncFail, lastSynced, Auth, isDirty, mergeProgress, localProgress } from "./util.js";

// Phones (720px and under): a bottom tab bar replaces the top nav. "More" opens a sheet with every other section.
const TABS = [["/", "home", "Home"], ["/learn", "learn", "Learn"], ["/gym", "gym", "Gym"], ["/chart", "trainer", "Trainer"], ["/journal", "journal", "Journal"]];
const MORE = [["/drills", "Risk drills"], ["/daily", "Daily challenge"], ["/review", "Review & exam"], ["/calc", "Calculator"],
  ["/glossary", "Glossary"], ["/cheatsheet", "Cheat sheet"], ["/achievements", "Achievements"], ["/account", "Account"]];
// Tablet and desktop: a sidebar with every section in three groups (an icon rail on tablets).
const SIDE = [["", [["/", "home", "Home"]]],
  ["Learn", [["/learn", "learn", "Lessons"], ["/review", "review", "Review & exam"], ["/glossary", "glossary", "Glossary"], ["/cheatsheet", "cheatsheet", "Cheat sheet"]]],
  ["Practise", [["/drills", "drills", "Risk drills"], ["/daily", "daily", "Daily challenge"], ["/gym", "gym", "Chart gym"], ["/chart", "trainer", "Chart trainer"], ["/calc", "calc", "Calculator"]]],
  ["Track", [["/journal", "journal", "Journal"], ["/achievements", "achievements", "Achievements"]]]];
function TabBar({ user }) {
  const [open, setOpen] = useState(false), { pathname } = useLocation(), btn = useRef(), sheet = useRef();
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => { // the More sheet is a modal dialog: focus inside, Tab stays inside, Escape closes, the page behind doesn't scroll
    if (!open) return;
    const links = () => [...sheet.current.querySelectorAll("a")];
    links()[0]?.focus(); document.body.style.overflow = "hidden";
    const k = e => {
      if (e.key === "Escape") setOpen(false);
      if (e.key !== "Tab") return;
      const l = links(), i = l.indexOf(document.activeElement), n = e.shiftKey ? (i <= 0 ? l.length - 1 : i - 1) : (i + 1) % l.length;
      e.preventDefault(); l[n].focus();
    };
    addEventListener("keydown", k);
    return () => { removeEventListener("keydown", k); document.body.style.overflow = ""; if (sheet.current === null) btn.current?.focus(); };
  }, [open]);
  const inMore = MORE.some(([to]) => pathname.startsWith(to));
  return <>
    {open && <div className="moresheet" onClick={() => setOpen(false)}><nav ref={sheet} role="dialog" aria-modal="true" aria-label="More sections" onClick={e => e.stopPropagation()}>
      {MORE.map(([to, label]) => <NavLink key={to} to={to}>{to === "/account" && user ? "👤 " + user : label}</NavLink>)}
      <button className="ghost moreclose" onClick={() => { setOpen(false); btn.current?.focus(); }}>Close</button></nav></div>}
    <nav className="tabbar" aria-label="Main sections">
      {TABS.map(([to, icon, label]) => <NavLink key={to} to={to} end={to === "/"} className={({ isActive }) => isActive || (to === "/learn" && pathname.startsWith("/lesson/")) ? "active" : ""}><Icon name={icon} />{label}</NavLink>)}
      <button ref={btn} className={"tabmore" + (inMore || open ? " active" : "")} aria-expanded={open} aria-haspopup="dialog" onClick={() => setOpen(o => !o)}><Icon name="more" />More</button>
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
  return <p className="syncnote" role="status">{msg} <span className="muted">Last synced {lastSynced()}.</span> <button className="ghost" onClick={() => pushNow()}>Retry now</button></p>;
}

// New pages open at the top; going back, or tapping a tab you were on, returns to where you were (this visit only).
// A page that crashes shows this card instead of blanking the whole app (the tab bar and header stay usable).
// Keyed by the path in Guard, so going to another page clears it.
class Crash extends React.Component {
  state = { err: null };
  static getDerivedStateFromError(err) { return { err }; }
  componentDidCatch(err) { console.error(err); }
  render() {
    const { err } = this.state;
    if (!err) return this.props.children;
    const load = /dynamically imported module|Importing a module script|Failed to fetch|Load failed|chunk/i.test(err.message || "");
    return <section className="card" role="alert">
      <h2 style={{ marginTop: 0 }}>{load ? "This page couldn't load" : "Something went wrong on this page"}</h2>
      <p>{load ? (navigator.onLine ? "Its files didn't download. Reloading usually fixes it." : "You're offline and this page isn't saved on this device yet. Try again when you're back online.")
        : "Your progress is safe on this device. Reloading usually fixes it; if it keeps happening, the page has a bug."}</p>
      <p className="row"><button onClick={() => location.reload()}>Reload</button><a className="btn ghostbtn" href="/">Home</a></p>
      <p className="muted" style={{ fontSize: ".85rem" }}>{String(err.message || err).slice(0, 200)}</p>
    </section>;
  }
}
function Guard({ children }) { const { pathname } = useLocation(); return <Crash key={pathname}>{children}</Crash>; }

const SPOT = {};
const TITLES = Object.fromEntries([...TABS.map(([to, , label]) => [to, label === "Trainer" ? "Chart trainer" : label]), ...MORE].filter(([to]) => to !== "/"));
function ScrollMemory() {
  const { pathname } = useLocation(), how = useNavigationType(), at = useRef(pathname);
  useEffect(() => {
    const h = () => { if (location.pathname === at.current) SPOT[at.current] = scrollY; }; // ignore scrolls while the next page renders
    addEventListener("scroll", h, { passive: true });
    return () => removeEventListener("scroll", h);
  }, []);
  useEffect(() => {
    at.current = pathname;
    if (!pathname.startsWith("/lesson/")) document.title = TITLES[pathname] ? `${TITLES[pathname]} — Tradeticum` : "Tradeticum — learn to trade crypto properly";
    const y = how === "POP" || TABS.some(([to]) => to === pathname) ? SPOT[pathname] || 0 : 0;
    window.scrollTo(0, y);
    let last = scrollY;
    const timers = [100, 300, 700].map(ms => setTimeout(() => { if (scrollY === last && scrollY < y) { window.scrollTo(0, y); last = scrollY; } }, ms)); // lazy pages grow after loading; stop if the user scrolled
    return () => timers.forEach(clearTimeout);
  }, [pathname]);
  return null;
}

function Side({ user }) {
  const { pathname } = useLocation();
  return <header className="top">
    <NavLink to="/" className="brand" aria-label="Tradeticum home"><img src="/brand/logo-ink.png" alt="Tradeticum" /><img className="mark" src="/brand/icon-192.png" alt="" /></NavLink>
    <nav aria-label="Main sections">
      {SIDE.map(([group, links]) => <div key={group || "home"} className="navgroup">{group && <p>{group}</p>}
        {links.map(([to, icon, label]) => <NavLink key={to} to={to} end={to === "/"} title={label} className={({ isActive }) => isActive || (to === "/learn" && pathname.startsWith("/lesson/")) ? "active" : ""}><Icon name={icon} /><span>{label}</span></NavLink>)}</div>)}
      <NavLink to="/account" className="acct" title={user ? user : "Log in"}><Icon name="account" /><span>{user ? user : "Log in"}</span></NavLink>
    </nav>
  </header>;
}

function App() {
  // the last logged-in user is remembered, so an app opened offline still counts as logged in and syncs later
  const [user, setUser] = useState(() => (sync.user = localStorage.getItem("tt_user")));
  const [ver, setVer] = useState(0); // bump to re-render pages after progress is replaced from the server
  const login = (username, progress) => {
    const before = JSON.stringify(localProgress()), changed = username !== sync.user;
    sync.user = username; sync.ready = true; localStorage.setItem("tt_user", username); setUser(username);
    if (progress) applyProgress(progress);
    if (changed || JSON.stringify(localProgress()) !== before) setVer(v => v + 1); // a pull that changed nothing mustn't reset an open page
  };
  const logout = () => { sync.user = null; sync.ready = false; localStorage.removeItem("tt_user"); setUser(null); setVer(v => v + 1); };
  useEffect(() => {
    // Pull before push: a logged-in device takes the server copy as the truth, then keeps pushing its changes.
    // If this device has changes the server never got (offline, closed too fast), merge instead of overwriting them.
    let last = 0;
    const pull = () => {
      last = Date.now();
      api("me").then(m => {
        if (!m.username) return sync.user && logout(); // session ended: this device keeps its progress, and logging in again merges it
        const dirty = isDirty();
        login(m.username, dirty && m.progress ? mergeProgress(localProgress(), m.progress) : m.progress);
        if (dirty || !m.progress) pushNow(); else { localStorage.setItem("tt_synced", Date.now()); syncFail(null); }
      }).catch(() => sync.user && syncFail("offline"));
    };
    pull();
    const online = () => sync.user && pull();
    const back = () => document.visibilityState === "visible" && sync.user && Date.now() - last > 60000 && pull(); // an app left open picks up work from other devices
    addEventListener("tt-logout", logout); addEventListener("online", online); document.addEventListener("visibilitychange", back);
    return () => { removeEventListener("tt-logout", logout); removeEventListener("online", online); document.removeEventListener("visibilitychange", back); };
  }, []);
  return (
    <Auth.Provider value={{ user, login, logout }}>
      <BrowserRouter>
        <ScrollMemory />
        <a className="skip" href="#main">Skip to content</a>
        <Side user={user} />
        <div className="col">
        <SyncNote user={user} />
        <main key={ver} id="main" tabIndex={-1}>
          <Guard><Suspense fallback={<p className="muted">Loading…</p>}><Routes>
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
          </Routes></Suspense></Guard>
        </main>
        <TabBar user={user} />
        <footer><NavLink to="/cheatsheet">Cheat sheet</NavLink> · Practice tool for learning. Not financial advice. Charts: historical Binance market data, anonymised.</footer>
        </div>
      </BrowserRouter>
    </Auth.Provider>
  );
}

createRoot(document.getElementById("root")).render(<App />);
if ("serviceWorker" in navigator && location.hostname !== "localhost") navigator.serviceWorker.register("/sw.js")
  .then(r => addEventListener("visibilitychange", () => document.visibilityState === "visible" && r.update())); // an installed app rarely navigates: look for a new version when it comes back
