// The six stages from the "Your path" lesson, measured from stored progress. Pure (no React, no storage) so tests can import it.
// edgeStats is passed in from util.js. paper / real: closed journal trades as { r, date: "YYYY-MM-DD", followed, riskPct (null = no account size) }.
export const STEPS = [0.25, 0.5, 0.75, 1];
// Stage 6: where you are on the 0.25 → 1% ladder, judged from real trades in date order. Equity is tracked in % of the account
// (each trade adds R × its risk %), so the drawdown is measured from the real-money peak.
export function scaleStatus(real) {
  const rs = real.filter(t => t.riskPct != null).sort((a, b) => a.date.localeCompare(b.date));
  if (!rs.length) return null;
  const stepOf = p => STEPS.find(s => Math.abs(p - s) <= 0.07) ?? null, last = rs.at(-1).riskPct, step = stepOf(last);
  let i = rs.length; while (i > 0 && stepOf(rs[i - 1].riskPct) === step) i--;
  const at = rs.slice(i), exp = at.reduce((s, t) => s + t.r, 0) / at.length;
  let eq = 0, peak = 0; for (const t of rs) { eq += t.r * t.riskPct; peak = Math.max(peak, eq); }
  return { last, step, atStep: at.length, exp, dd: peak - eq, next: step != null ? STEPS[STEPS.indexOf(step) + 1] ?? null : null };
}
const days = (a, b) => (Date.parse(b) - Date.parse(a)) / 864e5;

export function gates({ lessonsPassed, lessonsTotal, examBest, drill, trainerR, paper, real, warnings = 0 }, edgeStats) {
  const clean = [warnings === 0, `No honesty warnings in the journal (${warnings})`, "/journal"];
  const tr = edgeStats(trainerR), pp = edgeStats(paper.map(t => t.r)), rl = edgeStats(real.map(t => t.r));
  const dates = paper.map(t => t.date).sort(), span = dates.length ? days(dates[0], dates.at(-1)) : 0;
  const followed = paper.length ? paper.filter(t => t.followed !== false).length / paper.length : 0;
  const tiny = real.filter(t => t.riskPct != null && t.riskPct <= 0.3), noAcc = real.filter(t => t.riskPct == null).length, over = real.length - tiny.length - noAcc; // 0.3 allows for rounding
  const sc = scaleStatus(real);
  const pct = x => `${Math.round(x * 100)}%`, f = x => (isFinite(x) ? x.toFixed(2) + "R" : "—"); // one trade = infinite error band
  const list = [
    { id: "learn", name: "Learn", checks: [
      [lessonsPassed === lessonsTotal, `Every lesson quiz passed (${lessonsPassed} / ${lessonsTotal})`, "/learn"],
      [examBest >= 0.8, `Final exam 80%+ (best ${examBest == null ? "—" : pct(examBest)})`, "/review?mode=exam"]] },
    { id: "drill", name: "Drill the maths", checks: [
      [drill.ok >= 50, `50 risk drills correct (${Math.min(drill.ok, 50)} / 50)`, "/drills"],
      [drill.n > 0 && drill.ok / drill.n >= 0.9, `90%+ accuracy (${drill.n ? pct(drill.ok / drill.n) : "—"})`, "/drills"]] },
    { id: "trainer", name: "Practise decisions", checks: [
      [trainerR.length >= 100, `100+ chart-trainer trades (${trainerR.length})`, "/chart"],
      [!!tr && tr.low > 0, `Expectancy − 2 standard errors above 0 (${tr ? f(tr.low) : "—"})`, "/chart"]] },
    { id: "paper", name: "Paper trade", checks: [
      [paper.length >= 50, `50+ closed paper trades in the journal (${paper.length})`, "/journal"],
      [span >= 60, `Spread over 2+ months (${Math.floor(span)} days so far)`, "/journal"],
      [paper.length > 0 && followed >= 0.9, `Plan followed on 90%+ (${paper.length ? pct(followed) : "—"})`, "/journal"],
      [!!pp && pp.mean > 0, `Paper expectancy above 0 (${pp ? f(pp.mean) : "—"})`, "/journal"],
      // "roughly matches the trainer": not clearly worse than the trainer's pessimistic bound
      [!!pp && !!tr && pp.mean >= tr.low, `Not clearly worse than the trainer (${pp ? f(pp.mean) : "—"} vs trainer floor ${tr ? f(tr.low) : "—"})`, "/journal"], clean] },
    { id: "real", name: "Real money, tiny", checks: [
      [tiny.length >= 100, `100 closed real trades at 0.25% risk or less (${tiny.length}${noAcc ? `; ${noAcc} without an account size` : ""}${over ? `; ${over} above 0.25%` : ""})`, "/journal"],
      [!!rl && !!pp && rl.mean >= pp.low, `Within paper's error band (${rl ? f(rl.mean) : "—"} vs paper floor ${pp ? f(pp.low) : "—"})`, "/journal"], clean] },
    { id: "scale", name: "Scale slowly", final: true, checks: sc ? [
      [sc.step != null, `Risk per trade on a step: ${sc.last.toFixed(2)}% (steps ${STEPS.join(" / ")}%)`, "/journal"],
      [sc.step === 1 || sc.atStep >= 100, sc.step === 1 ? "At the top step (1%)" : `${Math.min(sc.atStep, 100)} / 100 trades at this step before stepping up${sc.next ? ` to ${sc.next}%` : ""}`, "/journal"],
      [sc.exp > 0, `Expectancy at this step above 0 (${f(sc.exp)})`, "/journal"],
      [sc.dd < 10, `Drawdown from your real-money peak ${sc.dd.toFixed(1)}%${sc.dd >= 10 ? " — drop back one step now" : " (drop back one step at 10%)"}`, "/journal"]] : [] },
  ].map(g => ({ ...g, done: !g.final && g.checks.length > 0 && g.checks.every(c => c[0]) }));
  // you are on the first stage not yet passed; later stages can't count before earlier ones
  const at = list.findIndex(g => !g.done);
  return { list: list.map((g, i) => ({ ...g, done: i < at })), at };
}

