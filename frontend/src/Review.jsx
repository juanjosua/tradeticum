import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { LESSONS } from "./lessons.js";
import { PageHero, addDrill } from "./pages.jsx";
import { SCENARIOS } from "./scenarios.js";
import { TERMS } from "./glossary-terms.js";
import { useStore, read, save, answer, PASS, fmt, today, shuffle, GENS, SMOOTH } from "./util.js";
import { buildExam, MIX } from "./exam.js";

// Spaced review of quiz questions from lessons you've started, and a final exam across the whole curriculum.
const deal = (lessons, n) => shuffle(lessons.flatMap(l => l.quiz.map((q, qi) => ({ ...q, lesson: l, key: `${l.id}:${qi}` })))).slice(0, n)
  .map(q => ({ ...q, order: shuffle(q.o.map((_, i) => i)) }));

function Question({ q, i, pick, onPick, reveal }) {
  return <div className="card" id={`q${i}`}>
    <p className="muted" style={{ margin: 0, fontSize: ".85rem" }}>{q.kind && <span className="pill">{q.kind}</span>} {q.lesson.unit} · {q.lesson.title}</p>
    <p><b>{i + 1}. {q.q}</b></p>
    {q.order.map(oi => <button key={oi} className={"opt" + (pick === undefined ? "" : !reveal ? (oi === pick ? " chosen" : "") : oi === q.a ? " right" : oi === pick ? " wrong" : "")}
      onClick={() => onPick(oi)} disabled={reveal && pick !== undefined}>{q.o[oi]}</button>)}
    {reveal && pick !== undefined && <p className="muted">{pick === q.a ? "Correct. " : "Not quite. "}{q.why} <Link to={`/lesson/${q.lesson.id}`}>Lesson →</Link></p>}
  </div>;
}

// a missed quiz question ("lesson:3") or scenario ("lesson:s7") as a question again; flashcard misses ("lesson:c:Term") come back in Flashcards instead
const retake = k => {
  const [id, n] = k.split(":"), l = LESSONS.find(x => x.id === id), q = /^\d+$/.test(n) ? l?.quiz[+n] : /^s\d+$/.test(n) ? SCENARIOS[+n.slice(1)] : null;
  return q && l && { ...q, lesson: l, key: k, kind: n[0] === "s" ? "decision" : undefined, order: shuffle(q.o.map((_, i) => i)) };
};

function Mixed() {
  const [quiz] = useStore("quiz", {});
  const started = LESSONS.filter(l => quiz[l.id] !== undefined);
  const [round, setRound] = useState(0);
  // questions you got wrong come back first, until you answer them right
  const qs = useMemo(() => {
    const missed = shuffle(read("missed", [])).map(retake).filter(Boolean).slice(0, 6);
    const rest = deal(started.length ? started : LESSONS.slice(0, 5), 10).filter(q => !missed.some(m => m.key === q.key));
    return [...missed, ...rest].slice(0, 10);
  }, [round]);
  const pickQ = (i, oi) => {
    if (picks[i] !== undefined) return;
    setPicks(p => ({ ...p, [i]: oi }));
    answer(qs[i].key, oi === qs[i].a);
  };
  const [picks, setPicks] = useState({});
  const right = qs.filter((q, i) => picks[i] === q.a).length, done = Object.keys(picks).length === qs.length;
  const missedN = qs.filter(q => read("missed", []).includes(q.key)).length;
  return <>
    {(n => n > 0 && <p><span className="pill">{n} missed question{n === 1 ? "" : "s"}</span> come first until you get each right twice in a row.</p>)(read("missed", []).filter(k => retake(k)).length)}
    <p className="muted">{started.length ? `${qs.length} questions from the ${started.length} lesson${started.length === 1 ? "" : "s"} you've taken${missedN ? ", missed ones first" : ""}.` : "Take a lesson quiz first — until then these come from the first lessons."}</p>
    {qs.map((q, i) => <Question key={round + "-" + i} q={q} i={i} pick={picks[i]} reveal onPick={oi => pickQ(i, oi)} />)}
    {done && <div className="card"><b className={right / qs.length >= PASS ? "good" : "bad"}>{right} / {qs.length}</b> — {right / qs.length >= PASS ? "solid." : "re-read the lessons you missed."}
      {" "}<button onClick={() => { setPicks({}); setRound(r => r + 1); window.scrollTo(0, 0); }}>New set</button></div>}
  </>;
}

function Scenarios() {
  const [round, setRound] = useState(0);
  const qs = useMemo(() => shuffle(SCENARIOS.map((sc, idx) => ({ ...sc, key: `${sc.lesson}:s${idx}` }))).slice(0, 6).map(sc => ({ ...sc, lesson: LESSONS.find(l => l.id === sc.lesson), order: shuffle(sc.o.map((_, i) => i)) })), [round]);
  const [picks, setPicks] = useState({});
  const right = qs.filter((q, i) => picks[i] === q.a).length, done = Object.keys(picks).length === qs.length;
  return <>
    <p className="muted">Real situations where traders lose money — usually not from bad analysis but from bad decisions. 6 of {SCENARIOS.length} at a time.</p>
    {qs.map((q, i) => <Question key={round + "-" + i} q={q} i={i} pick={picks[i]} reveal onPick={oi => { if (picks[i] === undefined) { setPicks(p => ({ ...p, [i]: oi })); answer(q.key, oi === q.a); } }} />)}
    {done && <div className="card"><b className={right === qs.length ? "good" : ""}>{right} / {qs.length}</b> — {right === qs.length ? "disciplined." : "read the explanations; these are the expensive mistakes."}
      {" "}<button onClick={() => { setPicks({}); setRound(r => r + 1); window.scrollTo(0, 0); }}>More scenarios</button></div>}
  </>;
}

