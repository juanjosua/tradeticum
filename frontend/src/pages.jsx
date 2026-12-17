import { lazy, Suspense, useMemo, useState, useRef, useEffect } from "react";
import { createPortal } from "react-dom";
import { SCENARIOS } from "./scenarios.js";
import { Link, useParams } from "react-router-dom";
import { LESSONS, UNITS } from "./lessons.js";
import { useAuth, useStore, read, save, PASS, fmt, pick, lessonDone, askAI, GENS, today, streak, DAILY_GOAL, num, edgeStats, verdict, PROOF, shuffle, liveClosed, modeOf, tradeR, journalRows, deletedRows, riskPct, answer, install, TOUCH, SMOOTH } from "./util.js";
import { gates, honesty, weakSpots } from "./gates.js";
import { NAMES as SKILLS, SKILL_LESSON } from "./skills.js";
import { PRACTICE, CHARTS } from "./practice.js";
import { TERMS } from "./glossary-terms.js";
const ChartExercise = lazy(() => import("./ChartExercise.jsx")); // pulls in the charting library only when a chart is shown
import Simulator, { simulate } from "./Simulator.jsx";
import { LUCK, rOf } from "./luck.js";
import { sizeTrade, liqPrice, liqFirst } from "./risk.js";
import { PRESETS } from "./sandbox.js";

export function PageHero({ kicker, title, img, children, compact }) { // compact: no art, for working pages where the tool should start high
  return <header className={"lesson-hero" + (compact ? " compact" : "")}>
    <div><p className="kicker">{kicker}</p><h1>{title}</h1>{children}</div>
    {!compact && <img src={img + "?v=light"} alt="" width="360" height="180" />}
  </header>;
}

// last 12 weeks of activity, one square per day, oldest top-left
function Heatmap({ act }) {
  const days = [], d = new Date();
  d.setDate(d.getDate() - 83);
  for (let i = 0; i < 84; i++, d.setDate(d.getDate() + 1)) {
    const k = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    days.push([k, act[k] || 0]);
  }
  return <div className="heat" role="img" aria-label={`Activity over the last 12 weeks: ${days.filter(x => x[1]).length} active days`}>{days.map(([k, n]) =>
    <span key={k} aria-hidden="true" title={`${k}: ${n} actions`} style={{ opacity: n ? 0.35 + 0.65 * Math.min(1, n / DAILY_GOAL) : 1 }} className={n ? "on" : ""} />)}</div>;
}

// First-visit guide: how the pieces fit together. Hidden once you start or dismiss it.
// Offer to install the site as an app (full screen, offline, an icon on the home screen). Hidden once installed or dismissed.
function InstallCard() {
  const [, tick] = useState(0), [hide, setHide] = useState(() => localStorage.getItem("tt_hideinstall") === "1");
  useEffect(() => { const h = () => tick(n => n + 1); addEventListener("tt-install", h); return () => removeEventListener("tt-install", h); }, []);
  const standalone = matchMedia("(display-mode: standalone)").matches || navigator.standalone;
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent) && !standalone;
  if (hide || standalone || (!install.prompt && !ios)) return null;
  const dismiss = () => { localStorage.setItem("tt_hideinstall", "1"); setHide(true); };
  const go = async () => { install.prompt.prompt(); const { outcome } = await install.prompt.userChoice; install.prompt = null; if (outcome === "accepted") dismiss(); else tick(n => n + 1); };
  return <section className="card row installcard">
    <span style={{ flex: "1 1 16rem" }}><b>Install Tradeticum</b> — an icon on your home screen, full screen, and it works offline. {ios && <>On iPhone or iPad: tap <b>Share</b>, then <b>Add to Home Screen</b>.</>}</span>
    {install.prompt && <button onClick={go}>Install</button>}<button className="ghost" onClick={dismiss}>Not now</button>
  </section>;
}

function StartHere({ fresh }) {
  const [hide, setHide] = useState(() => localStorage.getItem("tt_hideintro") === "1");
  const { user } = useAuth();
  if (!fresh || hide) return null;
  return <section className="card starthere">
    <h2 style={{ marginTop: 0 }}>New here? How to use Tradeticum</h2>
    <ol>
      <li><b><Link to="/learn">Learn</Link></b> — read a lesson, do its practice, pass the quiz (80%). Start at lesson 1; risk comes before charts on purpose.</li>
      <li><b>Drill daily</b> — the <Link to="/daily">daily challenge</Link>, <Link to="/drills">risk drills</Link> and <Link to="/review?mode=cards">flashcards</Link>. Ten actions a day builds the habit.</li>
      <li><b>Practise decisions</b> — the <Link to="/chart">chart trainer</Link> shows real past charts with the coin hidden. Aim for 100+ trades whose expectancy stays above zero after subtracting 2 standard errors.</li>
      <li><b>Keep a record</b> — log trades and weekly reviews in the <Link to="/journal">journal</Link>. Real money only after the numbers prove an edge.</li>
    </ol>
    <p className="row"><Link className="btn ghostbtn" to={`/lesson/${LESSONS[0].id}`}>Start lesson 1</Link><button className="ghost" onClick={() => { localStorage.setItem("tt_hideintro", "1"); setHide(true); }}>Got it, hide this</button>
      {!user && <span className="muted">Want progress on all your devices? <Link to="/account">Create a free account</Link>.</span>}</p>
  </section>;
}

const Stat = ({ label, value, cls, sub }) => <div className="card stat"><span className="muted">{label}</span><b className={cls}>{value}</b>{sub && <small className="muted">{sub}</small>}</div>;

