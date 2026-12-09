import { Link } from "react-router-dom";
import ChartExercise, { seededPick } from "./ChartExercise.jsx";
import { PageHero } from "./pages.jsx";
import { NAMES, ALL } from "./skills.js";
import { useStore, today, fmt, goTo } from "./util.js";

// Daily challenge: five chart exercises picked from today's date, so every visitor gets the same five charts.
const N = 5;

export default function Daily() {
  const d = today();
  const [daily, setDaily] = useStore("daily", {});
  const mine = daily[d] || {};
  const kinds = [];
  for (let i = 0; i < N; i++) kinds.push(seededPick(`${d}#kind${i}`, ALL.filter(k => !kinds.includes(k)))); // five different skills
  const record = (i, ok) => { if (mine[i] === undefined) setDaily({ ...daily, [d]: { ...mine, [i]: ok } }); }; // first answer counts
  const done = Object.keys(mine).length, score = Object.values(mine).filter(Boolean).length;
  const history = Object.entries(daily).filter(([k, v]) => k !== d && Object.keys(v).length === N).sort().reverse().slice(0, 7);
  return <>
    <PageHero kicker={`Daily challenge · ${d}`} title="Today's five charts" img="/brand/page-chart.svg">
      <p className="muted">Same five charts for everyone today. Your first answer on each counts. New set at midnight.</p>
      <p><span className="pill">{done} / {N} answered{done ? ` · ${score} correct` : ""}</span></p>
    </PageHero>
    {done === N && <div className="card"><b className={score >= 4 ? "good" : score <= 2 ? "bad" : ""}>{score} / {N}</b> today. {score === N ? "Perfect run." : "Read the explanations on the ones you missed."} More practice in the <Link to="/gym">Chart gym</Link>.</div>}
    {kinds.map((k, i) => { const open = kinds.findIndex((_, j) => j !== i && mine[j] === undefined); return <section className="card practice" key={i} id={`daily${i}`}>
      <h2>{i + 1}. {NAMES[k]} <small className="muted">{mine[i] === undefined ? "" : mine[i] ? "✓ correct" : "✗ missed"}</small></h2>
      <ChartExercise kind={k} seed={`${d}#chart${i}`} onDone={r => record(i, r.ok)} />
      {mine[i] !== undefined && open >= 0 && <p><button className="ghost" onClick={() => goTo(document.getElementById(`daily${open}`))}>Next chart ({open + 1}) ↓</button></p>}
    </section>; })}
    {history.length > 0 && <section className="card"><h2 style={{ marginTop: 0 }}>Past days</h2>
      <p>{history.map(([k, v]) => `${k}: ${Object.values(v).filter(Boolean).length}/${N}`).join(" · ")}</p>
      <p className="muted">Average {fmt(history.reduce((s, [, v]) => s + Object.values(v).filter(Boolean).length, 0) / history.length, 1)} / {N} over the last {history.length} completed days.</p></section>}
  </>;
}
