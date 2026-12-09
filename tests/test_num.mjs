// Self-check for util.num (user-typed numbers, incl. Indonesian comma decimals). Run: node tests/test_num.mjs
import fs from "fs";
const src = fs.readFileSync(new URL("../frontend/src/util.js", import.meta.url), "utf8");
const body = src.slice(src.indexOf("export function num("), src.indexOf("export { read }")).replace(/^export /gm, "");
const { num, edgeStats } = new Function(body + "\nreturn { num, edgeStats };")();
const cases = [["1,5", 1.5], ["1.5", 1.5], ["1,000", 1000], ["1,000.5", 1000.5], ["1.000,5", 1000.5], ["$12", 12], ["5 %", 5], ["−1", -1], ["-0,25", -0.25], ["0", 0]];
for (const [s, want] of cases) if (num(s) !== want) throw new Error(`num(${JSON.stringify(s)}) = ${num(s)}, want ${want}`);
for (const s of ["", "abc", "1.2.3", "12abc"]) if (!Number.isNaN(num(s))) throw new Error(`num(${JSON.stringify(s)}) should be NaN`);
// edge gate: needs 100+ trades AND mean - 2*SE > 0
const flip = n => Array.from({ length: n }, (_, i) => (i % 2 ? 2 : -1)); // +0.5R mean, sd ~1.5
if (edgeStats(flip(60)).proven) throw new Error("60 trades must not count as proven");
if (!edgeStats(flip(120)).proven) throw new Error("120 trades at +0.5R should be proven");
if (edgeStats(Array.from({ length: 200 }, (_, i) => (i % 2 ? 1.1 : -1))).proven) throw new Error("+0.05R over 200 trades is within noise");
const e = edgeStats([1, -1, -1, 2]); if (e.maxDD !== 2 || e.n !== 4) throw new Error("maxDD/n wrong");
// gates: the first unpassed stage is current; later stages never count early
const { gates, honesty, weakSpots, exitKept, stamp, exitEdited, scaleStatus, recordAnswer } = await import("../frontend/src/gates.js");
const base = { lessonsPassed: 55, lessonsTotal: 55, examBest: 0.85, drill: { n: 60, ok: 56 }, trainerR: flip(120), paper: [], real: [] };
let g = gates(base, edgeStats); if (g.at !== 3) throw new Error("should be at paper, got " + g.at);
const pt = (i, r) => ({ r, date: new Date(Date.UTC(2026, 0, 1 + i * 2)).toISOString().slice(0, 10), followed: true });
g = gates({ ...base, paper: Array.from({ length: 50 }, (_, i) => pt(i, i % 2 ? 2 : -1)) }, edgeStats); if (g.at !== 4) throw new Error("paper should pass " + JSON.stringify(g.list[3].checks));
g = gates({ ...base, warnings: 1, paper: Array.from({ length: 50 }, (_, i) => pt(i, i % 2 ? 2 : -1)) }, edgeStats); if (g.at !== 3) throw new Error("honesty warnings must keep the paper gate closed");
g = gates({ ...base, paper: Array.from({ length: 50 }, (_, i) => ({ ...pt(i % 5, i % 2 ? 2 : -1) })) }, edgeStats); if (g.at !== 3) throw new Error("10 days of paper must not pass");
g = gates({ ...base, examBest: 0.5, paper: Array.from({ length: 50 }, (_, i) => pt(i, 2)) }, edgeStats); if (g.at !== 0 || g.list[3].done) throw new Error("later stages can't count before earlier ones");
// journal honesty checks
const row = (i, o) => ({ id: "h" + i, mode: "paper", r: 1, coin: "BTC", setup: "", date: "2026-11-02", open: false, ...o });
let h = honesty([row(1, { coin: "SOL (practice)" }), row(2, { r: null, open: true, date: "2026-11-01" }), row(3, { mode: "practice", r: null, open: true, date: "2026-01-01" })], "2026-12-09");
if (h.map(x => x.id).join() !== "relabelled,stale" || h[0].ids[0] !== "h1") throw new Error("honesty " + JSON.stringify(h));
const spread = Array.from({ length: 12 }, (_, i) => row(i, { coin: ["BTC", "ETH", "SOL"][i % 3], date: new Date(Date.UTC(2026, 0, 1 + i * 9)).toISOString().slice(0, 10) }));
if (honesty(spread, "2026-12-09").length) throw new Error("spread journal got warnings");
h = honesty(Array.from({ length: 12 }, (_, i) => row(i, { coin: "btc/usdt", date: "2026-11-0" + (2 + i % 5) })), "2026-12-09");
if (h.map(x => x.id).join() !== "paper-coin,paper-week" || !/BTC/.test(h[0].msg) || !/2026-11-02/.test(h[1].msg)) throw new Error("concentration " + JSON.stringify(h));
// weak spots: only clear weaknesses, worst first
const tt = (n, f) => Array.from({ length: n }, (_, i) => ({ r: 0, stopAtr: 1.5, plannedRR: 2.5, withHtf: true, ...f(i) }));
let w = weakSpots({ missed: ["sizing:0", "sizing:2", "stats:1"], quizLen: { sizing: 4, stats: 4 }, drillK: { size: [10, 2], fees: [10, 9], kelly: [3, 0] },
  trades: tt(20, i => ({ stopAtr: i < 12 ? 0.6 : 1.5 })) });