export function Home() {
  const quiz = read("quiz", {}), d = read("drill", { n: 0, ok: 0 }), t = read("trades", []).filter(x => !x.arch);
  const done = LESSONS.filter(l => lessonDone(quiz, l.id)).length, next = LESSONS.find(l => !lessonDone(quiz, l.id));
  const te = edgeStats(t.map(x => x.r));
  const cx = read("chartex", { n: 0, ok: 0 }), exam = read("exam", null), jn = liveClosed(read("journal", []));
  const act = read("activity", {}), todayN = act[today()] || 0, st = streak(act);
  const last = LESSONS.find(l => l.id === localStorage.getItem("tt_last"));
  const closed = m => read("journal", []).filter(x => modeOf(x) === m).map(x => ({ r: tradeR(x), date: x.date, followed: x.followed, riskPct: riskPct(x) })).filter(x => x.r !== null);
  const spots = weakSpots({ missed: read("missed", []), quizLen: Object.fromEntries(LESSONS.map(l => [l.id, l.quiz.length])), drillK: d.k, chartK: cx.k, trades: t });
  const road = gates({ lessonsPassed: done, lessonsTotal: LESSONS.length, examBest: exam?.best ?? null, drill: d, trainerR: t.map(x => x.r), paper: closed("paper"), real: closed("real"), warnings: honesty(journalRows(read("journal", [])), today(), deletedRows(read("deleted", []))).length }, edgeStats);
  const returning = done > 0 || Object.keys(act).length > 0;
  // Today's one filled button follows the gate; while still in lessons the hero's button is the only primary (risk before charts: Daily never leads)
  const TOOL = { drill: ["/drills", "Risk drills"], trainer: ["/chart", "Chart trainer"], paper: ["/journal", "Journal"], real: ["/journal", "Journal"], scale: ["/journal", "Journal"] };
  const tool = TOOL[road.list[road.at]?.id], step = tool || (next ? [`/lesson/${next.id}`, next.title] : ["/review?mode=exam", "the final exam"]);
  const daily = read("daily", {})[today()], dailyDone = daily && Object.keys(daily).length === 5;
  return <div className={returning ? "home returning" : "home"}>
    <section className="hero">
      <div>
        <h1>Learn to trade crypto <span>properly</span></h1>
        <p className="muted">Risk first, charts second, proof before money. Read, pass the quiz, drill the math, then practise decisions on real (hidden) charts. Stuck? Ask the AI tutor on any lesson.</p>
        <Link className="btn" to={next ? `/lesson/${next.id}` : "/chart"}>{next ? (done ? "Continue the path" : "Start learning") : "Open chart trainer"}</Link>
        {last && last.id !== next?.id && <p style={{ fontSize: ".9rem", margin: ".2rem 0" }}>Last opened: <Link to={`/lesson/${last.id}`}>{last.title}</Link></p>}
        <p className="muted" style={{ fontSize: ".9rem" }}>{next ? <>Next up: <b>{next.title}</b></> : `All lessons passed — now prove it in the chart trainer: ${PROOF}.`}</p>
      </div>
      <img src="/brand/hero.svg?v=light" alt="A long trade with entry, a stop one R below and a target two R above" width="560" height="360" />
    </section>
    <StartHere fresh={done === 0} />
    <InstallCard />
    <div className="homecols"><div>
    <section className="card today">
      <div>
        <h2 style={{ margin: 0 }}>Today</h2>
        <p className="muted" style={{ margin: ".2rem 0 .6rem" }}>{todayN >= DAILY_GOAL ? <>Goal done. If you have time: <Link to={step[0]}>{step[1]} →</Link></> : `${DAILY_GOAL - Math.min(todayN, DAILY_GOAL)} more actions to hit today's goal.`} Streak: <b>{st} {st === 1 ? "day" : "days"}</b></p>
        <div className="goalbar"><span style={{ width: `${Math.min(100, todayN / DAILY_GOAL * 100)}%` }} /></div>
        <p className="row" style={{ marginTop: ".8rem" }}>{tool && <Link className="btn" to={tool[0]}>{tool[1]}</Link>}
          <Link className="btn ghostbtn" to="/daily" aria-label={dailyDone ? "Daily challenge, done" : "Daily challenge"}>{dailyDone ? "Daily ✓" : "Daily"}</Link><Link className="btn ghostbtn" to="/review" aria-label="Mixed review">Review</Link></p>
      </div>
      <Heatmap act={act} />
    </section>
    {spots.length > 0 && <section className="card weak"><h2 style={{ marginTop: 0 }}>Your weak spots</h2>
      <ul>{spots.map(s => <li key={s.kind}><WeakSpot s={s} /></li>)}</ul></section>}
    <div className="grid">
      <Stat label="Lessons passed" value={`${done} / ${LESSONS.length}`} />
      <Stat label="Risk drills correct" value={`${d.ok} / ${d.n}`} />
      <Stat label="Practice trades" value={t.length} />
      <Stat label="Practice expectancy" value={te ? fmt(te.mean) + "R" : "—"} cls={verdict(te)} sub={te && (te.n === 1 ? "? · 1 trade" : `± ${fmt(2 * te.se)}R (2 SE) · ${te.n} trades`)} />
      <Stat label="Chart exercises" value={cx.n ? `${fmt(cx.ok / cx.n * 100, 0)}% of ${cx.n}` : "—"} />
      <Stat label="Final exam best" value={exam ? fmt(exam.best * 100, 0) + "%" : "—"} cls={exam ? (exam.best >= PASS ? "good" : "bad") : ""} />
      <Stat label="Paper + real trades" value={jn} />
    </div>
    </div><aside>
    <section className="road"><h2 className="row">Your road to real money <span style={{ flex: 1 }} /><Link to="/lesson/path" style={{ fontSize: ".95rem", fontWeight: 400 }}>How the gates work →</Link></h2>
    <ol className="gates">{road.list.map((g, i) =>
      <li key={g.id} className={g.done ? "done" : i === road.at ? "now" : "later"}>
        <b>{i + 1} · {g.name}</b>{g.done ? <span className="good"> ✓ passed</span> : i === road.at && <span className="pill">you are here</span>}
        {i === road.at && <>{g.checks.length > 0 && <ul>{g.checks.map(([ok, text, to]) => <li key={text} className={ok ? "good" : ""}>{ok ? "✓" : "○"} <Link to={to}>{text}</Link></li>)}</ul>}
          {g.final && <p className="muted">Step risk up 0.25% → 0.5% → 0.75% → 1%, each step only after another 100 real trades that hold up. Down 10% from your equity peak: drop back one step.</p>}</>}
      </li>)}</ol></section>
    <p><Link to="/achievements">All achievements →</Link></p></aside></div>
  </div>;
}

const HABITS = { "tight-stop": ["trainer stops were under 1 ATR — inside normal noise", "Indicators: ATR"],
  "small-target": ["trainer targets were under 2R — that needs a high win rate just to break even", "Expectancy"],
  "against-trend": ["trainer trades went against the higher-timeframe trend", "Multi-timeframe analysis"] };
