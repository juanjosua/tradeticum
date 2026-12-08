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
const { gates } = await import("../frontend/src/gates.js");
const base = { lessonsPassed: 55, lessonsTotal: 55, examBest: 0.85, drill: { n: 60, ok: 56 }, trainerR: flip(120), paper: [], real: [] };
let g = gates(base, edgeStats); if (g.at !== 3) throw new Error("should be at paper, got " + g.at);
const pt = (i, r) => ({ r, date: new Date(Date.UTC(2026, 0, 1 + i * 2)).toISOString().slice(0, 10), followed: true });
g = gates({ ...base, paper: Array.from({ length: 50 }, (_, i) => pt(i, i % 2 ? 2 : -1)) }, edgeStats); if (g.at !== 4) throw new Error("paper should pass " + JSON.stringify(g.list[3].checks));
g = gates({ ...base, paper: Array.from({ length: 50 }, (_, i) => ({ ...pt(i % 5, i % 2 ? 2 : -1) })) }, edgeStats); if (g.at !== 3) throw new Error("10 days of paper must not pass");
g = gates({ ...base, examBest: 0.5, paper: Array.from({ length: 50 }, (_, i) => pt(i, 2)) }, edgeStats); if (g.at !== 0 || g.list[3].done) throw new Error("later stages can't count before earlier ones");
console.log("ok");