if (w.map(x => x.kind + ":" + x.id).join() !== "drill:size,trainer:tight-stop,lesson:sizing" || w[1].n !== 12) throw new Error("weakSpots " + JSON.stringify(w));
if (weakSpots({ missed: ["stats:1"], quizLen: { stats: 4 }, drillK: { size: [10, 8] }, trades: tt(20, () => ({})) }).length) throw new Error("no weak spots expected");
// chart-skill weak spot, and exit discipline
w = weakSpots({ missed: [], quizLen: {}, chartK: { rsi: [10, 3], fib: [4, 0] }, trades: [] });
if (w.length !== 1 || w[0].kind !== "chart" || w[0].id !== "rsi") throw new Error("chart weak spot " + JSON.stringify(w));
if (exitKept([{ r: 1, planned: 2 }])) throw new Error("exitKept needs 5 winners");
const ek = exitKept([...Array(5).fill({ r: 1, planned: 2 }), { r: -1, planned: 2 }, { r: 3, planned: null }]);
if (ek.n !== 5 || Math.abs(ek.kept - 0.5) > 1e-9) throw new Error("exitKept " + JSON.stringify(ek));
// journal edit history: the initial stop and first exit only change on the day they were entered
let tr0 = stamp(undefined, { stop: "90", exit: "" }, "2026-12-01");
if (tr0.stop0 !== "90" || tr0.exit0 !== undefined) throw new Error("stamp new " + JSON.stringify(tr0));
tr0 = stamp(tr0, { ...tr0, stop: "95" }, "2026-12-01"); if (tr0.stop0 !== "95") throw new Error("same-day stop fix");
tr0 = stamp(tr0, { ...tr0, stop: "99" }, "2026-12-03"); if (tr0.stop0 !== "95" || tr0.stop !== "99") throw new Error("later stop move must keep stop0");
tr0 = stamp(tr0, { ...tr0, exit: "80" }, "2026-12-04"); if (tr0.exit0 !== "80" || tr0.closed !== "2026-12-04") throw new Error("close");
tr0 = stamp(tr0, { ...tr0, exit: "85" }, "2026-12-04"); if (tr0.exit0 !== "85" || exitEdited(tr0)) throw new Error("same-day exit fix");
tr0 = stamp(tr0, { ...tr0, exit: "110" }, "2026-12-06"); if (tr0.exit0 !== "85" || !exitEdited(tr0)) throw new Error("later exit edit must show");
if (!exitEdited(stamp(tr0, { ...tr0, exit: "" }, "2026-12-07"))) throw new Error("reopening must show");
const legacy = stamp({ stop: "90", exit: "120", date: "2026-11-01" }, { stop: "90", exit: "130" }, "2026-12-09");
if (legacy.exit0 !== "120" || !exitEdited(legacy)) throw new Error("legacy closed trade " + JSON.stringify(legacy));
h = honesty([row(1, { exitEdited: true })], "2026-12-09", [{ id: "d1", mode: "paper", r: -1 }, { id: "d2", mode: "paper", r: -1, dup: true }, { id: "d3", mode: "paper", r: 2 }]);
if (h.map(x => x.id).join() !== "exit-edited,deleted" || h[1].ids.join() !== "d1") throw new Error("edit/delete honesty " + JSON.stringify(h));
// risk-checked real gate and the scaling stage
const day = i => new Date(Date.UTC(2026, 0, 1 + i)).toISOString().slice(0, 10);
const paperOk = Array.from({ length: 50 }, (_, i) => pt(i, i % 2 ? 2 : -1));
const realT = (n, risk, off = 0) => Array.from({ length: n }, (_, i) => ({ r: i % 2 ? 2 : -1, date: day(off + i), followed: true, riskPct: risk }));
g = gates({ ...base, paper: paperOk, real: realT(100, 0.5) }, edgeStats); if (g.at !== 4) throw new Error("0.5% real trades must not pass the 0.25% gate");
g = gates({ ...base, paper: paperOk, real: realT(100, null) }, edgeStats); if (g.at !== 4 || !/100 without an account size/.test(g.list[4].checks[0][1])) throw new Error("missing account size " + g.list[4].checks[0][1]);
g = gates({ ...base, paper: paperOk, real: [...realT(100, 0.25), ...realT(30, 0.5, 100)] }, edgeStats);
if (g.at !== 5 || g.list[5].done || !/30 \/ 100 trades at this step before stepping up to 0.75%/.test(g.list[5].checks[1][1])) throw new Error("scale " + JSON.stringify(g.list[5].checks));
const sc = scaleStatus([...realT(10, 1), { r: -1, date: day(20), riskPct: 1 }, ...Array.from({ length: 12 }, (_, i) => ({ r: -1, date: day(21 + i), riskPct: 1 }))]);
if (sc.step !== 1 || sc.next !== null || Math.abs(sc.dd - 13) > 1e-9) throw new Error("drawdown " + JSON.stringify(sc));
if (scaleStatus([{ r: 1, date: day(1), riskPct: 0.4 }]).step !== null) throw new Error("0.4% is between steps");
// mastery memory: a miss clears only after two right answers in a row
let mm = { mastery: {}, missed: [] };
const ans = (k, ok) => (mm = recordAnswer(mm.mastery, mm.missed, k, ok));
ans("risk:0", true); if (mm.missed.length || Object.keys(mm.mastery).length) throw new Error("never-missed right answer stores nothing");
ans("risk:0", false); ans("risk:0", true); if (!mm.missed.includes("risk:0")) throw new Error("one right answer must not clear a miss");
ans("risk:0", true); if (mm.missed.includes("risk:0") || mm.mastery.q["risk:0"][0] !== 1) throw new Error("two in a row clears, count kept " + JSON.stringify(mm));
ans("risk:1", false); ans("risk:1", true); ans("risk:1", false); ans("risk:1", true); if (!mm.missed.includes("risk:1") || mm.mastery.q["risk:1"][0] !== 2) throw new Error("streak resets on a miss");
w = weakSpots({ missed: ["risk:1", "risk:s3", "risk:c:Leverage"], quizLen: { risk: 5 }, trades: [] });
if (w[0]?.kind !== "lesson" || w[0].q !== 1 || w[0].other !== 2) throw new Error("scenario/card misses by lesson " + JSON.stringify(w));
console.log("ok");
