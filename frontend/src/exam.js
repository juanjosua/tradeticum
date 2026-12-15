// Final exam: half lesson-quiz questions, half questions you can't have memorised —
// freshly generated calculations (the risk-drill generators) and "what would you do?" decisions.
// Pure (no React, no storage) so tests can import it.
export const MIX = { lesson: 20, drill: 10, scenario: 10 };

// Lesson that explains each drill generator, for the question header and its "Lesson →" link.
export const DRILL_LESSON = { size: "sizing", posval: "sizing", atrsize: "volsizing", kelly: "volsizing", breakeven: "expectancy", expectancy: "expectancy",
  rmult: "expectancy", rr: "expectancy", profitfactor: "metrics", stderr: "stats", recovery: "survival", streak: "ruin", liq: "derivatives",
  funding: "derivatives", basis: "derivatives", fees: "execution", feeshare: "execution", fdv: "tokenomics", mcap: "tokenomics", annvol: "volatility" };

const show = (x, unit) => {
  const a = Math.abs(x), d = a >= 100 ? 0 : a >= 10 ? 1 : a >= 1 ? 2 : 3;
  const s = (+x.toFixed(d)).toLocaleString("en-US", { maximumFractionDigits: d });
  return unit === "$" ? `$${s}` : unit === "$M" ? `$${s}M` : unit ? `${s} ${unit.trim()}` : s;
};
// A generated numeric drill as a 4-option question. Wrong options are the usual slips: off by 2×, half, a factor of 10, ±1.
export function mcq(g) {
  const right = show(g.ans, g.unit), opts = [right];
  const x0 = g.ans, small = Math.abs(x0) < 10, signed = g.unit === "R" || x0 < 0.01; // ±1 only reads as a slip for small numbers; negatives only where the answer can be one
  const tries = [x0 * 2, x0 / 2, x0 * 1.5, x0 * 0.75, x0 * 10, x0 / 10, x0 * 3, ...(small ? [x0 + 1, x0 - 1, x0 + 0.5, x0 - 0.5] : []), ...(signed ? [-x0] : [])]
    .filter(x => Math.abs(x - x0) >= Math.max(0.1 * Math.abs(x0), 0.02) && (signed || x > 0)); // clearly different from the answer (drills accept 2% error)
  for (const x of tries.map(x => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map(p => p[1])) {
    const s = show(x, g.unit);
    if (opts.length < 4 && !opts.includes(s)) opts.push(s);
  }
  return { q: g.q, o: opts, a: 0, why: g.how };
}

// lessons: LESSONS · scenarios: SCENARIOS · gens: GENS · shuffle: the shared unbiased shuffle
export function buildExam({ lessons, scenarios, gens, shuffle }) {
  const byId = Object.fromEntries(lessons.map(l => [l.id, l]));
  const quiz = shuffle(lessons.flatMap(l => l.quiz.map((q, qi) => ({ ...q, lesson: l, key: `${l.id}:${qi}` })))).slice(0, MIX.lesson);
  // gen and key let a miss count where it belongs: drill topic stats, and the missed list Mixed review brings back
  const drills = shuffle(Object.keys(gens)).slice(0, MIX.drill).map(k => ({ ...mcq(gens[k]()), lesson: byId[DRILL_LESSON[k]], kind: "calculation", gen: k }));
  const scen = shuffle(scenarios.map((s, idx) => ({ ...s, key: `${s.lesson}:s${idx}` }))).slice(0, MIX.scenario).map(s => ({ ...s, lesson: byId[s.lesson], kind: "decision" }));
  return shuffle([...quiz, ...drills, ...scen]).map(q => ({ ...q, order: shuffle(q.o.map((_, i) => i)) }));
}
