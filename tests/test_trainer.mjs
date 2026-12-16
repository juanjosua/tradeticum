// Self-check for the chart trainer's trade simulation. Run: node tests/test_trainer.mjs
import { simulate, randomSide, goodSkip, skipSkill, archiveTrades, archiveSkips, quadrant, higherTF, htfTrend, coach, breakdown, biggestGap, regime, oneRegime, FEE, MAKER, SLIP } from "../frontend/src/trainer-sim.js";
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
// higher-timeframe trend
const up = Array.from({ length: 60 }, (_, i) => ({ close: 100 + i })), down = up.map(x => ({ close: 200 - x.close }));
if (htfTrend(up) !== "up" || htfTrend(down) !== "down" || htfTrend(up.slice(0, 20)) !== null) throw new Error("htfTrend");

// coach: judges decisions only, max 3 notes, nothing for a clean trade
const bad = coach({ side: "long", stopAtr: 0.5, plannedRR: 1.2, feeR: 0.3, withHtf: false, htfName: "4h" });
if (bad.length !== 3 || bad[0].lesson !== "indicators" || !/45%/.test(bad[1].msg)) throw new Error("coach " + JSON.stringify(bad));
if (coach({ side: "short", stopAtr: 1.5, plannedRR: 2.5, feeR: 0.05, withHtf: true, htfName: "1d" }).length) throw new Error("clean trade got notes");
if (coach({ side: "long", stopAtr: 1.5, plannedRR: null, feeR: 0.05, withHtf: null, htfName: "" }).length) throw new Error("trail/no-htf got notes");

// breakdown: groups under 10 hidden, old trades (no type/manage) count as market + fixed, missing stopAtr skipped
const mk = (n, f) => Array.from({ length: n }, (_, i) => f(i));
const tr = [...mk(12, i => ({ r: i % 2 ? 1 : -1, side: "long", stopAtr: 1.5, withHtf: true, why: i % 2 ? "target" : "stop" })),
            ...mk(12, () => ({ r: -1, side: "short", type: "limit", manage: "trail", why: "trailing stop" })),
            ...mk(3, () => ({ r: 2, side: "long", withHtf: false }))];
const bd = breakdown(tr), dir = bd.find(d => d.dim === "Direction");
if (dir.rows.find(r => r.label === "Long").n !== 15 || bd.find(d => d.dim === "Entry").rows.find(r => r.label === "Market").n !== 15) throw new Error("breakdown " + JSON.stringify(bd));
if (bd.find(d => d.dim === "Higher timeframe").rows.length !== 1) throw new Error("small groups must be hidden");
const gap = biggestGap(bd); if (!gap || gap.gap <= 0 || gap.dim === "Exit") throw new Error("gap " + JSON.stringify(gap));
// regime: straight line = trend, zig-zag = range; recent wide candles = high volatility
const bar = (c, w) => ({ open: c, high: c + w, low: c - w, close: c });
const upR = Array.from({ length: 151 }, (_, i) => bar(100 + i, i > 136 ? 3 : 1));
if (regime(upR) !== "Trend · high volatility") throw new Error("regime trend " + regime(upR));
const zz = Array.from({ length: 151 }, (_, i) => bar(100 + (i % 2) * 2, i > 136 ? 0.5 : 1));
if (regime(zz) !== "Range · low volatility" || regime(zz.slice(0, 40)) !== null) throw new Error("regime range " + regime(zz));
const rg = lbl => ({ label: lbl, n: 20 });
if (!oneRegime([{ dim: "Regime", rows: [{ ...rg("Trend · high volatility"), exp: 0.5 }, { ...rg("Range · low volatility"), exp: -0.2 }] }])) throw new Error("oneRegime should fire");
if (oneRegime([{ dim: "Regime", rows: [{ ...rg("A"), exp: 0.5 }, { ...rg("B"), exp: 0.1 }] }])) throw new Error("two winning regimes: no note");
if (biggestGap([{ dim: "Coin", rows: [{ label: "X", exp: 2, n: 10 }, { label: "Y", exp: -2, n: 10 }] }])) throw new Error("coin gap skipped");
// skip skill: a traded chart gets the same no-trade flag as a skipped one on the same hidden candles
const big = trend.concat(Array(5).fill(c(109, 112, 108, 111)));
for (const fut of [chop, big]) { const sk = { good: goodSkip(fut, atr, 100) }, tr = { gs: goodSkip(fut, atr, 100) }; if (sk.good !== tr.gs) throw new Error("skip vs trade flag"); }
const many = (n, f) => Array.from({ length: n }, (_, i) => f(i));
let ss = skipSkill(many(30, i => ({ good: i % 2 === 0 })), many(30, i => ({ gs: i % 2 === 0 })));
if (!ss || ss.skip !== ss.traded || ss.clear) throw new Error("same charts, same rate " + JSON.stringify(ss));
if (skipSkill(many(29, () => ({ good: true })), many(30, () => ({ gs: true })))) throw new Error("29 skips should hide it");
if (skipSkill(many(30, () => ({ good: true })), [...many(29, () => ({ gs: false })), ...many(50, () => ({ r: 1 }))])) throw new Error("trades without gs must not count");
ss = skipSkill(many(30, i => ({ good: i < 16 })), many(30, i => ({ gs: i < 14 })));
if (!ss || ss.clear) throw new Error("small gap is not clear");
ss = skipSkill(many(40, i => ({ good: i < 30 })), many(40, i => ({ gs: i < 8 })));
if (!ss.clear || !(ss.diff > 0)) throw new Error("big gap is clear");
// start a new sample keeps the flags
const arch = archiveTrades([{ id: "a", r: 1, gs: true, side: "long" }, { id: "b", r: -1, gs: false }, { id: "c", r: 0.5, arch: 1, gs: true }]);
if (arch[0].gs !== true || arch[1].gs !== false || arch[0].side || arch[0].arch !== 2 || arch[2].arch !== 1) throw new Error("archiveTrades " + JSON.stringify(arch));
if (archiveSkips([{ id: "s", good: true, coin: "X" }])[0].good !== true) throw new Error("archiveSkips");
// process vs outcome: four quadrants, break-even boundary at -0.05R
const w1 = [{ lesson: "x" }], w2 = [{ lesson: "x" }, { lesson: "y" }];
if (!/^Good process, normal loss.*2R target/.test(quadrant(-1, [], 2.5))) throw new Error("clean loss");
if (!/winners run/.test(quadrant(-1, [], null))) throw new Error("clean loss, no target");
if (!/^Good process, good outcome/.test(quadrant(-0.05, [], 2))) throw new Error("-0.05 is not a loss");
if (!/normal loss/.test(quadrant(-0.051, [], 2))) throw new Error("-0.051 is a loss");
if (quadrant(1, w1, 2) !== "Won with 1 warning: the win doesn't make it safe.") throw new Error("flagged win 1");
if (quadrant(0, w2, 2) !== "Won with 2 warnings: the win doesn't make them safe.") throw new Error("flagged win 2");
if (quadrant(-0.051, w1, 2) !== "Warnings and a loss: fix the warnings first.") throw new Error("flagged loss");
console.log("ok");