function WeakSpot({ s }) {
  if (s.kind === "lesson") { const l = LESSONS.find(x => x.id === s.id);
    return <>Still open in <b>{l.title}</b>: {[s.q && `${s.q} of ${l.quiz.length} quiz questions`, s.other && `${s.other} scenario or flashcard ${s.other === 1 ? "miss" : "misses"}`].filter(Boolean).join(" and ")} (each clears after two right answers in a row). <Link to={`/lesson/${s.id}`}>Reread it and retake the quiz →</Link></>; }
  if (s.kind === "chart") return <><b>{SKILLS[s.id]}</b> chart exercises: {s.ok} of {s.n} right ({fmt(s.ok / s.n * 100, 0)}%). <Link to={`/gym?skill=${s.id}`}>Practise it →</Link> · <Link to={`/lesson/${SKILL_LESSON[s.id]}`}>Lesson</Link></>;
  if (s.kind === "drill") return <><b>{DRILL_NAMES[s.id] || s.id}</b> drills: {s.ok} of {s.n} right ({fmt(s.ok / s.n * 100, 0)}%). <Link to={`/drills?topic=${s.id}`}>Drill this topic →</Link></>;
  const [what, title] = HABITS[s.id];
  return <>{s.n} of your last {s.of} {what}. <Link to={`/lesson/${s.lesson}`}>{title} →</Link></>;
}

const plain = html => html.replace(/<[^>]+>/g, " ").replace(/&[a-z]+;/g, " ").replace(/\s+/g, " ");
const TEXT = Object.fromEntries(LESSONS.map(l => [l.id, plain(l.body)]));

function LessonSearch({ q }) {
  const s = q.trim().toLowerCase();
  const hits = LESSONS.map(l => {
    const t = TEXT[l.id], i = t.toLowerCase().indexOf(s), inTitle = l.title.toLowerCase().includes(s);
    return (inTitle || i >= 0) && { l, inTitle, snip: i >= 0 ? (i > 40 ? "…" : "") + t.slice(Math.max(0, i - 40), i + s.length + 80) + "…" : "" };
  }).filter(Boolean).sort((a, b) => b.inTitle - a.inTitle);
  if (!hits.length) return <p className="muted">No lesson mentions “{q}”. Try the <Link to="/glossary">glossary</Link>.</p>;
  return <ul className="search">{hits.map(({ l, snip }) =>
    <li key={l.id}><Link to={`/lesson/${l.id}`}>{l.title}</Link> <small className="muted">{l.unit}</small>{snip && <div className="muted snip">{snip}</div>}</li>)}</ul>;
}

export function Learn() {
  const quiz = read("quiz", {}), first = read("mastery", {}).first || {};
  const [q, setQ] = useState("");
  const next = LESSONS.find(l => !lessonDone(quiz, l.id)); // "you are here": the first lesson not yet passed
  // bring it into view on arrival, unless the page came back to a remembered scroll spot
  useEffect(() => { const t = setTimeout(() => scrollY < 50 && document.querySelector(".lesson-list li.here")?.scrollIntoView({ block: "center" }), 150); return () => clearTimeout(t); }, []);
  return <>
    <PageHero kicker="Curriculum" title="The path" img="/brand/page-learn.svg">
      <p className="muted">{LESSONS.length} lessons in {UNITS.length} units, from the basics to professional practice. Pass each quiz with {PASS * 100}% to tick the lesson.</p>
      <p><span className="pill">{LESSONS.filter(l => lessonDone(quiz, l.id)).length} / {LESSONS.length} passed</span></p>
    </PageHero>
    <input type="search" placeholder="Search all lessons…" value={q} onChange={e => setQ(e.target.value)} aria-label="Search all lessons" style={{ marginBottom: "1rem" }} />
    {q.trim().length >= 2 ? <LessonSearch q={q} /> : UNITS.map((u, ui) => {
      const ls = LESSONS.filter(l => l.unit === `${ui + 1} · ${u.name}`), passed = ls.filter(l => lessonDone(quiz, l.id)).length;
      const head = <h2 className="unit-head"><span>Unit {ui + 1}</span> {u.name} <small className="muted">{passed === ls.length ? "✓ " : ""}{passed} / {ls.length}</small></h2>;
      const list = <ul className="lesson-list">{ls.map(l =>
          <li key={l.id} className={lessonDone(quiz, l.id) ? "done" : l === next ? "here" : ""}><Link to={`/lesson/${l.id}`}>{l.title}</Link>{l === next && <span className="pill">You are here</span>}{quiz[l.id] != null && <small className="muted"> · quiz {Math.round(quiz[l.id] * 100)}%{first[l.id] != null && first[l.id] !== quiz[l.id] && ` (first try ${Math.round(first[l.id] * 100)}%)`}</small>}</li>)}</ul>;
      // a fully passed unit folds to its heading, so the list opens near where you are
      return passed === ls.length ? <details key={u.name} className="unit unitdone"><summary>{head}</summary>{list}</details> : <section key={u.name} className="unit">{head}{list}</section>;
    })}
  </>;
}

// A half-done quiz is kept on this device (not synced), so a phone closing the app doesn't lose it; one lesson at a time.
const quizDraft = lesson => { try { const d = JSON.parse(localStorage.getItem("tt_quizdraft")); return d?.id === lesson.id && d.orders.length === lesson.quiz.length ? d : null; } catch { return null; } };

