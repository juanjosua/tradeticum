// Self-check: the right answer must not give itself away by being the longest option. Run: node tests/test_answer_length.mjs
// With 4 options the longest is right about 1 time in 4 by chance; before this check it was 3 in 4.
import { LESSONS } from "../frontend/src/lessons.js";
import { SCENARIOS } from "../frontend/src/scenarios.js";
const share = qs => qs.filter(q => { const len = q.o.map(o => o.length); return len[q.a] === Math.max(...len); }).length / qs.length;
for (const [name, qs] of [["lesson quizzes", LESSONS.flatMap(l => [...(l.quiz || []), ...(l.hook ? [l.hook] : [])])], ["scenarios", SCENARIOS]]) {
  const s = share(qs);
  // too high and "pick the longest" works; too low and "never pick the longest" does
  if (s > 1 / 3 || s < 0.1) { console.error(`FAIL: ${name}: the right answer is the longest option ${(s * 100).toFixed(0)}% of the time (keep it between 10% and 33%)`); process.exit(1); }
}
console.log("ok");