// Ways a journal can flatter itself. rows: { id, mode, r (null = open/incomplete), coin, setup, date, open }. Returns warnings.
const coinOf = c => (c || "").trim().toUpperCase().replace(/\s*\(PRACTICE\)$/, "").replace(/[/-]?USDT?$/, "");
const monday = d => { const t = Date.parse(d), wd = (new Date(t).getUTCDay() + 6) % 7; return new Date(t - wd * 864e5).toISOString().slice(0, 10); };
export function honesty(rows, today, deleted = []) {
  const out = [], top = (xs, key) => Object.entries(xs.reduce((m, x) => ((m[key(x)] = (m[key(x)] || 0) + 1), m), {})).sort((a, b) => b[1] - a[1])[0];
  const relabelled = rows.filter(t => t.mode !== "practice" && (/\(practice\)/i.test(t.coin) || t.setup === "Chart trainer"));
  if (relabelled.length) out.push({ id: "relabelled", ids: relabelled.map(t => t.id),
    msg: `${relabelled.length} chart-trainer ${relabelled.length === 1 ? "copy is" : "copies are"} marked paper or real. Trainer trades are practice: counting them as live trades inflates your paper and real results.` });
  const stale = rows.filter(t => t.open && t.mode !== "practice" && (Date.parse(today) - Date.parse(t.date)) / 864e5 >= 14);
  if (stale.length) out.push({ id: "stale",
    msg: `${stale.length} paper or real ${stale.length === 1 ? "trade has" : "trades have"} been open for 14+ days. Open trades don't count in your stats, so a loser left open is a loser hidden — close ${stale.length === 1 ? "it" : "them"} with the real exit or today's price.` });
  const edited = rows.filter(t => t.mode !== "practice" && t.exitEdited);
  if (edited.length) out.push({ id: "exit-edited", ids: edited.map(t => t.id),
    msg: `${edited.length} paper or real ${edited.length === 1 ? "trade's exit was" : "trades' exits were"} changed (or the trade reopened) after the day ${edited.length === 1 ? "it was" : "they were"} closed. Results edited afterwards are how a journal starts to lie.` });
  const gone = deleted.filter(d => !d.dup && d.mode !== "practice" && d.r !== null && d.r < 0);
  if (gone.length) out.push({ id: "deleted", ids: gone.map(d => d.id),
    msg: `You deleted ${gone.length} losing paper or real ${gone.length === 1 ? "trade" : "trades"} (${gone.reduce((s, d) => s + d.r, 0).toFixed(1)}R). Deleted losers make your numbers look better than your trading.` });
  for (const mode of ["paper", "real"]) {
    const c = rows.filter(t => t.mode === mode && t.r !== null);
    if (c.length < 10) continue;
    const [coin, nc] = top(c, t => coinOf(t.coin)), [wk, nw] = top(c, t => monday(t.date));
    if (nc / c.length > 0.5) out.push({ id: mode + "-coin",
      msg: `${Math.round(nc / c.length * 100)}% of your closed ${mode} trades are ${coin || "one coin"}. A result on one coin may just be that coin's trend — spread across 3+ coins.` });
    if (nw / c.length > 0.5) out.push({ id: mode + "-week",
      msg: `${nw} of your ${c.length} closed ${mode} trades fall in the week of ${wk}. One week is one market mood — spread trades over months before trusting the numbers.` });
  }
  return out;
}