function Quiz({ lesson, next }) {
  const [picks, setPicks] = useState(() => quizDraft(lesson)?.picks || {});
  const [attempt, setAttempt] = useState(0);
  const [quiz, setQuiz] = useStore("quiz", {});
  // shuffle option order per visit so the right answer isn't always in the same slot (a resumed quiz keeps its order)
  const orders = useMemo(() => (attempt === 0 && quizDraft(lesson)?.orders) || lesson.quiz.map(q => shuffle(q.o.map((_, i) => i))), [lesson, attempt]);
  const n = lesson.quiz.length, answered = Object.keys(picks).length;
  const right = lesson.quiz.filter((q, i) => picks[i] === q.a).length;
  const choose = (qi, oi) => {
    if (picks[qi] !== undefined) return;
    const p = { ...picks, [qi]: oi }; setPicks(p);
    answer(`${lesson.id}:${qi}`, oi === lesson.quiz[qi].a);
    localStorage.setItem("tt_quizdraft", JSON.stringify({ id: lesson.id, picks: p, orders }));
    if (Object.keys(p).length === n) {
      localStorage.removeItem("tt_quizdraft");
      const score = lesson.quiz.filter((q, i) => p[i] === q.a).length / n;
      setQuiz(cur => ({ ...cur, [lesson.id]: Math.max(cur[lesson.id] ?? 0, score) }));
      const m = read("mastery", {}); if (m.first?.[lesson.id] == null) save("mastery", { ...m, first: { ...m.first, [lesson.id]: score } }); // first try: retakes can't hide it
    }
  };
  return <>
    {lesson.quiz.map((q, qi) => {
      const p = picks[qi];
      return <div className="card" key={qi}>
        <p><b>{qi + 1}. {q.q}</b></p>
        {orders[qi].map(oi => <button key={oi} className={"opt" + (p === undefined ? "" : oi === q.a ? " right" : oi === p ? " wrong" : "")} onClick={() => choose(qi, oi)}>{q.o[oi]}</button>)}
        {p !== undefined && <p className="muted">{p === q.a ? "Correct. " : "Not quite. "}{q.why}</p>}
      </div>;
    })}
    {answered === n && <div className="card"><b className={right / n >= PASS ? "good" : "bad"}>{right} / {n}</b> — {right / n >= PASS ? "lesson passed." : "re-read and try again."} <button className="ghost" onClick={() => { localStorage.removeItem("tt_quizdraft"); setPicks({}); setAttempt(a => a + 1); setTimeout(() => document.getElementById("quiz")?.scrollIntoView({ behavior: SMOOTH }), 50); }}>Retry</button>
      {right / n >= PASS && <Link className="btn nextlesson" to={next ? `/lesson/${next.id}` : "/chart"}>{next ? `Next lesson: ${next.title} →` : "All lessons done — go practise →"}</Link>}
      {right / n >= PASS && lesson.tool && <Link className="btn ghostbtn nextlesson" to={lesson.tool[0]}>{lesson.tool[1]}</Link>}</div>}
  </>;
}

// Chat with the AI tutor about the open lesson. The lesson text goes along as context.
function Tutor({ lesson }) {
  const [msgs, setMsgs] = useState([]);
  const [q, setQ] = useState("");
  const [busy, setBusy] = useState(false), end = useRef();
  useEffect(() => { setMsgs([]); }, [lesson.id]);
  useEffect(() => { if (msgs.length) end.current?.scrollIntoView({ behavior: SMOOTH, block: "nearest" }); }, [msgs.length, busy]); // replies land above the box: bring them into view
  const text = useMemo(() => { const d = document.createElement("div"); d.innerHTML = lesson.body; return d.textContent; }, [lesson]);
  const send = async e => {
    e.preventDefault();
    if (!q.trim() || busy) return;
    const next = [...msgs, { role: "user", content: q.trim() }];
    setMsgs(next); setQ(""); setBusy(true);
    try { setMsgs([...next, { role: "assistant", content: await askAI("ask", { title: lesson.title, text, messages: next.slice(-8) }) }]); }
    catch (err) { setMsgs([...next, { role: "error", content: err.message }]); }
    setBusy(false);
  };
  return <div className="card tutor">
    <p><b>Ask the AI tutor</b> <span className="muted">— about this lesson, in English or Bahasa Indonesia</span></p>
    {msgs.map((m, i) => <div key={i} className={"msg " + m.role}>{m.content}</div>)}
    {busy && <div className="msg assistant muted">Thinking…</div>}
    <form className="row" onSubmit={send} ref={end} style={{ scrollMarginBottom: "5rem" }}>
      <input value={q} onChange={e => setQ(e.target.value)} placeholder="e.g. Why is 1% risk better than 5% if I'm confident?" style={{ flex: 1 }} aria-label="Question for the tutor" enterKeyHint="send" autoComplete="off" />
      <button disabled={busy || !q.trim()}>Ask</button>
    </form>
  </div>;
}

// One generated number exercise; counts toward the risk-drill score.
// one more answer in the "drill" store, keeping the per-topic counts
export const addDrill = (key, ok) => d => { const m = d.k?.[key] || [0, 0]; return { n: d.n + 1, ok: d.ok + ok, k: { ...d.k, [key]: [m[0] + 1, m[1] + ok] } }; };
function CalcExercise({ gen }) {
  const [p, setP] = useState(() => GENS[gen]());
  const [val, setVal] = useState("");
  const [res, setRes] = useState(null);
  const [, setD] = useStore("drill", { n: 0, ok: 0 });
  const check = e => {
    e.preventDefault();
    const v = num(val);
    if (isNaN(v) || res !== null) return;
    const ok = Math.abs(v - p.ans) <= Math.max(Math.abs(p.ans) * (p.tol ?? 0.02), 0.01);
    setD(addDrill(gen, ok)); setRes(ok);
  };
  const again = () => { setP(GENS[gen]()); setVal(""); setRes(null); };
  return <div className="exercise">
    <p>{p.q}</p>
    <form className="row" onSubmit={check}>
      <input value={val} onChange={e => setVal(e.target.value)} readOnly={res !== null} inputMode="decimal" enterKeyHint="go" autoComplete="off" style={{ maxWidth: 180 }} aria-label="Your answer" />
      <span className="muted">{p.unit}</span>
      {res === null ? <button>Check</button> : <button type="button" className="ghost" onClick={again}>New numbers</button>}
    </form>
    <div aria-live="polite">{res !== null && <p><span className={res ? "good" : "bad"}>{res ? "Correct" : "Answer: " + fmt(p.ans, 4)}</span> — {p.how}</p>}</div>
  </div>;
}

function Practice({ id, skip }) {
  const pr = PRACTICE[id];
  const charts = (CHARTS[id] || []).filter(k => skip !== "chart:" + k), calcs = (pr?.calc || []).filter(g => skip !== "calc:" + g); // an exercise already shown in the lesson isn't repeated here
  const [done, setDone] = useStore("practice", {});
  if (!pr) return null;
  const mine = done[id] || [];
  const toggle = i => setDone(cur => { const m = cur[id] || []; return { ...cur, [id]: m.includes(i) ? m.filter(x => x !== i) : [...m, i] }; });
  return <section className="card practice">
    <h2>Practice <small className="muted">{mine.length} / {pr.tasks.length} tasks done</small></h2>
    {charts.length > 0 && <>
      <h3>On the chart</h3>
      <Suspense fallback={<p className="muted">Loading chart…</p>}>{charts.map(k => <ChartExercise key={k} kind={k} />)}</Suspense>
    </>}
    {calcs.length > 0 && <>
      <h3>Work it out</h3>
      {calcs.map(g => <CalcExercise key={g} gen={g} />)}
    </>}
    {skip?.startsWith("sandbox") && SCENARIOS.some(s => s.lesson === id) && <><h3>What would you do?</h3><ScenarioCard lessonId={id} /></>}
    <h3>Do it yourself</h3>
    <ul className="tasks">{pr.tasks.map((task, i) =>
      <li key={i} className={mine.includes(i) ? "done" : ""}>
        <label><input type="checkbox" checked={mine.includes(i)} onChange={() => toggle(i)} /> <span>{task}</span></label>
      </li>)}</ul>
  </section>;
}

