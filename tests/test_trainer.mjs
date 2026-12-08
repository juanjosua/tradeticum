// Self-check for the chart trainer's trade simulation. Run: node tests/test_trainer.mjs
import { simulate, randomSide, goodSkip, higherTF, FEE, MAKER, SLIP } from "../frontend/src/trainer-sim.js";
const c = (o, h, l, cl) => ({ open: o, high: h, low: l, close: cl });
const near = (a, b, msg) => { if (Math.abs(a - b) > 1e-9) throw new Error(`${msg}: ${a} != ${b}`); };
const atr = 1;

// market long hits target: maker exit fee, taker entry fee
let r = simulate([c(100, 101, 99.5, 100.5), c(100.5, 104.5, 100, 104)], atr, { side: "long", type: "market", entry: 100, stop: 98, target: 104, manage: "fixed" });
near(r.r, (4 - 100 * FEE - 104 * MAKER) / 2, "target R"); if (r.why !== "target") throw new Error("target why");

// stop with slippage, and a gap below the stop fills at the open
r = simulate([c(100, 100.5, 97, 97.5)], atr, { side: "long", type: "market", entry: 100, stop: 98, target: 104, manage: "fixed" });
near(r.exit, 98 - SLIP, "stop slippage");
r = simulate([c(96, 97, 95, 96)], atr, { side: "long", type: "market", entry: 100, stop: 98, target: 104, manage: "fixed" });
near(r.exit, 96 - SLIP, "gap fill");

// limit not touched in time = no trade
r = simulate(Array(12).fill(c(101, 102, 100.5, 101)), atr, { side: "long", type: "limit", entry: 100, stop: 98, target: 104, manage: "fixed" });
if (!r.unfilled) throw new Error("limit should stay unfilled");

// break-even: +1R reached, then price falls back to entry -> exits near 0R (minus fees, slippage)
r = simulate([c(100, 102.5, 99.5, 102), c(102, 102.2, 99, 99.2)], atr, { side: "long", type: "market", entry: 100, stop: 98, target: 106, manage: "be" });
if (r.why !== "break-even stop" || r.r > 0 || r.r < -0.1) throw new Error("break-even " + JSON.stringify(r));

// trailing stop rides a trend with no target, and only moves after a candle closes
const trend = [c(100, 103, 99.8, 103), c(103, 106, 102.5, 106), c(106, 109, 105.5, 109), c(109, 109.5, 106, 106.5)];
r = simulate(trend, atr, { side: "long", type: "market", entry: 100, stop: 98, target: null, manage: "trail" });
if (r.why !== "trailing stop" || Math.abs(r.exit - (107 - SLIP)) > 1e-9) throw new Error("trail " + JSON.stringify(r));

// symmetric chop: random-side benchmark is negative (fees), and skipping is "good"
const chop = Array(60).fill(c(100, 100.5, 99.5, 100));
if (!(randomSide(chop, atr, 100, { side: "long", entry: 100, stop: 98, target: 104, manage: "fixed" }) < 0)) throw new Error("benchmark in chop");
if (!goodSkip(chop, atr, 100)) throw new Error("skip in chop should be good");
if (goodSkip(trend.concat(Array(5).fill(c(109, 112, 108, 111))), atr, 100)) throw new Error("skipping a big trend isn't good");

// higher timeframe: the forming candle only uses data up to the entry
const raw = Array.from({ length: 30 }, (_, i) => [i * 3600, 100 + i, 101 + i, 99 + i, 100.5 + i, 1]);
const h = higherTF(raw, 25, "1h", 1);
if (h.name !== "4h" || h.rows.at(-1).close !== 125.5 || h.rows.at(-1).high !== 126) throw new Error("htf " + JSON.stringify(h.rows.at(-1)));
console.log("ok");
