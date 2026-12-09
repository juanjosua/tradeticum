// Self-check: every chart exercise kind can be generated from the bundled candles. Run: node tests/test_chart_exercises.mjs
import fs from "fs";
const src = fs.readFileSync(new URL("../frontend/src/ChartExercise.jsx", import.meta.url), "utf8");
const body = src.slice(src.indexOf("const BARS"), src.indexOf("export default function")).replace(/^export /gm, "");
const fmt = (x, d = 2) => Number(x).toLocaleString("en-US", { maximumFractionDigits: d });
const pick = a => a[Math.floor(Math.random() * a.length)];
const rnd = (lo, hi, step = 1) => lo + step * Math.floor(Math.random() * ((hi - lo) / step + 1));
const f = new Function("fmt", "pick", "rnd", "TOUCH", body + "\nreturn {KINDS, makeExercise, seeded};");
const { KINDS, makeExercise, seeded } = f(fmt, pick, rnd, false);
const touch = f(fmt, pick, rnd, true); // phones: candle exercises use 40 candles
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
console.log("ok");
