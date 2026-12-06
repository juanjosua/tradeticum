import React from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, NavLink, Route, Routes, useLocation } from "react-router-dom";
import { useEffect } from "react";
import "./style.css";
import { Home, Learn, Lesson, Drills, Calc } from "./pages.jsx";
import Chart from "./Chart.jsx";

function ScrollTop() {
  const { pathname } = useLocation();
  useEffect(() => window.scrollTo(0, 0), [pathname]);
  return null;
}

function App() {
  return (
    <BrowserRouter>
      <ScrollTop />
      <header className="top">
        <NavLink to="/" className="brand">Tradeticum</NavLink>
        <nav>
          <NavLink to="/learn">Learn</NavLink>
          <NavLink to="/drills">Risk drills</NavLink>
          <NavLink to="/chart">Chart trainer</NavLink>
          <NavLink to="/calc">Calculator</NavLink>
        </nav>
      </header>
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/learn" element={<Learn />} />
          <Route path="/lesson/:id" element={<Lesson />} />
          <Route path="/drills" element={<Drills />} />
          <Route path="/chart" element={<Chart />} />
          <Route path="/calc" element={<Calc />} />
          <Route path="*" element={<Home />} />
        </Routes>
      </main>
      <footer>Practice tool for learning. Not financial advice. Charts: historical Binance market data, anonymised.</footer>
    </BrowserRouter>
  );
}

createRoot(document.getElementById("root")).render(<App />);
