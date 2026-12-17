import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useStore, read, fmt, today, num, edgeStats, verdict, modeOf, tradeR, journalRows, deletedRows, TOUCH, SMOOTH } from "./util.js";
import { honesty, exitKept, stamp } from "./gates.js";
export { modeOf, tradeR };
import { PageHero, EdgeGate } from "./pages.jsx";

// Trade journal: real or paper trades, synced with the rest of the progress (store "journal").
const CHECKS = ["Higher-timeframe bias clear", "One of my setups", "Entry and order type planned", "Stop where the idea is wrong (≥ ~1 ATR)",
  "Target ≥ 2R before the next level", "Size from the formula, liquidation far away", "No news / funding / event risk", "Calm — no revenge, under daily limit"];
const blank = (account = "") => ({ account, date: today(), coin: "", side: "long", setup: "", tf: "4h", mode: "paper", entry: "", stop: "", target: "", size: "", exit: "", fees: "", emotion: 3, followed: true, notes: "", checks: [] });

// The calculator's account, only if the learner set it: its built-in $1,000 is saved on any edit and isn't a real account.
const calcAccount = () => { const c = read("calc", null); return c && num(c.acc) > 0 && (c.accSet || num(c.acc) !== 1000) ? String(num(c.acc)) : ""; };
const MODES = { practice: "Practice (trainer)", paper: "Paper (live, no money)", real: "Real money" };
const pnl = t => { const dir = t.side === "short" ? -1 : 1; return t.exit === "" || !t.size ? null : (num(t.exit) - num(t.entry)) * dir * num(t.size) - (num(t.fees) || 0); };

function stats(list) {
  const rs = list.map(tradeR).filter(r => r !== null);
  if (!rs.length) return null;
  const wins = rs.filter(r => r > 0), sum = a => a.reduce((x, y) => x + y, 0), gl = -sum(rs.filter(r => r < 0));
  return { rs, n: rs.length, win: wins.length / rs.length, exp: sum(rs) / rs.length, total: sum(rs), pf: gl > 0 ? sum(wins) / gl : sum(wins) > 0 ? Infinity : 0 };
}

function exportCSV(list) {
  const cols = ["date", "mode", "coin", "side", "setup", "tf", "entry", "stop", "target", "size", "exit", "fees", "emotion", "followed", "notes"];
  const q = v => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const rows = [[...cols, "R", "pnl", "checklist"].join(","), ...list.map(t => [...cols.map(c => q(c === "mode" ? modeOf(t) : t[c])), q(tradeR(t)?.toFixed(2)), q(pnl(t)?.toFixed(2)), q(`${t.checks?.length || 0}/8`)].join(","))];
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([rows.join("\n")], { type: "text/csv" }));
  a.download = `tradeticum-journal-${today()}.csv`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 60000); // revoking at once breaks the download on iOS Safari
}