// Glossary tooltips: the first mention of each glossary term in a lesson gets a dotted underline and its definition on hover/tap.
const STOP = new Set(["long", "short", "cross", "ask", "bid", "spot", "range", "hedge", "volume", "timeframe", "liquidity", "volatility", "leverage"]);
const VARIANTS = TERMS.flatMap(([term, def]) => {
  const inner = term.match(/\(([^)]+)\)/)?.[1], base = term.replace(/\s*\(.*\)/, "");
  return [...base.split(" / "), ...(inner ? inner.split(" / ") : [])].map(v => v.trim())
    .filter(v => v.length >= 3 && !STOP.has(v.toLowerCase())).map(v => [v, term, def]);
}).sort((a, b) => b[0].length - a[0].length);
const esc = v => v.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
function addTooltips(root) {
  const used = new Set();
  for (const [v, term, def] of VARIANTS) {
    if (used.has(term)) continue;
    const re = new RegExp(`\\b${esc(v)}\\b`, "i");
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: n => n.parentElement.closest("a, abbr, h1, h2, h3, code") ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT });
    for (let n; (n = walker.nextNode());) {
      const m = re.exec(n.data);
      if (!m) continue;
      const mid = n.splitText(m.index); mid.splitText(m[0].length);
      const ab = document.createElement("abbr");
      ab.className = "gl"; ab.tabIndex = 0; ab.dataset.tip = `${term}: ${def}`; ab.textContent = mid.data;
      const sr = document.createElement("span"); sr.className = "sr"; sr.textContent = ` (${def})`; ab.append(sr); // the pop-up is CSS only, so screen readers get the meaning here
      mid.replaceWith(ab); used.add(term);
      break;
    }
  }
}

// Personal notes per lesson, synced with the rest of the progress.
function Notes({ id }) {
  const [notes, setNotes] = useStore("notes", {});
  return <section className="card">
    <h2 style={{ marginTop: 0 }}>My notes</h2>
    <textarea rows="4" value={notes[id] || ""} placeholder="Write the lesson in your own words — the rules you'll actually use." aria-label="My notes for this lesson"
      onChange={e => setNotes({ ...notes, [id]: e.target.value })} />
  </section>;
}

// slot.after = how many <h3> sections come first (≥1, so never in the intro); the exercise mounts before the next <h3>, or at the end
const withSlot = (body, slot) => {
  if (!slot) return body;
  let at = -1;
  for (let n = 0; n <= slot.after; n++) { at = body.indexOf("<h3", at + 1); if (at < 0) break; }
  return at < 0 ? body + "<div data-slot></div>" : body.slice(0, at) + "<div data-slot></div>" + body.slice(at);
};

function LessonBody({ body, slot, lessonId }) {
  const ref = useRef(), [target, setTarget] = useState(null);
  const html = useMemo(() => withSlot(body, slot).replace(/<(\/?)h3/g, "<$1h2"), [body, slot]); // sections are h2 under the page h1
  useEffect(() => { addTooltips(ref.current); setTarget(ref.current.querySelector("[data-slot]")); }, [html]);
  return <>
    <article ref={ref} className="lesson" dangerouslySetInnerHTML={{ __html: html }} />
    {target && createPortal(<Slot key={lessonId} w={slot.w} lessonId={lessonId} />, target)}
  </>;
}

function Slot({ w, lessonId }) {
  const [type, arg] = w.split(":");
  return <div className="card exercise-inline">
    {type === "chart" ? <Suspense fallback={<p className="muted">Loading chart…</p>}><ChartExercise kind={arg} /></Suspense>
      : type === "calc" ? <><p className="muted">Try it now</p><CalcExercise gen={arg} /></>
      : type === "luck" ? <LuckOrSkill />
      : type === "sandbox" ? <Sandbox preset={arg} />
      : <ScenarioCard lessonId={lessonId} />}
  </div>;
}

// The lesson's own "what would you do?" decision, recorded under the same key as Review and the exam.
function ScenarioCard({ lessonId }) {
  const idx = SCENARIOS.findIndex(s => s.lesson === lessonId), s = SCENARIOS[idx];
  const order = useMemo(() => shuffle(s.o.map((_, i) => i)), [s]);
  const [p, setP] = useState();
  const choose = oi => { if (p !== undefined) return; setP(oi); answer(`${lessonId}:s${idx}`, oi === s.a); };
  return <>
    <p className="muted">What would you do?</p>
    <p><b>{s.q}</b></p>
    {order.map(oi => <button key={oi} className={"opt" + (p === undefined ? "" : oi === s.a ? " right" : oi === p ? " wrong" : "")} onClick={() => choose(oi)}>{s.o[oi]}</button>)}
    <div aria-live="polite">{p !== undefined && <p className="muted">{p === s.a ? "Correct. " : "Not quite. "}{s.why} {p !== s.a && "It comes back in Review → Mixed."}</p>}</div>
  </>;
}

// "Predict first": a guess before reading helps the lesson stick, even when it's wrong. Locked once picked; synced inside practice.
function Hook({ lesson, mine, lock }) {
  const [skipped, setSkipped] = useState(false);
  const h = lesson.hook;
  if (!h || (skipped && mine === undefined)) return null;
  return <section className="card hook">
    <p className="muted">Predict first — no penalty for being wrong</p>
    <p><b>{h.q}</b></p>
    {mine === undefined ? <>
      {h.o.map((o, i) => <button key={i} className="opt" onClick={() => lock(i)}>{o}</button>)}
      <button className="ghost" onClick={() => setSkipped(true)}>Skip</button>
    </> : <p>Your prediction: <b>{h.o[mine]}</b>. The answer is at the end of the lesson.</p>}
  </section>;
}

function HookReveal({ lesson, mine }) {
  const h = lesson.hook;
  if (!h || mine === undefined) return null;
  return <section className="card hook" aria-live="polite">
    <p className="muted">Your prediction</p>
    <p><b className={mine === h.a ? "good" : "bad"}>{mine === h.a ? "You called it." : `You guessed "${h.o[mine]}". The answer: ${h.o[h.a]}.`}</b> {h.why}</p>
  </section>;
}

