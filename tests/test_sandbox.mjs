// Self-check for the shared risk maths and the lesson sandbox presets. Run: node tests/test_sandbox.mjs
import { MMR, sizeTrade, liqPrice, liqFirst } from "../frontend/src/risk.js";
import { PRESETS } from "../frontend/src/sandbox.js";
const fail = m => { console.error("FAIL: " + m); process.exit(1); };
const near = (a, b) => Math.abs(a - b) < 1e-9;
// same numbers as the Calculator's old inline formulas
for (const [e, L, long] of [[100, 5, true], [100, 10, false], [62000, 25, true], [3.2, 2, false]]) {
  const old = long ? e * (1 - 1 / L + 0.005) : e * (1 + 1 / L - 0.005);
  if (!near(liqPrice(e, L, long), old)) fail(`liqPrice ${e} ${L} ${long}`);
}
const t = sizeTrade(1000, 1, 100, 97); if (!near(t.riskUsd, 10) || !near(t.size, 10 / 3) || !near(t.value, 1000 / 3)) fail("sizeTrade");
if (liqPrice(100, 100, true, 0.01) !== null || !liqFirst(null, 97, true)) fail("instant liquidation counts as first");
// leverage changes margin, never the loss at the stop (while the stop comes first)
const P = PRESETS.leverage, [levs, stops] = P.controls.map(c => c.steps);
for (const stop of stops) for (const lev of levs) {
  const o = P.compute({ lev, stop });
  if (!o.first && !near(o.loss, 10)) fail(`loss at ${lev}× ${stop}%`);
  if (!near(o.margin * lev, o.value)) fail(`margin at ${lev}×`);
}
if (!P.compute({ lev: 50, stop: 3 }).first) fail("50× with a 3% stop must liquidate before the stop");
if (P.compute({ lev: 1, stop: 1 }).first) fail("1× must not liquidate first");
const n = P.compute({ lev: 100, stop: 1 }, 0.01);
if (!n.first || n.liq !== null || /NaN|null/.test(n.liqText + n.math.join(" ") + n.caption)) fail("null liquidation shown as text");
// losing streaks: Schilling's estimate, 40% win rate over 100 trades
const streak = Math.log(100 * 0.4) / Math.log(1 / 0.6); if (Math.abs(streak - 7.2) > 0.1) fail("streak " + streak);
if (MMR !== 0.005) fail("MMR");
console.log("ok");
