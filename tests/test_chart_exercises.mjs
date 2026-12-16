// Self-check: every chart exercise kind can be generated from the bundled candles. Run: node tests/test_chart_exercises.mjs
import fs from "fs";
import { nextOutcome, baseRates } from "../frontend/src/outcome.js";
const src = fs.readFileSync(new URL("../frontend/src/ChartExercise.jsx", import.meta.url), "utf8");
const body = src.slice(src.indexOf("const BARS"), src.indexOf("export default function")).replace(/^export /gm, "");
const fmt = (x, d = 2) => Number(x).toLocaleString("en-US", { maximumFractionDigits: d });
const pick = a => a[Math.floor(Math.random() * a.length)];
const rnd = (lo, hi, step = 1) => lo + step * Math.floor(Math.random() * ((hi - lo) / step + 1));
const f = new Function("fmt", "pick", "rnd", "TOUCH", "nextOutcome", body + "\nreturn {KINDS, makeExercise, seeded};");
const { KINDS, makeExercise, seeded } = f(fmt, pick, rnd, false, nextOutcome);
const touch = f(fmt, pick, rnd, true, nextOutcome); // phones: candle exercises use 40 candles
const C = JSON.parse(fs.readFileSync(new URL("../frontend/public/data/candles.json", import.meta.url), "utf8"));
for (const k of Object.keys(KINDS)) {
  let fail = 0, ans = {}, t0 = Date.now();
  for (let n = 0; n < 40; n++) { const ex = makeExercise(C, k); if (!ex) fail++; else if (ex.answer !== undefined) ans[ex.answer] = (ans[ex.answer] || 0) + 1; }
  if (fail) throw new Error(`${k}: ${fail}/40 charts had no exercise`);
  for (let n = 0; n < 40; n++) { const ex = touch.makeExercise(C, k); if (!ex) throw new Error(`${k}: no exercise on a phone`); if (KINDS[k].mode === "candle" && ex.rows.length !== 40) throw new Error(`${k}: ${ex.rows.length} candles on a phone`); }
}
// the daily challenge relies on a seed giving the same exercise every time
const once = () => JSON.stringify(seeded("2026-01-01#chart0", () => makeExercise(C, "plan")).rows.slice(-3));
if (once() !== once()) throw new Error("seeded exercise is not deterministic");
// "next": the chart never gets a future candle, and windows are not steered by outcome (shares match the whole dataset)
// recompute the outcome from the raw series the window came from (rows are rebased so the first close is 100)
const rawOutcome = ex => { for (const R of Object.values(C)) { const i = R.findIndex(x => x[0] === ex.rows.at(-1).time);
  if (i >= 89 && R[i - 89][0] === ex.rows[0].time && Math.abs(R[i][4] / R[i - 89][4] * 100 - ex.rows.at(-1).close) < 1e-6) return nextOutcome(R, i); } };
for (let n = 0; n < 200; n++) {
  const ex = makeExercise(C, "next");
  if (ex.rows.length !== 90 || ex.future.length !== 10 || !ex.rows.every(r => r.time < ex.future[0].time)) throw new Error("next: future candle on the chart");
  if (rawOutcome(ex) !== ex.outcome) throw new Error("next: outcome doesn't match the raw series");
}
const want = baseRates(C, 89), got = { A: 0, B: 0, C: 0 };
for (let n = 0; n < 2000; n++) got[makeExercise(C, "next").outcome]++;
for (const k of "ABC") if (Math.abs(got[k] / 20 - want[k]) > 5) throw new Error(`next: ${k} drawn ${got[k] / 20}% vs dataset ${want[k].toFixed(1)}%`);
console.log("ok");