export function Lesson() {
  const { id } = useParams();
  const i = LESSONS.findIndex(l => l.id === id);
  const [prac, setPrac] = useStore("practice", {}), hk = "hook:" + id, mine = prac[hk]?.[0]; // before the early return: hooks run every render
  if (i < 0) return <Learn />;
  const l = LESSONS[i], prev = LESSONS[i - 1], next = LESSONS[i + 1];
  const lock = oi => setPrac(cur => cur[hk] ? cur : { ...cur, [hk]: [oi] }); // first pick is final
  localStorage.setItem("tt_last", l.id); // device-local "resume" pointer
  document.title = `${l.title} — Tradeticum`;
  return <>
    <PageHero kicker={`${l.unit} · lesson ${i + 1} of ${LESSONS.length} · ${Math.max(1, Math.round(l.body.replace(/<[^>]+>/g, " ").split(/\s+/).length / 200))} min read${l.slot ? " + 1 exercise" : ""}`} title={l.title} img={`/brand/${l.art}.svg`}>
      <p className="row"><Link to="/learn">← All lessons</Link><a href="#quiz" onClick={e => { e.preventDefault(); document.getElementById("quiz").scrollIntoView({ behavior: SMOOTH }); }}>Jump to the quiz ↓</a></p>
    </PageHero>
    <Hook key={"h" + l.id} lesson={l} mine={mine} lock={lock} />
    <LessonBody body={l.body} slot={l.slot} lessonId={l.id} />
    <HookReveal lesson={l} mine={mine} />
    <Practice key={l.id} id={l.id} skip={l.slot?.w} />
    <Notes key={"n" + l.id} id={l.id} />
    <Tutor lesson={l} />
    <h2 id="quiz">Quiz</h2>
    <Quiz key={l.id} lesson={l} next={next} />
    <p className="row">{prev && <Link to={`/lesson/${prev.id}`}>← Previous</Link>}<span style={{ flex: 1 }} />
      {next ? <Link to={`/lesson/${next.id}`}>Next: {next.title} →</Link> : <Link to="/chart">Go practise →</Link>}</p>
  </>;
}

const DRILL_NAMES = { size: "Position size", posval: "Position value", breakeven: "Break-even win rate", expectancy: "Expectancy", liq: "Liquidation price",
  recovery: "Recovery after a loss", rmult: "R multiple", funding: "Funding cost", basis: "Futures basis", kelly: "Kelly fraction", streak: "Losing streaks",
  atrsize: "ATR sizing", fees: "Fee drag", feeshare: "Fees vs risk", rr: "Reward : risk", profitfactor: "Profit factor", stderr: "Standard error",
  fdv: "Locked supply", mcap: "Market cap", annvol: "Annualised volatility" };

// Tap-to-change sandbox: the consequence first, the formula after. Presets and maths live in sandbox.js.
function Sandbox({ preset }) {
  const P = PRESETS[preset], [v, setV] = useState(P.start), o = P.compute(v), r = o.ruler;
  const H = 220, hi = r.entry * 1.01, lo = r.lo ?? r.stop - r.entry * 0.01, y = p => (hi - p) / (hi - lo) * H;
  const hasLiq = r.liq !== undefined, onScale = hasLiq && r.liq !== null && r.liq >= lo;
  const line = (p, color, label, dash) => <><line x1="98" x2="150" y1={y(p)} y2={y(p)} stroke={color} strokeWidth="2" strokeDasharray={dash} />
    <text x="92" y={y(p) + 4} fill={color} fontSize="13" textAnchor="end">{label}</text></>;
  return <>
    <p className="muted">{P.intro}</p>
    <div aria-live="polite" className="sbhead"><p className="riskhead">{o.headline.warn ? <><b>{o.headline.warn[0]}</b> {o.headline.warn[1]}</>
      : <>{o.headline.label}: <b>{o.headline.value}</b></>}</p></div>
    {P.controls.map(c => <div key={c.key} className="sbrow"><span className="muted">{c.label}</span>
      <div className="seg" data-n={c.steps.length} role="group" aria-label={c.label}>{c.steps.map((s, i) =>
        <button key={s} aria-pressed={v[c.key] === s} onClick={() => setV(cur => ({ ...cur, [c.key]: s }))}>{c.labels ? c.labels[i] : s + (c.unit || "")}</button>)}</div></div>)}
    {o.extra && <p className="muted">{o.extra}</p>}
    <div className="sbviz">
    <div className="stats">{o.tiles.map(([val, label]) => <div key={label}><b>{val}</b><span>{label}</span></div>)}</div>
    <svg viewBox={`0 0 250 ${H + 10}`} className="simchart ruler" role="img" aria-label={`Price ruler: entry ${fmt(r.entry)}, stop ${fmt(r.stop)}${hasLiq ? ", liquidation " + r.liqText : ""}`}>
      <g transform="translate(0,5)">
        <line x1="124" x2="124" y1="0" y2={H} stroke="#dbe6f2" strokeWidth="2" />
        {line(r.entry, "#51607a", `Entry $${fmt(r.entry)}`)}
        {line(r.stop, "#f59e0b", `Stop $${fmt(r.stop)}`)}
        {hasLiq && (r.liq === null ? <text x="156" y={y(r.entry) + 4} fill="#ef4444" fontSize="13">Liq. at entry</text>
          : onScale ? <><line x1="98" x2="150" y1={y(r.liq)} y2={y(r.liq)} stroke="#ef4444" strokeWidth="2" strokeDasharray="5 3" />
            <text x="156" y={y(r.liq) + 4} fill="#ef4444" fontSize="13">Liq. ≈ {r.liqText}</text></>
          : <text x="156" y={H - 4} fill="#ef4444" fontSize="13">↓ liq. {r.liqText}</text>)}
      </g>
    </svg>
    </div>
    {o.note && <p className="muted">{o.note}</p>}
    <p>{o.caption}</p>
    <details className="sbmath"><summary>Show the math</summary>{o.math.map((m, i) => <p key={i}><code>{m}</code></p>)}</details>
  </>;
}