// Where to practise next: the lesson you miss most, your worst drill topic, your most repeated trainer mistake.
// missed: ["lessonId:qi"] · quizLen: { lessonId: questions } · drillK: { topic: [tries, correct] } · trades: current trainer sample.
// Each spot gets an error rate (0–1); only clear weaknesses (≥ 40%) are returned, worst first, at most 3.
export function weakSpots({ missed, quizLen, drillK = {}, chartK = {}, trades }) {
  const out = [], per = {};
  // keys: "lesson:3" quiz question, "lesson:s7" scenario, "lesson:c:Term" flashcard
  for (const k of missed) { const [id, rest] = k.split(":"), p = (per[id] ||= { n: 0, q: 0 }); p.n++; if (/^\d+$/.test(rest)) p.q++; }
  const [lid, lp] = Object.entries(per).sort((a, b) => b[1].n - a[1].n)[0] || [];
  if (lp?.n >= 2 && quizLen[lid]) out.push({ kind: "lesson", id: lid, n: lp.n, q: lp.q, other: lp.n - lp.q, rate: lp.n / quizLen[lid] });
  const [dk, dn, dok] = Object.entries(drillK).filter(([, [n]]) => n >= 5).map(([k, [n, ok]]) => [k, n, ok]).sort((a, b) => a[2] / a[1] - b[2] / b[1])[0] || [];
  if (dk) out.push({ kind: "drill", id: dk, n: dn, ok: dok, rate: 1 - dok / dn });
  const [ck, cn, cok] = Object.entries(chartK).filter(([, [n]]) => n >= 5).map(([k, [n, ok]]) => [k, n, ok]).sort((a, b) => a[2] / a[1] - b[2] / b[1])[0] || [];
  if (ck) out.push({ kind: "chart", id: ck, n: cn, ok: cok, rate: 1 - cok / cn }); // chart gym and the daily challenge share these counts
  const recent = trades.filter(t => t.stopAtr != null).slice(-20);
  if (recent.length >= 10) {
    const share = f => recent.filter(f).length / recent.length;
    const habits = [
      { id: "tight-stop", lesson: "indicators", rate: share(t => t.stopAtr < 1) },
      { id: "small-target", lesson: "expectancy", rate: share(t => t.plannedRR != null && t.plannedRR < 2) },
      { id: "against-trend", lesson: "mtf", rate: share(t => t.withHtf === false) },
    ].sort((a, b) => b.rate - a.rate)[0];
    out.push({ kind: "trainer", ...habits, of: recent.length, n: Math.round(habits.rate * recent.length) });
  }
  return out.filter(s => s.rate >= 0.4).sort((a, b) => b.rate - a.rate).slice(0, 3);
}

// Exit discipline: on winning trades that had a target, how much of the planned reward was kept (1 = exited at target).
// rows: { r, planned } with planned = target distance ÷ stop distance. null under 5 such winners.
export function exitKept(rows) {
  const w = rows.filter(t => t.r > 0 && t.planned > 0);
  return w.length < 5 ? null : { n: w.length, kept: w.reduce((s, t) => s + Math.min(t.r / t.planned, 1.5), 0) / w.length };
}

// Journal edit history, applied on every save. old = the saved version (undefined for a new trade), t = the form, now = today.
// stop0: the stop R is measured from — fixed after the day the trade was logged, so moving a stop later can't shrink a loss.
// exit0 / closed: the first exit and the day it was entered; same-day corrections are allowed, later changes are flagged.
export function stamp(old, t, now) {
  const open = x => x === "" || x == null;
  if (!old) return { ...t, logged: now, stop0: t.stop, ...(open(t.exit) ? {} : { exit0: t.exit, closed: now }) };
  const r = { ...t, logged: old.logged ?? now, stop0: old.stop0 ?? old.stop, exit0: old.exit0, closed: old.closed };
  if (r.logged === now) r.stop0 = t.stop;
  if (open(old.exit) && !open(t.exit) && open(old.exit0)) { r.exit0 = t.exit; r.closed = now; }
  else if (!open(t.exit) && r.closed === now) r.exit0 = t.exit;
  if (open(r.exit0) && !open(old.exit)) { r.exit0 = old.exit; r.closed = old.closed ?? old.date; } // older trades closed before this existed
  return r;
}
export const exitEdited = t => t.exit0 != null && t.exit0 !== "" && String(t.exit ?? "") !== String(t.exit0);

// Mastery memory: a missed question stays missed until it is answered right twice in a row.
// mastery.q[key] = [times missed, correct answers in a row since the last miss]. Returns the new { mastery, missed }.
export function recordAnswer(mastery, missed, key, ok) {
  const [n, s] = mastery.q?.[key] || [0, 0];
  if (ok && !n && !missed.includes(key)) return { mastery, missed }; // never missed: nothing to remember
  const e = ok ? [n, s + 1] : [n + 1, 0];
  return { mastery: { ...mastery, q: { ...mastery.q, [key]: e } },
    missed: !ok ? [...new Set([...missed, key])] : e[1] >= 2 ? missed.filter(x => x !== key) : missed };
}