// Glossary flashcards, Leitner style: a card you know waits longer each time; a miss sends it back to box 1.
const GAPS = [0, 1, 3, 7, 16, 35]; // days until a card in box n is due again
const NEW_PER_DAY = 10;
const hash = t => [...t].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
const addDays = (d, n) => { const x = new Date(d + "T00:00"); x.setDate(x.getDate() + n); return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, "0")}-${String(x.getDate()).padStart(2, "0")}`; };

function Flashcards() {
  const [cards, setCards] = useStore("cards", {});
  const [shown, setShown] = useState(false);
  const [last, setLast] = useState(null); // the last grade, so a mis-tap in the bar can be undone
  const d = today();
  const newToday = Object.values(cards).filter(c => c.added === d).length; // stored, so the daily cap survives tab switches and reloads
  const due = TERMS.filter(([t]) => cards[t] && cards[t].due <= d);
  // new cards in a fixed scrambled order (not alphabetical), same on every device
  const fresh = TERMS.filter(([t]) => !cards[t]).sort((x, y) => hash(x[0]) - hash(y[0]));
  const queue = due.length ? due : newToday < NEW_PER_DAY ? fresh : [];
  const card = queue[0];
  const learned = Object.values(cards).filter(c => c.box >= 3).length;
  const undo = () => {
    setCards(cur => { const nx = { ...cur }; if (last.prev) nx[last.t] = last.prev; else delete nx[last.t]; return nx; });
    save("mastery", last.mastery); save("missed", last.missed); setLast(null); setShown(true);
  };
  const grade = knew => {
    const [t] = card, box = knew ? Math.min((cards[t]?.box || 0) + 1, GAPS.length - 1) : 1;
    setLast({ t, knew, box, prev: cards[t], mastery: read("mastery", {}), missed: read("missed", []) });
    setCards(cur => ({ ...cur, [t]: { box, due: knew ? addDays(d, GAPS[box]) : d, added: cur[t]?.added || d } }));
    answer(`${card[2]}:c:${t}`, knew); // misses count toward the lesson's weak spot
    setShown(false);
  };
  return <>
    <p className="muted">{TERMS.length} glossary terms. Say the meaning out loud, then flip. Cards you know come back after 1, 3, 7, 16 and 35 days.</p>
    <p><span className="pill">{due.length} due</span> <span className="pill">{fresh.length} new</span> <span className="pill">{learned} learned</span></p>
    {last && <p className="muted" role="status">“{last.t}”: {last.knew ? `knew it — back in ${GAPS[last.box]} day${GAPS[last.box] === 1 ? "" : "s"}` : "didn't know — back later today"}. <button className="ghost" onClick={undo}>Undo</button></p>}
    {card ? <div className="card flash">
      <p className="muted" style={{ margin: 0 }}>{cards[card[0]] ? `Box ${cards[card[0]].box}` : "New card"}</p>
      <h2>{card[0]}</h2>
      {shown ? <>
        <p>{card[1]} <Link to={`/lesson/${card[2]}`}>Lesson →</Link></p>
        <p className="row flashbar"><button className="ghost" onClick={() => grade(false)}>Didn't know</button><button onClick={() => grade(true)}>Knew it</button></p>
      </> : <p className="row flashbar"><button onClick={() => setShown(true)}>Show the meaning</button></p>}
    </div> : <div className="card"><b className="good">Done for today.</b> {fresh.length ? `Come back tomorrow for more new cards.` : "Every card is in rotation — keep reviewing the due ones daily."}</div>}
  </>;
}

// An exam in progress is kept on this device only (not synced): phones close backgrounded web apps, which used to lose every answer.
const loadDraft = () => {
  try {
    const d = JSON.parse(localStorage.getItem("tt_examdraft")), qs = d.qs.map(q => ({ ...q, lesson: LESSONS.find(l => l.id === q.lesson) }));
    return qs.every(q => q.lesson) ? { qs, picks: d.picks, result: d.result || null } : null; // a lesson was renamed since: drop the draft
  } catch { return null; }
};

function Exam() {
  const [exam, setExam] = useStore("exam", null);
  // a handed-in exam stays (with its result) until a new one starts, so "Lesson →" and Back don't lose the explanations
  const [d0] = useState(loadDraft), done0 = d0?.result ? d0 : null;
  const [qs, setQs] = useState(done0?.qs || null);
  const [picks, setPicks] = useState(done0?.picks || {});
  const [result, setResult] = useState(done0?.result || null);
  const [draft, setDraft] = useState(done0 ? null : d0);
  useEffect(() => { if (qs) localStorage.setItem("tt_examdraft", JSON.stringify({ qs: qs.map(q => ({ ...q, lesson: q.lesson.id })), picks, result })); }, [qs, picks, result]);
  const resume = () => { setQs(draft.qs); setPicks(draft.picks); setResult(null); setDraft(null); window.scrollTo(0, 0); };
  const start = () => { setDraft(null); setQs(buildExam({ lessons: LESSONS, scenarios: SCENARIOS, gens: GENS, shuffle })); setPicks({}); setResult(null); window.scrollTo(0, 0); };
  const finish = () => {
    const right = qs.filter((q, i) => picks[i] === q.a).length, score = right / qs.length;
    setResult({ right, score });
    if (!exam || score > exam.best) setExam({ best: score, date: today() });
    qs.forEach((q, i) => q.key && answer(q.key, picks[i] === q.a)); // wrong quiz and decision answers come back in Mixed review
    const calc = qs.map((q, i) => [q, i]).filter(([q]) => q.gen);
    if (calc.length) save("drill", calc.reduce((d, [q, i]) => addDrill(q.gen, picks[i] === q.a ? 1 : 0)(d), read("drill", { n: 0, ok: 0 }))); // and calculation misses count toward that drill topic's weak spot
    window.scrollTo(0, 0);
  };
  if (!qs) return <div className="card">
    <p>{MIX.lesson + MIX.drill + MIX.scenario} questions: {MIX.lesson} from the lesson quizzes, {MIX.drill} freshly generated calculations and {MIX.scenario} "what would you do?" decisions — so remembering quiz answers isn't enough. No hints until you hand it in. Pass mark: {PASS * 100}%.</p>
    {exam && <p>Your best: <b className={exam.best >= PASS ? "good" : "bad"}>{fmt(exam.best * 100, 0)}%</b> <span className="muted">({exam.date})</span>{exam.best >= PASS && " — passed."}</p>}
    {draft ? <p className="row"><button onClick={resume}>Resume your exam ({Object.keys(draft.picks).length} / {draft.qs.length})</button>
      <button className="ghost" onClick={start}>Start a new exam</button></p> : <button onClick={start}>Start the exam</button>}
  </div>;
  const answered = Object.keys(picks).length;
  const missedUnits = result && Object.entries(qs.reduce((m, q, i) => (picks[i] !== q.a && (m[q.lesson.unit] = (m[q.lesson.unit] || 0) + 1), m), {})).sort((a, b) => b[1] - a[1]);
  return <>
    {result && <div className="card">
      <h2 style={{ marginTop: 0 }}><span className={result.score >= PASS ? "good" : "bad"}>{result.right} / {qs.length} ({fmt(result.score * 100, 0)}%)</span> — {result.score >= PASS ? "passed." : "not yet."}</h2>
      {missedUnits.length > 0 && <p>Misses by unit: {missedUnits.map(([u, n]) => `${u} (${n})`).join(", ")}. Every answer is explained below.</p>}
      <button onClick={start}>Take a new exam</button>
    </div>}
    {qs.map((q, i) => <Question key={i} q={q} i={i} pick={picks[i]} reveal={!!result} onPick={oi => !result && setPicks(p => ({ ...p, [i]: oi }))} />)}
    {!result && <div className="card row exambar"><span><b>{answered} / {qs.length}</b> answered</span><span style={{ flex: 1 }} />
      {answered < qs.length && <button className="ghost" onClick={() => document.getElementById(`q${qs.findIndex((_, i) => picks[i] === undefined)}`).scrollIntoView({ behavior: SMOOTH, block: "center" })}>Next unanswered ↓</button>}
      <button onClick={finish} disabled={answered < qs.length}>Hand it in</button></div>}
  </>;
}

export default function Review() {
  // the mode lives in the link (?mode=cards), so Home's flashcards link and coming back to the tab land on the right one
  const [params, setParams] = useSearchParams(), MODES = ["mixed", "scenarios", "cards", "exam"];
  const mode = MODES.includes(params.get("mode")) ? params.get("mode") : "mixed", setMode = m => setParams({ mode: m }, { replace: true });
  return <>
    <PageHero kicker="Remember it" title="Review & final exam" img="/brand/page-learn.svg">
      Reading once isn't learning. Mixed review pulls old questions back so they stick; the exam checks the whole path.
    </PageHero>
    <p className="row reviewmodes">
      <button className={mode === "mixed" ? "" : "ghost"} onClick={() => setMode("mixed")}>Mixed review</button>
      <button className={mode === "scenarios" ? "" : "ghost"} onClick={() => setMode("scenarios")}>What would you do?</button>
      <button className={mode === "cards" ? "" : "ghost"} onClick={() => setMode("cards")}>Flashcards</button>
      <button className={mode === "exam" ? "" : "ghost"} onClick={() => setMode("exam")}>Final exam</button>
    </p>
    {mode === "mixed" ? <Mixed /> : mode === "scenarios" ? <Scenarios /> : mode === "cards" ? <Flashcards /> : <Exam />}
  </>;
}