// Spot the skilled trader: four simulated records, one with a real edge. Short samples can't tell them apart.
function LuckOrSkill() {
  const [round, setRound] = useState(0), [n, setN] = useState(LUCK.steps[0]), [pickd, setPick] = useState(null);
  const traders = useMemo(() => shuffle([LUCK.skilled, LUCK.zero, LUCK.zero, LUCK.zero]).map(win =>
    ({ skilled: win === LUCK.skilled, rs: rOf(simulate({ win, rr: LUCK.rr, risk: LUCK.risk, trades: LUCK.max, fee: LUCK.fee }, 1).curves[0], LUCK.risk) })), [round]);
  const mine = useMemo(() => read("trades", []).filter(t => !t.arch).map(t => t.r).filter(r => Number.isFinite(r)), []);
  const L = "ABCD", sk = traders.findIndex(t => t.skilled), you = mine.length >= 30 ? mine.slice(0, n) : null;
  const cum = rs => rs.reduce((a, r) => (a.push(a.at(-1) + r), a), [0]);
  const lines = traders.map(t => cum(t.rs.slice(0, n))), yl = you && cum(you);
  const all = [...lines, ...(yl ? [yl] : [])].flat(), lo = Math.min(-5, ...all), hi = Math.max(5, ...all);
  const W = innerWidth < 720 ? 380 : 700, H = 240, PAD = 22, x = t => t / n * (W - PAD), y = v => H - 8 - (v - lo) / (hi - lo) * (H - 16);
  const path = c => c.map((v, t) => `${t ? "L" : "M"}${x(t).toFixed(1)},${y(v).toFixed(1)}`).join("");
  const COL = ["#0b6fd4", "#f59e0b", "#f472b6", "#38bdf8"]; // no green: a trader's colour must not hint at "right"
  return <>
    <p className="muted">Luck or skill?</p>
    <p>One of these traders has a real edge: <b>+0.15R per trade after fees</b> (40% winners at +2R, 0.05R fees). The other three have none: <b>0R</b>. Which one is skilled?</p>
    <div className="seg" data-n={LUCK.steps.length} role="group" aria-label="Number of trades">{LUCK.steps.map(s => <button key={s} aria-pressed={s === n} onClick={() => setN(s)}>{s} trades</button>)}</div>
    <svg viewBox={`0 0 ${W} ${H}`} className="simchart" role="img" aria-label={`Total R of four traders after ${n} trades`}>
      <line x1="0" x2={W - PAD} y1={y(0)} y2={y(0)} stroke="#51607a" strokeDasharray="4 4" />
      <text x="4" y={y(0) - 4} fill="#51607a" fontSize="11">0R</text>
      {lines.map((c, i) => <g key={i}><path d={path(c)} fill="none" stroke={COL[i]} strokeWidth={pickd !== null && i === sk ? 3 : 1.8} /><circle cx={x(c.length - 1)} cy={y(c.at(-1))} r="3.5" fill={COL[i]} />
        <text x={W - PAD + 4} y={y(c.at(-1)) + 4} fill={COL[i]} fontSize="13" fontWeight="700">{L[i]}</text></g>)}
      {yl && <g><path d={path(yl)} fill="none" stroke="#0f1b35" strokeWidth="2" strokeDasharray="6 4" /><circle cx={x(yl.length - 1)} cy={y(yl.at(-1))} r="3.5" fill="#0f1b35" /><text x={x(yl.length - 1) + 4} y={y(yl.at(-1)) - 4} fill="#0f1b35" fontSize="12">You</text></g>}
    </svg>
    {pickd === null ? <div className="row" role="group" aria-label="Pick the skilled trader">{[...L].map((c, i) => <button key={c} className="ghost" onClick={() => setPick(i)}>{c}</button>)}</div>
      : <div aria-live="polite">
        <p><b className={pickd === sk ? "good" : "bad"}>{pickd === sk ? `Right — ${L[sk]} was skilled.` : `You picked ${L[pickd]}; the skilled trader was ${L[sk]}.`}</b> Switch between 50 and 400 trades: the gap only opens slowly.</p>
        {traders.map((t, i) => <EdgeGate key={i} e={edgeStats(t.rs.slice(0, n))} label={`${L[i]}${t.skilled ? " (skilled)" : ""}: `} />)}
        <button className="ghost" onClick={() => { setPick(null); setRound(r => r + 1); }}>New traders</button>
      </div>}
    {you ? <p>Dashed line: your own chart-trainer trades (first {you.length} of {mine.length}). {mine.length < 100 ? <span className="pill">too short to judge</span> : <EdgeGate e={edgeStats(mine)} label="You, all trades: " />}</p>
      : <p className="muted">Your own trainer curve joins at 30 trades (you have {mine.length}). <Link to="/chart">Chart trainer →</Link></p>}
    <p>This is why the edge gate waits for 100 trades — and even at 400, a real +0.15R edge is only just provable. <Link to="/chart">Build your sample →</Link></p>
  </>;
}

// Verdict on a series of R results: expectancy ± 2 standard errors, the same test as the lessons and milestones.
export function EdgeGate({ e, label = "" }) {
  if (!e) return null;
  const c = verdict(e), msg = e.proven ? "Edge proven on this sample — the whole error band is above zero."
    : c === "bad" ? "Losing so far — the whole error band is below zero. Rework or drop the setup."
    : e.n < 100 ? `Too early to judge: ${100 - e.n} more trades to reach 100.`
    : "Not proven yet: the error band still includes zero.";
  return <p className="edgegate">{label}Expectancy <b>{fmt(e.mean)}R ± {e.n > 1 ? fmt(2 * e.se) : "?"}R</b> <span className="muted">(2 standard errors, {e.n} trades{e.n > 1 && <>; worst drawdown {fmt(e.maxDD, 1)}R, typical trade ±{fmt(e.sd, 1)}R</>})</span> — <span className={c}>{msg}</span> <Link to="/lesson/stats">Why this test?</Link></p>;
}

