// Self-check for the final exam mix. Run: node tests/test_exam.mjs
import fs from "fs";
import { mcq, buildExam, MIX, DRILL_LESSON } from "../frontend/src/exam.js";
import { LESSONS } from "../frontend/src/lessons.js";
import { SCENARIOS } from "../frontend/src/scenarios.js";
import { ALL, SKILL_LESSON } from "../frontend/src/skills.js";
// GENS lives in util.js next to browser-only code, so pull out just the pure helpers and generators
const src = fs.readFileSync(new URL("../frontend/src/util.js", import.meta.url), "utf8");
const a = src.indexOf("export const fmt"), b = src.indexOf("\n};", src.indexOf("export const GENS")) + 3;
const { GENS } = new Function(src.slice(a, b).replace(/^export /gm, "").replace(/export async function/g, "async function") + "\nreturn { GENS };")();
const shuffle = xs => xs.map(x => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map(p => p[1]);
const ids = new Set(LESSONS.map(l => l.id));
for (const k of Object.keys(GENS)) {
  if (!ids.has(DRILL_LESSON[k])) throw new Error(`drill ${k} has no lesson`);
  for (let i = 0; i < 300; i++) { const q = mcq(GENS[k]()); if (q.o.length !== 4 || new Set(q.o).size !== 4) throw new Error(`${k}: ${JSON.stringify(q.o)}`); }
}
for (const k of ALL) if (!ids.has(SKILL_LESSON[k])) throw new Error("skill lesson " + k);
for (const s of SCENARIOS) if (!ids.has(s.lesson)) throw new Error("scenario lesson " + s.lesson);
const ex = buildExam({ lessons: LESSONS, scenarios: SCENARIOS, gens: GENS, shuffle });
const kinds = k => ex.filter(q => q.kind === k).length;
if (ex.length !== MIX.lesson + MIX.drill + MIX.scenario || kinds("calculation") !== MIX.drill || kinds("decision") !== MIX.scenario) throw new Error("mix");
if (ex.some(q => !q.lesson || q.order.length !== q.o.length || q.o[q.a] === undefined)) throw new Error("question shape");
// misses must be traceable: decisions by their scenario key (the same one Scenarios mode uses), calculations by their drill topic
if (ex.filter(q => q.kind === "decision").some(q => { const m = /^(.+):s(\d+)$/.exec(q.key || ""); return !m || SCENARIOS[+m[2]]?.q !== q.q || m[1] !== q.lesson.id; })) throw new Error("decision key");
if (ex.filter(q => q.kind === "calculation").some(q => !GENS[q.gen])) throw new Error("calculation topic");
console.log("ok");
