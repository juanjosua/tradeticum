// Drift check: the numbers in the base-rate hook texts must stay within 3 points of a fresh count over the bundled charts.
// Run: node tests/test_base_rates.mjs
import fs from "fs";
import { baseRates } from "../frontend/src/outcome.js";
import { LESSONS } from "../frontend/src/lessons.js";
const src = fs.readFileSync(new URL("../frontend/src/ChartExercise.jsx", import.meta.url), "utf8");
const { rsi, atr } = new Function(src.slice(src.indexOf("const tr ="), src.indexOf("// most recent pivot")) + "\nreturn { rsi, atr };")();
const C = JSON.parse(fs.readFileSync(new URL("../frontend/public/data/candles.json", import.meta.url), "utf8"));
const fail = m => { console.error("FAIL: " + m); process.exit(1); };
const objs = new Map(), rows = R => objs.get(R) || (objs.set(R, R.map(([time, open, high, low, close]) => ({ time, open, high, low, close }))), objs.get(R));
const rsis = new Map(), rsiOf = R => rsis.get(R) || (rsis.set(R, rsi(rows(R))), rsis.get(R));
const all = baseRates(C, 89);
// [lesson, situation, outcome share cited first in the why text, other shares cited after it]
const CHECKS = [
  ["momentum", (R, i) => rsiOf(R)[i] > 70, "B", [all.B]],
  ["theories", (R, i) => R[i][4] - R[i - 20][4] > 3 * atr(rows(R), i), "A", [all.A]],
];
for (const [id, filter, key, rest] of CHECKS) {
  const l = LESSONS.find(x => x.id === id), r = baseRates(C, 89, filter);
  const cited = [...(l?.hook?.why || "").matchAll(/(\d+)%/g)].map(m => +m[1]);
  [r[key], ...rest].forEach((want, j) => { if (!(Math.abs(cited[j] - want) <= 3)) fail(`${id}: text says ${cited[j]}%, data says ${want.toFixed(1)}%`); });
  if (!l.hook.o[l.hook.a].includes(String(cited[0]))) fail(`${id}: the right option should say ${cited[0]}%`);
}
console.log("ok");
