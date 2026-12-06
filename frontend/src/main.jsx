import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, NavLink, Route, Routes, useLocation } from "react-router-dom";
import "./style.css";
import { Home, Learn, Lesson, Drills, Calc } from "./pages.jsx";
import Account from "./Account.jsx";
import Chart from "./Chart.jsx";
import Journal from "./Journal.jsx";
import Glossary from "./Glossary.jsx";
import Gym from "./Gym.jsx";
import Review from "./Review.jsx";
import { api, applyProgress, pushNow, sync, Auth } from "./util.js";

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
    api("me").then(m => { if (m.username) { login(m.username, m.progress); if (!m.progress) pushNow(); } }).catch(() => {});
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
        <main key={ver}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/learn" element={<Learn />} />
            <Route path="/lesson/:id" element={<Lesson />} />
            <Route path="/drills" element={<Drills />} />
            <Route path="/chart" element={<Chart />} />
            <Route path="/calc" element={<Calc />} />
            <Route path="/gym" element={<Gym />} />
            <Route path="/review" element={<Review />} />
            <Route path="/journal" element={<Journal />} />
            <Route path="/glossary" element={<Glossary />} />
            <Route path="/account" element={<Account />} />
            <Route path="*" element={<Home />} />
          </Routes>
        </main>
        <footer>Practice tool for learning. Not financial advice. Charts: historical Binance market data, anonymised.</footer>
      </BrowserRouter>
    </Auth.Provider>
  );
}

createRoot(document.getElementById("root")).render(<App />);