export function Drills() {
  const [d, setD] = useStore("drill", { n: 0, ok: 0 });
  const [focus, setFocus] = useState(() => { const t = new URLSearchParams(location.search).get("topic"); return GENS[t] ? t : "mix"; });
  // shortcut: retries live only while the page is open; store them if learners want them across visits
  const redo = useRef([]), asked = useRef(0);
  const gen = (f = focus) => {
    asked.current++;
    const i = redo.current.findIndex(r => r.due <= asked.current && (f === "mix" || r.p.key === f));
    if (i >= 0) return { ...redo.current.splice(i, 1)[0].p, again: true };
    const k = f === "mix" ? pick(Object.keys(GENS)) : f; return { ...GENS[k](), key: k };
  };
  const [p, setP] = useState(() => gen());
  const [val, setVal] = useState("");
  const [res, setRes] = useState(null);
  const input = useRef();
  const asked0 = useRef(true);
  useEffect(() => { if (!TOUCH || !asked0.current) input.current?.focus(); asked0.current = false; }, [p]); // on a phone, don't pop the keyboard over the page on arrival
  const check = e => {
    e.preventDefault();
    if (res !== null) return nextQ(); // Enter or the button after an answer, right or wrong
    const v = num(val);
    if (isNaN(v)) return;
    const ok = Math.abs(v - p.ans) <= Math.max(Math.abs(p.ans) * (p.tol ?? 0.02), 0.01);
    setD(addDrill(p.key, ok)); setRes(ok);
    if (!ok) redo.current.push({ p: { ...p, again: false }, due: asked.current + 3 }); // the same question comes back 3 questions later
  };
  const nextQ = (f = focus) => { setP(gen(f)); setVal(""); setRes(null); };
  const choose = f => { setFocus(f); nextQ(f); };
  const weakest = Object.keys(GENS).map(k => [k, ...(d.k?.[k] || [0, 0])]).sort((a, b) => (a[1] ? a[2] / a[1] : -1) - (b[1] ? b[2] / b[1] : -1))[0][0];
  return <>
    <PageHero kicker="Practice" title="Risk drills" img="/brand/page-drills.svg">
      <p className="muted">Endless generated questions. Answers within 2% count.</p>
      <p><span className="pill">Score {d.ok} / {d.n}{d.n ? ` · ${fmt(d.ok / d.n * 100, 0)}%` : ""}</span></p>
    </PageHero>
    <p className="row">
      <label htmlFor="focus" style={{ margin: 0 }}>Topic</label>
      <select id="focus" value={focus} onChange={e => choose(e.target.value)} style={{ maxWidth: 260 }}>
        <option value="mix">Mixed (all topics)</option>
        {Object.keys(GENS).map(k => { const [n, ok] = d.k?.[k] || [0, 0]; return <option key={k} value={k}>{DRILL_NAMES[k] || k}{n ? ` — ${fmt(ok / n * 100, 0)}% of ${n}` : ""}</option>; })}
      </select>
      <button className="ghost" onClick={() => choose(weakest)}>Drill my weakest</button>
    </p>
    <div className="card"><p className="muted" style={{ margin: 0, fontSize: ".85rem" }}>{DRILL_NAMES[p.key]}{p.again && <span className="pill">again — you missed this one</span>}</p><p><b>{p.q}</b></p>
      <form className="row" onSubmit={check}>
        <input ref={input} value={val} onChange={e => setVal(e.target.value)} readOnly={res !== null} inputMode="decimal" enterKeyHint={res === null ? "go" : "next"} autoComplete="off" style={{ maxWidth: 220 }} aria-label="Answer" />
        <span className="muted">{p.unit}</span>
        {res === null ? <button>Check</button> : <button>Next question</button>}
      </form>
      <div aria-live="polite">{res !== null && <p><span className={res ? "good" : "bad"}>{res ? "Correct" : "Answer: " + fmt(p.ans, 4)}</span> — {p.how}</p>}</div>
    </div>
  </>;
}

export function Calc() {
  const [v, setV] = useStore("calc", { acc: 1000, risk: 1, entry: 100, stop: 97, target: 106, lev: 5 });
  const fields = [["acc", "Account $"], ["risk", "Risk %"], ["entry", "Entry"], ["stop", "Stop"], ["target", "Target (optional)"], ["lev", "Leverage ×"]];
  const n = Object.fromEntries(Object.entries(v).map(([k, x]) => [k, num(x)]));
  const { acc, risk, entry, stop, target, lev } = n;
  let out;
  if (![acc, risk, entry, stop, lev].every(x => x > 0) || entry === stop) out = <p>Fill in account, risk, entry, stop and leverage.</p>;
  else {
    const long = stop < entry, { riskUsd, size, value } = sizeTrade(acc, risk, entry, stop), margin = value / lev;
    const liq = liqPrice(entry, lev, long), first = liqFirst(liq, stop, long);
    const fees = value * 0.001, rr = target > 0 ? (long ? target - entry : entry - target) / Math.abs(entry - stop) : null;
    out = <>
      <p><span className="pill">{long ? "LONG" : "SHORT"}</span></p>
      <p>Risk: <b>${fmt(riskUsd)}</b> · Size: <b>{fmt(size, 6)}</b> coins · Position value: <b>${fmt(value)}</b></p>
      <p>Margin at {lev}×: <b>${fmt(margin)}</b> {margin > acc && <span className="caution">— more than your account; raise leverage or skip</span>}</p>
      <p>Liquidation ≈ <b>{liq === null ? "at or beyond entry (instant liquidation)" : "$" + fmt(liq, 4)}</b> {first ? <span className="caution">— hit BEFORE your stop. Lower the leverage.</span> : <span className="good">— beyond your stop ✓</span>}</p>
      <p>Round-trip taker fees (0.05% per side, futures; spot is often 0.1% per side) ≈ ${fmt(fees)} ({fmt(fees / riskUsd * 100, 1)}% of your risk)</p>
      {rr !== null && <p>Reward : risk = <b className={rr >= 2 ? "good" : "bad"}>{fmt(rr)} : 1</b> {rr < 2 && "— below 2R, check your setup"}</p>}
    </>;
  }
  return <>
    <PageHero kicker="Tool" title="Position calculator" img="/brand/page-calc.svg">
      <p className="muted">Stop first, size second. Liquidation uses isolated margin with 0.5% maintenance margin (approximate).</p>
    </PageHero>
    <div className="card form">{fields.map(([k, t]) =>
      <div key={k}><label htmlFor={"c_" + k}>{t}</label><input id={"c_" + k} inputMode="decimal" enterKeyHint="next" value={v[k] ?? ""} onChange={e => setV({ ...v, [k]: e.target.value, ...(k === "acc" && { accSet: true }) })} /></div>)}</div>
    <div className="card">{out}
      {acc > 0 && risk > 0 && risk <= 100 && <p className="muted">Used by the <Link to="/chart">chart trainer</Link> (${fmt(acc * risk / 100)} risk per trade) and as your <Link to="/journal">journal</Link>'s default account.</p>}</div>
    <Simulator />
  </>;
}
