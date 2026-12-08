// The six stages from the "Your path" lesson, measured from stored progress. Pure (no React, no storage) so tests can import it.
// edgeStats is passed in from util.js. paper / real: closed journal trades as { r, date: "YYYY-MM-DD", followed }.
const days = (a, b) => (Date.parse(b) - Date.parse(a)) / 864e5;

export function gates({ lessonsPassed, lessonsTotal, examBest, drill, trainerR, paper, real }, edgeStats) {
  const tr = edgeStats(trainerR), pp = edgeStats(paper.map(t => t.r)), rl = edgeStats(real.map(t => t.r));
  const dates = paper.map(t => t.date).sort(), span = dates.length ? days(dates[0], dates.at(-1)) : 0;
  const followed = paper.length ? paper.filter(t => t.followed !== false).length / paper.length : 0;
  const pct = x => `${Math.round(x * 100)}%`, f = x => (isFinite(x) ? x.toFixed(2) + "R" : "—"); // one trade = infinite error band
  const list = [
    { id: "learn", name: "Learn", checks: [
      [lessonsPassed === lessonsTotal, `Every lesson quiz passed (${lessonsPassed} / ${lessonsTotal})`, "/learn"],
      [examBest >= 0.8, `Final exam 80%+ (best ${examBest == null ? "—" : pct(examBest)})`, "/review"]] },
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
      [!!pp && !!tr && pp.mean >= tr.low, `Not clearly worse than the trainer (${pp ? f(pp.mean) : "—"} vs trainer floor ${tr ? f(tr.low) : "—"})`, "/journal"]] },
    { id: "real", name: "Real money, tiny", checks: [
      [real.length >= 100, `100 closed real trades at 0.25% risk (${real.length})`, "/journal"],
      [!!rl && !!pp && rl.mean >= pp.low, `Within paper's error band (${rl ? f(rl.mean) : "—"} vs paper floor ${pp ? f(pp.low) : "—"})`, "/journal"]] },
    { id: "scale", name: "Scale slowly", checks: [] },
  ].map(g => ({ ...g, done: g.checks.length > 0 && g.checks.every(c => c[0]) }));
  // you are on the first stage not yet passed; later stages can't count before earlier ones
  const at = list.findIndex(g => !g.done);
  return { list: list.map((g, i) => ({ ...g, done: i < at })), at };
}