function Stats({ list }) {
  list = [...list].sort((a, b) => (a.date + a.id).localeCompare(b.date + b.id)); // oldest first, so drawdown runs forward in time
  const live = list.filter(t => modeOf(t) !== "practice"), all = stats(live); // trainer copies are judged by their own gate, not mixed into these numbers
  if (!stats(list)) return <p className="muted">Close a trade (fill in the exit) to see your stats.</p>;
  const plan = t => { const e = num(t.entry), s = num(t.stop), x = num(t.target); return t.target ? Math.abs(x - e) / Math.abs(e - s) : null; };
  const kept = exitKept(live.map(t => ({ r: tradeR(t), planned: plan(t) })));
  const by = (f, l = live) => Object.entries(l.reduce((m, t) => ((m[f(t)] ||= []).push(t), m), {})).map(([k, v]) => [k, stats(v)]).filter(([, s]) => s);
  // ± is 2 standard errors: green or red only once the whole band is above or below zero, so 4 lucky trades don't look like an edge
  const Row = ([k, s]) => { const e = edgeStats(s.rs), band = e.se === Infinity ? null : 2 * e.se;
    return <tr key={k}><td>{k}</td><td data-l="Trades">{s.n}</td><td data-l="Win">{fmt(s.win * 100, 0)}%</td>
      <td data-l="Expectancy" className={verdict(e)}>{fmt(s.exp, 2)}R{band !== null ? ` ± ${fmt(band, 2)}` : " (1 trade)"}</td><td data-l="Total">{fmt(s.total, 1)}R</td></tr>; };
  return <>
    {!all ? <p className="muted">No closed paper or real trades yet. Practice copies from the chart trainer are judged by their own line below.</p> : <div className="stats">
      <div><b>{all.n}</b><span>closed paper + real trades</span></div>
      <div><b>{fmt(all.win * 100, 0)}%</b><span>win rate</span></div>
      <div><b className={all.exp > 0 ? "good" : "bad"}>{fmt(all.exp, 2)}R</b><span>expectancy</span></div>
      <div><b>{fmt(all.total, 1)}R</b><span>total</span></div>
      <div><b>{all.pf === Infinity ? "∞" : fmt(all.pf, 2)}</b><span>profit factor</span></div>
    </div>}
    {kept && <p>Exit vs plan: your winners kept <b className={kept.kept >= 0.8 ? "good" : "bad"}>{fmt(kept.kept * 100, 0)}%</b> of their planned reward on average <span className="muted">({kept.n} winning paper/real trades with a target)</span>{kept.kept < 0.8 && " — cutting winners short? That needs a higher win rate to stay profitable."}</p>}
    {Object.keys(MODES).map(m => { const rs = list.filter(t => modeOf(t) === m).map(tradeR).filter(r => r !== null); return rs.length > 0 && <EdgeGate key={m} e={edgeStats(rs)} label={MODES[m] + ": "} />; })}
    <p className="muted">Judge each mode separately: real money should only grow once paper results match practice. <Link to="/lesson/path">The go-live gates →</Link></p>
    <table className="jtable jstats"><thead><tr><th>Group</th><th>Trades</th><th>Win</th><th>Expectancy</th><th>Total</th></tr></thead>
      <tbody>{by(t => "Setup: " + (t.setup || "none")).map(Row)}{by(t => MODES[modeOf(t)], list).map(Row)}{by(t => t.followed ? "Plan followed" : "Plan broken").map(Row)}</tbody></table>
    <p className="muted">± is the likely range of the true expectancy (2 standard errors). With few trades it is wide: a group is only green or red once the whole range is above or below zero.</p>
  </>;
}

