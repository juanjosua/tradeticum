import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import ChartExercise from "./ChartExercise.jsx";
import { PageHero } from "./pages.jsx";
import { read, pick, fmt, today, streak, DAILY_GOAL, goTo } from "./util.js";

// Chart gym: endless mixed chart exercises, grouped by skill, with per-skill accuracy so you can train weak spots.
import { NAMES, GROUPS, ALL, SKILL_LESSON } from "./skills.js";
export { NAMES, ALL };

export default function Gym() {
  const [group, setGroup] = useState("All");
  const pool = group === "All" ? ALL : GROUPS[group];
  const [kind, setKind] = useState(() => { const k = new URLSearchParams(location.search).get("skill"); return ALL.includes(k) ? k : pick(ALL); });
  const [round, setRound] = useState(0);
  const [, setTick] = useState(0); // re-read the stores after each answer
  const score = read("chartex", { n: 0, ok: 0 });
  const act = read("activity", {}), done = act[today()] || 0, s = streak(act);
  const next = (k, p = pool) => { setKind(k || pick(p.filter(x => x !== kind)) || p[0]); setRound(r => r + 1); };
  useEffect(() => {
    const h = e => { if (e.key.toLowerCase() === "n" && !e.ctrlKey && !e.metaKey && !e.altKey && !["INPUT", "TEXTAREA", "SELECT"].includes(e.target.tagName)) next(); };
    addEventListener("keydown", h);
    return () => removeEventListener("keydown", h);
  });
  const choose = g => { setGroup(g); next(null, g === "All" ? ALL : GROUPS[g]); };
  const skills = ALL.map(k => [k, ...(score.k?.[k] || [0, 0])]).sort((a, b) => (a[1] ? a[2] / a[1] : 2) - (b[1] ? b[2] / b[1] : 2) || a[1] - b[1]);
  return <>
    <PageHero kicker="Daily practice" title="Chart gym" img="/brand/page-chart.svg">
      Endless exercises on real, anonymised charts. (Want a fixed set? Try the <Link to="/daily">daily challenge</Link>.) Ten correct reps a day builds the eye faster than one long session a week.
    </PageHero>
    <section className="card">
      <div className="stats">
        <div><b>{Math.min(done, DAILY_GOAL)} / {DAILY_GOAL}</b><span>today's goal</span></div>
        <div><b>{s} {s === 1 ? "day" : "days"}</b><span>streak</span></div>
        <div><b>{score.n ? fmt(score.ok / score.n * 100, 0) + "%" : "—"}</b><span>chart accuracy ({score.n})</span></div>
      </div>
      <div className="goalbar" role="progressbar" aria-valuemin="0" aria-valuemax={DAILY_GOAL} aria-valuenow={Math.min(done, DAILY_GOAL)}><span style={{ width: `${Math.min(100, done / DAILY_GOAL * 100)}%` }} /></div>
    </section>
    <p className="row">{["All", ...Object.keys(GROUPS)].map(g => <button key={g} className={g === group ? "" : "ghost"} onClick={() => choose(g)}>{g}</button>)}</p>
    <section className="card practice">
      <h2>{NAMES[kind]}<small className="muted">{group === "All" ? "mixed" : group}</small></h2>
      <ChartExercise key={round} kind={kind} keys hideNext onDone={() => setTick(t => t + 1)} />
      <p className="row"><span className="muted kbdhint">Keys: <kbd>1</kbd>–<kbd>3</kbd> answer · <kbd>N</kbd> next</span><span style={{ flex: 1 }} /><button className="ghost" onClick={() => next()}>Next exercise →</button></p>
    </section>
    <section className="card">
      <h2>Your skills</h2>
      <p className="muted">Weakest first. Click one to drill it.</p>
      <table className="jtable"><thead><tr><th>Skill</th><th>Tries</th><th>Accuracy</th><th>Lesson</th></tr></thead>
        <tbody>{skills.map(([k, n, ok]) => <tr key={k}>
          <td><a href="#" onClick={e => { e.preventDefault(); next(k); goTo(document.querySelector(".practice")); }}>{NAMES[k]}</a></td>
          <td>{n}</td><td className={!n ? "muted" : ok / n >= 0.8 ? "good" : ok / n < 0.5 ? "bad" : ""}>{n ? fmt(ok / n * 100, 0) + "%" : "not tried"}</td><td><Link to={`/lesson/${SKILL_LESSON[k]}`}>Read →</Link></td></tr>)}
          {score.calls?.n > 0 && <tr><td>Predict next candles</td><td>{score.calls.n}</td><td className="muted">not graded</td><td><Link to="/lesson/structure">Read →</Link></td></tr>}</tbody></table>
    </section>
  </>;
}
