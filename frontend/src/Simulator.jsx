import { useMemo, useState } from "react";
import { useStore, fmt, num, read } from "./util.js";

// Monte Carlo equity curves: the same edge played many times shows how much luck and risk-per-trade matter.
const RUNS = 60;
const median = a => { const s = [...a].sort((x, y) => x - y); return s[Math.floor(s.length / 2)]; };

export function simulate({ win, rr, risk, trades, fee }, runs = RUNS) {
  const curves = [], dds = [], finals = [];
  for (let r = 0; r < runs; r++) {
    let eq = 1, peak = 1, dd = 0; const c = [1];
    for (let t = 0; t < trades; t++) {
      const R = (Math.random() < win ? rr : -1) - fee;
      eq = Math.max(eq * (1 + risk * R), 1e-6);
      peak = Math.max(peak, eq); dd = Math.max(dd, 1 - eq / peak); c.push(eq);
    }
    curves.push(c); dds.push(dd); finals.push(eq);
  }
  return { curves, dds, finals };
}

export default function Simulator() {
  const [v, setV] = useStore("sim", { win: 45, rr: 2, risk: 1, trades: 200, fee: 0.05 });
  const [seed, setSeed] = useState(0);
  const mine = read("trades", []).filter(x => !x.arch), wins = mine.filter(x => x.r > 0).length;
  // Trainer R already includes fees. rr is chosen so win rate × rr − losses equals your real expectancy (losses aren't exactly −1R).
  const useMine = () => { const w = wins / mine.length, mean = mine.reduce((s, x) => s + x.r, 0) / mine.length;
    const risk = num(read("calc", {}).risk); // the trainer sizes trades from the calculator's risk %, so simulate that too
    setV(cur => ({ ...cur, win: +(w * 100).toFixed(1), rr: +((mean + 1 - w) / w).toFixed(2), fee: 0, ...(risk > 0 && risk <= 100 ? { risk } : {}) })); };
  const p = { win: num(v.win) / 100, rr: num(v.rr), risk: num(v.risk) / 100, trades: Math.min(1000, Math.round(num(v.trades))), fee: num(v.fee) };
  const valid = p.win > 0 && p.win < 1 && p.rr > 0 && p.risk > 0 && p.risk <= 1 && p.trades >= 10 && p.fee >= 0;
  const sim = useMemo(() => (valid ? simulate(p) : null), [valid, p.win, p.rr, p.risk, p.trades, p.fee, seed]);
  const exp = p.win * p.rr - (1 - p.win) - p.fee;
  const fields = [["win", "Win rate %"], ["rr", "Avg win (R)"], ["risk", "Risk per trade %"], ["trades", "Trades"], ["fee", "Fees per trade (R)"]];
  let chart = null;
  if (sim) {
    const W = innerWidth < 720 ? 380 : 700, H = 260, lo = Math.log(Math.min(0.25, ...sim.finals, ...sim.curves.map(c => Math.min(...c)))), hi = Math.log(Math.max(1.5, ...sim.curves.map(c => Math.max(...c))));
    const y = e => H - (Math.log(e) - lo) / (hi - lo) * H, x = t => t / p.trades * W;
    const path = c => c.map((e, t) => `${t ? "L" : "M"}${x(t).toFixed(1)},${y(e).toFixed(1)}`).join("");
    const mid = sim.curves[sim.finals.indexOf(median(sim.finals))];
    chart = <svg viewBox={`0 0 ${W} ${H}`} className="simchart" role="img" aria-label={`${RUNS} simulated equity curves`}>
      <line x1="0" x2={W} y1={y(1)} y2={y(1)} stroke="#93a4c3" strokeDasharray="4 4" />
      <line x1="0" x2={W} y1={y(0.5)} y2={y(0.5)} stroke="#ef4444" strokeDasharray="4 4" opacity=".6" />
      <text x="4" y={y(1) - 4} fill="#93a4c3" fontSize="11">start</text>
      <text x="4" y={y(0.5) - 4} fill="#ef4444" fontSize="11">−50%</text>
      {sim.curves.map((c, i) => <path key={i} d={path(c)} fill="none" stroke={c.at(-1) >= 1 ? "#10b981" : "#ef4444"} strokeWidth="1" opacity=".22" />)}
      <path d={path(mid)} fill="none" stroke="#0e93fb" strokeWidth="2.5" />
    </svg>;
  }
  const losing = sim && sim.finals.filter(f => f < 1).length / RUNS, ruined = sim && sim.curves.filter(c => Math.min(...c) <= 0.5).length / RUNS;
  return <section className="card">
    <h2 style={{ marginTop: 0 }}>Equity simulator</h2>
    <p className="muted">{RUNS} traders with the exact same edge, each taking {p.trades || "…"} trades. The spread between them is pure luck. Blue = the median trader; log scale.</p>
    <div className="form">{fields.map(([k, t]) =>
      <div key={k}><label htmlFor={"s_" + k}>{t}</label><input id={"s_" + k} inputMode="decimal" enterKeyHint="next" value={v[k]} onChange={e => setV({ ...v, [k]: e.target.value })} /></div>)}</div>
    {mine.length >= 10 && wins > 0 && wins < mine.length && <p><button className="ghost" onClick={useMine}>Use my trainer stats</button> <span className="muted">Fills win rate and average win from your {mine.length} current chart-trainer trades (fees already included), so you can see how much luck that edge leaves.</span></p>}
    {!valid ? <p>Win rate 1–99%, risk up to 100%, at least 10 trades.</p> : <>
      <p>Expectancy: <b className={exp > 0 ? "good" : "bad"}>{fmt(exp, 3)}R</b> per trade after fees {exp <= 0 && "— no edge: more trades only make it worse."}</p>
      {chart}
      <div className="stats">
        <div><b>{fmt((median(sim.finals) - 1) * 100, 0)}%</b><span>median result</span></div>
        <div><b className={losing > 0.1 ? "bad" : ""}>{fmt(losing * 100, 0)}%</b><span>of traders lost money</span></div>
        <div><b>{fmt(median(sim.dds) * 100, 0)}%</b><span>typical max drawdown</span></div>
        <div><b className="bad">{fmt(Math.max(...sim.dds) * 100, 0)}%</b><span>worst drawdown</span></div>
        <div><b className={ruined > 0 ? "bad" : "good"}>{fmt(ruined * 100, 0)}%</b><span>fell 50%+ at some point</span></div>
      </div>
      <p className="row"><button className="ghost" onClick={() => setSeed(s => s + 1)}>Run again</button>
        <span className="muted">Try the same edge at 1% and at 5% risk.</span></p>
    </>}
  </section>;
}