// Weekly review: this week's numbers plus the questions worth answering in writing.
const monday = () => { const d = new Date(); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
function Weekly({ list }) {
  const wk = monday(), week = list.filter(t => t.date >= wk && modeOf(t) !== "practice"); // the review is about live decisions
  const [reviews, setReviews] = useStore("reviews", {});
  const s = stats(week), broke = week.filter(t => !t.followed), rs = week.map(t => [t, tradeR(t)]).filter(x => x[1] !== null).sort((a, b) => a[1] - b[1]);
  return <section className="card">
    <h2 style={{ marginTop: 0 }}>Weekly review <small className="muted">week of {wk}</small></h2>
    <p>{week.length} paper/real trades this week{s && <> · total <b className={s.total >= 0 ? "good" : "bad"}>{fmt(s.total, 1)}R</b> · win rate {fmt(s.win * 100, 0)}%</>}
      {broke.length > 0 && <> · <span className="bad">{broke.length} rule {broke.length === 1 ? "break" : "breaks"}</span></>}
      {rs.length > 1 && <> · best {rs.at(-1)[0].coin} {fmt(rs.at(-1)[1], 1)}R, worst {rs[0][0].coin} {fmt(rs[0][1], 1)}R</>}</p>
    <ol className="muted" style={{ fontSize: ".92rem" }}>
      <li>Which setup made or lost the most R? Keep it, fix it, or drop it?</li>
      <li>Every rule break: what triggered it, and what will stop it next time?</li>
      <li>Was your size always from the formula?</li>
      <li>One thing to improve next week. Only one.</li>
    </ol>
    <textarea rows="4" value={reviews[wk] || ""} onChange={e => setReviews({ ...reviews, [wk]: e.target.value })} aria-label="This week's review" placeholder="Your answers…" />
    {Object.keys(reviews).filter(k => k !== wk && reviews[k].trim()).length > 0 && <details style={{ marginTop: ".6rem" }}><summary className="muted">Past reviews</summary>
      {Object.keys(reviews).filter(k => k !== wk && reviews[k].trim()).sort().reverse().map(k => <div key={k} style={{ margin: ".6rem 0" }}><b>Week of {k}</b><p style={{ whiteSpace: "pre-wrap", margin: ".2rem 0" }}>{reviews[k]}</p></div>)}
    </details>}
  </section>;
}

// A half-filled trade is kept on this device (not synced) until it's saved or discarded, so switching tabs or the app closing doesn't lose it.
const DRAFT = "tt_journaldraft";
const loadDraft = () => { try { return JSON.parse(localStorage.getItem(DRAFT)); } catch { return null; } };

function Form({ start, onSave, onCancel, onDelete, fromCalc }) {
  const [t, setT] = useState(() => { const d = loadDraft(); return d && (d.id || null) === (start.id || null) ? d : start; }), ref = useRef(null);
  const changed = JSON.stringify(t) !== JSON.stringify(start);
  useEffect(() => { if (changed) localStorage.setItem(DRAFT, JSON.stringify(t)); }, [t]);
  useEffect(() => { ref.current.scrollIntoView({ behavior: SMOOTH, block: "start" }); }, []); // Edit is tapped far down the table
  const set = k => e => setT({ ...t, [k]: e.target.type === "checkbox" ? e.target.checked : e.target.value });
  const locked = t.stop0 != null && t.logged && t.logged !== today(); // after the logging day the initial stop is fixed
  const dir = t.side === "short" ? -1 : 1, risk = (num(t.entry) - num(locked ? t.stop0 : t.stop)) * dir, size = num(t.size);
  const plannedR = risk > 0 && t.target ? (num(t.target) - num(t.entry)) * dir / risk : null;
  const NUMS = ["entry", "stop", "target", "size", "exit", "fees", "account"];
  const junk = NUMS.filter(k => String(t[k]).trim() !== "" && !(num(t[k]) >= 0)); // not a number (or negative)
  const bad = t.entry && t.stop && !junk.length && !(risk > 0);
  // store numbers in plain "1.5" form so comma decimals ("1,5") work everywhere else
  const clean = () => ({ ...t, ...Object.fromEntries(NUMS.map(k => [k, String(t[k]).trim() === "" ? "" : String(num(t[k]))])) });
  const real = modeOf(t) === "real";
  const F = (k, label, props = {}) => <label>{label}<input value={t[k]} onChange={set(k)} enterKeyHint="next" {...props} /></label>;
  const account = F("account", fromCalc && t.account === fromCalc ? "Account size $ (from your calculator)" : "Account size $", { inputMode: "decimal", placeholder: "for risk %" }); // real trades need it for the risk-% gate
  const nextField = e => { // phone keyboards' Enter would submit the half-filled form: move on instead
    if (!TOUCH || e.key !== "Enter" || e.target.tagName !== "INPUT") return;
    const f = [...e.currentTarget.querySelectorAll("input:not([type=checkbox]):not([type=range]), select, textarea")].filter(x => !x.closest("details:not([open])")), n = f[f.indexOf(e.target) + 1];
    if (n) { e.preventDefault(); n.focus(); }
  };
  return <form ref={ref} className="card jform" onKeyDown={nextField} onSubmit={e => { e.preventDefault(); if (!bad && !junk.length) onSave(clean()); }}>
    <div className="jgrid">{/* what you know when you enter; the rest can wait (exit comes from Open trades → Close) */}
      {F("date", "Date", { type: "date", required: true })}
      {F("coin", "Coin", { placeholder: "BTC", required: true, autoCapitalize: "characters", autoCorrect: "off" })}
      <label>Side<select value={t.side} onChange={set("side")}><option value="long">Long</option><option value="short">Short</option></select></label>
      <label>Mode<select value={modeOf(t)} onChange={e => setT({ ...t, mode: e.target.value, ...(e.target.value === "real" && fromCalc && t.account === fromCalc && { account: "" }) })}>{Object.entries(MODES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
      {F("entry", "Entry", { inputMode: "decimal", required: true })}
      {F("stop", locked ? `Current stop (R uses the initial ${t.stop0})` : "Stop", { inputMode: "decimal", required: true })}
      {F("size", "Size (units)", { inputMode: "decimal" })}
      {real && account}
    </div>
    <details className="jmore" open={!TOUCH || !!start.id}><summary>More details: target, exit, fees, setup, timeframe{real ? "" : ", account size"}, emotion</summary>
      <div className="jgrid">
        {F("target", "Target", { inputMode: "decimal" })}
        {F("exit", "Exit (empty = open)", { inputMode: "decimal" })}
        {F("fees", "Fees $", { inputMode: "decimal" })}
        {F("setup", "Setup", { placeholder: "e.g. pullback to EMA" })}
        <label>Timeframe<select value={t.tf} onChange={set("tf")}>{["5m", "15m", "1h", "4h", "1d", "1w"].map(x => <option key={x}>{x}</option>)}</select></label>
        {!real && account}
        <label>Emotion at entry: {t.emotion}/5<input type="range" min="1" max="5" value={t.emotion} onChange={set("emotion")} /></label>
      </div>
    </details>
    <details className="jchecks" open={!TOUCH}><summary>Pre-trade checklist ({t.checks.length}/8)</summary>
      {CHECKS.map((c, i) => <label key={i}><input type="checkbox" checked={t.checks.includes(i)}
        onChange={() => setT({ ...t, checks: t.checks.includes(i) ? t.checks.filter(x => x !== i) : [...t.checks, i] })} /> {c}</label>)}
    </details>
    <label className="jnotes">Why I took it / what happened<textarea rows="3" value={t.notes} onChange={set("notes")} /></label>
    <div className="row">
      <label><input type="checkbox" checked={t.followed} onChange={set("followed")} /> I followed my plan</label>
    </div>
    <div className="jsave">{/* stays in view: the risk % and any error show while you type */}
      {junk.length > 0 && <p className="bad">Not a valid number: {junk.join(", ")}.</p>}
      {bad && <p className="bad">The stop must be below entry for a long and above entry for a short.</p>}
      {risk > 0 && <p className="muted">Risk {size > 0 ? `$${fmt(risk * size, 2)}` : `${fmt(risk, 4)} per unit`}{size > 0 && num(t.account) > 0 && <> = <b className={risk * size / num(t.account) * 100 > 1.05 ? "bad" : ""}>{fmt(risk * size / num(t.account) * 100, 2)}% of the account{risk * size / num(t.account) * 100 > 1.05 && " — above the 1% limit"}</b></>}{modeOf(t) === "real" && !(size > 0 && num(t.account) > 0) && <> · <span className="bad">add size and account size: real trades only count toward the gates when their risk % can be checked</span></>}{plannedR !== null && <> · planned reward <b className={plannedR >= 2 ? "good" : "bad"}>{fmt(plannedR, 2)}R{plannedR < 2 && " — under the 2R minimum"}</b></>}</p>}
      <div className="row"><span style={{ flex: 1 }} />{onDelete && <button type="button" className="ghost red" onClick={onDelete}>Delete trade</button>}<button type="button" className="ghost" onClick={() => { if (changed && !confirm("Discard the changes to this trade?")) return; localStorage.removeItem(DRAFT); onCancel(); }}>Cancel</button><button>Save trade</button></div>
    </div>
  </form>;
}

export default function Journal() {
  const [list, setList] = useStore("journal", []);
  const [edit, setEdit] = useState(() => { const d = loadDraft(); return d && (!d.id || list.some(x => x.id === d.id)) ? d : null; }); // trade being edited, or a blank one; reopens an unsaved draft
  const [note, setNote] = useState(""); // what the last save or close did
  const [fromCalc, setFromCalc] = useState(""); // the new trade's account came from the calculator
  const [show, setShow] = useState("all"), [all, setAll] = useState(false); // trade list: mode filter, and past the latest 20
  const [deleted, setDeleted] = useStore("deleted", []);
  const save = (t, closing) => { const old = list.find(x => x.id === t.id), s = stamp(old, t, today()), r = tradeR(s);
    setList(old ? list.map(x => (x.id === t.id ? s : x)) : [{ ...s, id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6) }, ...list]); setEdit(null);
    localStorage.removeItem(DRAFT);
    setNote(`${closing ? "Closed" : old ? "Updated" : "Saved"} ${s.coin} ${s.side}${r !== null ? `: ${r >= 0 ? "+" : ""}${fmt(r, 2)}R` : s.exit === "" ? " (open)" : ""}.`); };
  const del = t => {
    const kept = modeOf(t) !== "practice" && tradeR(t) !== null; // closed paper/real trades leave a record, so deleting a loser can't quietly improve the numbers
    if (!confirm(`Delete the ${t.coin} trade from ${t.date}?${kept ? " Closed paper and real trades are remembered: a deleted loser shows up in your honesty checks." : " This cannot be undone."}`)) return;
    if (kept) setDeleted(cur => [...cur, { ...t, deletedOn: today() }]);
    setList(list.filter(x => x.id !== t.id)); setEdit(null); localStorage.removeItem(DRAFT);
  };
  const [exits, setExits] = useState({}); // quick close: exit price typed per open trade
  const close = t => { const x = String(exits[t.id] ?? "").trim(); if (num(x) > 0) { save({ ...t, exit: String(num(x)) }, true); setExits(e => ({ ...e, [t.id]: "" })); } };
  const open = list.filter(t => t.exit === "" || t.exit == null);
  // these rewrite the tamper-evident record, so each one says what it will do and waits for a yes
  const ASK = { practice: n => `Mark ${n} trade${n === 1 ? "" : "s"} as practice? ${n === 1 ? "It stops" : "They stop"} counting toward the paper and real gates.`,
    restore: (n, id) => id === "deleted" ? `Put ${n} deleted trade${n === 1 ? "" : "s"} back in the journal?` : `Put back the exit${n === 1 ? "" : "s"} you first recorded on ${n} trade${n === 1 ? "" : "s"}?`,
    accept: n => `Keep the edited exit${n === 1 ? "" : "s"} on ${n} trade${n === 1 ? "" : "s"} as correct? ${n === 1 ? "It becomes" : "They become"} the recorded exit and this check stops flagging ${n === 1 ? "it" : "them"}.`,
    dup: n => `Mark ${n === 1 ? "this deletion" : "these deletions"} as duplicate${n === 1 ? "" : "s"}? ${n === 1 ? "It stops" : "They stop"} counting as deleted losing trades.` };
  const fix = (w, how) => {
    if (!confirm(ASK[how](w.ids.length, w.id))) return;
    if (w.id === "relabelled") setList(list.map(t => (w.ids.includes(t.id) ? { ...t, mode: "practice" } : t)));
    if (w.id === "exit-edited") setList(list.map(t => (!w.ids.includes(t.id) ? t : how === "restore" ? { ...t, exit: t.exit0 } : { ...t, exit0: t.exit, closed: today() })));
    if (w.id === "deleted" && how === "restore") { setList([...deleted.filter(d => w.ids.includes(d.id)).map(({ deletedOn, ...t }) => t), ...list]); setDeleted(cur => cur.filter(d => !w.ids.includes(d.id))); }
    if (w.id === "deleted" && how === "dup") setDeleted(cur => cur.map(d => (w.ids.includes(d.id) ? { ...d, dup: true } : d)));
  };
  const FIXES = { relabelled: [["practice", n => `Mark ${n === 1 ? "it" : "them"} as practice`]],
    "exit-edited": [["restore", () => "Restore the original exits"], ["accept", () => "The new exits are correct"]],
    deleted: [["restore", n => `Restore ${n === 1 ? "it" : "them"}`], ["dup", n => `${n === 1 ? "It was a duplicate" : "They were duplicates"}`]] };
  const sorted = [...list].sort((a, b) => (b.date + b.id).localeCompare(a.date + a.id));
  const counts = Object.fromEntries(Object.keys(MODES).map(m => [m, sorted.filter(t => modeOf(t) === m).length]));
  const picked = show === "all" ? sorted : sorted.filter(t => modeOf(t) === show), visible = all ? picked : picked.slice(0, 20);
  const warn = honesty(journalRows(list), today(), deletedRows(deleted));
  return <>
    <PageHero kicker="Your record" title="Trade journal" img="/brand/unit-5.svg" compact>
      Log every trade — paper or real — with the plan written before entry. Your expectancy by setup tells you what to keep. <Link to="/lesson/journal">How to journal →</Link>
    </PageHero>
    {warn.length > 0 && <section className="card honesty"><h2>Honesty checks</h2>
      {warn.map(w => <div key={w.id}><p style={{ marginBottom: ".3rem" }}>⚠ {w.msg}</p><p className="row" style={{ marginTop: 0 }}>{(FIXES[w.id] || []).map(([how, label]) => <button key={how} className="ghost" onClick={() => fix(w, how)}>{label(w.ids.length)}</button>)}</p></div>)}
      <p className="muted">The paper and real gates on the home page stay closed until these are fixed.</p></section>}
    <div className="jlayout"><div className="jmain">
    {!edit && !list.length && <section className="card jempty"><h2>No trades yet</h2><p className="muted">Write the plan before you enter: coin, side, entry, stop and size. Paper trades count toward the paper gate; real ones only after it.</p></section>}
    {edit && <Form key={edit.id || "new"} start={edit} fromCalc={edit.id ? "" : fromCalc} onSave={save} onCancel={() => setEdit(null)} onDelete={edit.id ? () => del(edit) : null} />}
    <section className="card jstatcard"><h2>Stats</h2><Stats list={list} /></section>
    </div><aside className="jside">
    {!edit && <p className="row jactions"><button onClick={() => { const a = sorted.find(x => x.account)?.account, c = a ? "" : calcAccount(); setNote(""); setFromCalc(c); setEdit(blank(a || c)); }}>+ Log a trade</button>
        {list.length > 0 && <button className="ghost" onClick={() => exportCSV(sorted)}>Export CSV</button>}</p>}
    {note && !edit && <p className="good jnote" role="status">✓ {note}</p>}
    {open.length > 0 && !edit && <section className="card jopen"><h2>Open trades</h2>
      {open.map(t => <form key={t.id} className="row quickclose" onSubmit={e => { e.preventDefault(); close(t); }}>
        <span><b>{t.coin}</b> {t.side} @ {t.entry} · stop {t.stop}{t.target && <> · target {t.target}</>}</span>
        <input inputMode="decimal" enterKeyHint="done" placeholder="Exit price" aria-label={`Exit price for ${t.coin}`} value={exits[t.id] ?? ""} onChange={e => setExits(x => ({ ...x, [t.id]: e.target.value }))} />
        <button disabled={!(num(exits[t.id]) > 0)}>Close</button></form>)}
      <p className="muted">Fees, notes and plan details can be added later with Edit.</p></section>}
    <Weekly list={list} />
    </aside></div>
    {sorted.length > 0 && <div className="card jlist" style={{ overflowX: "auto" }}><h2 style={{ marginTop: 0 }}>Trades ({picked.length})</h2>
      {Object.values(counts).filter(Boolean).length > 1 && <p className="row chips">{[["all", "All", sorted.length], ...Object.keys(MODES).filter(m => counts[m]).map(m => [m, m[0].toUpperCase() + m.slice(1), counts[m]])].map(([m, label, n]) =>
        <button key={m} className={show === m ? "" : "ghost"} aria-pressed={show === m} onClick={() => { setShow(m); setAll(false); }}>{label} ({n})</button>)}</p>}
      <table className="jtable jtrades">
      <thead><tr><th>Date</th><th>Coin</th><th>Side</th><th>Setup</th><th>Entry</th><th>Stop</th><th>Exit</th><th>R</th><th>Plan</th><th /></tr></thead>
      <tbody>{visible.map(t => { const r = tradeR(t); return <tr key={t.id} onClick={() => TOUCH && setEdit(t)}>
        <td>{t.date}</td><td>{t.coin} {modeOf(t) === "real" && <span className="pill">real</span>}</td><td>{t.side}</td><td>{t.setup}</td><td>{t.entry}</td><td>{t.stop}</td>
        <td>{t.exit === "" ? <span className="pill">open</span> : t.exit}</td>
        <td className={r === null ? "" : r > 0 ? "good" : "bad"}>{r === null ? "—" : fmt(r, 2) + "R"}</td>
        <td>{t.followed ? "✓" : "✗"} {t.checks?.length || 0}/8</td>
        <td><button className="ghost" onClick={() => setEdit(t)}>Edit</button></td>
      </tr>; })}</tbody></table>
      {picked.length > visible.length && <p><button className="ghost" onClick={() => setAll(true)}>Show all {picked.length} trades</button></p>}</div>}
  </>;
}
