// Self-check for lesson hooks ("Predict first") and inline exercise slots. Run: node tests/test_lesson_slots.mjs
import fs from "fs";
import { LESSONS } from "../frontend/src/lessons.js";
import { SCENARIOS } from "../frontend/src/scenarios.js";
import { PRESETS } from "../frontend/src/sandbox.js";
const load = (file, from, to, names, args = {}) => {
  const src = fs.readFileSync(new URL(file, import.meta.url), "utf8");
  const body = src.slice(src.indexOf(from), to(src)).replace(/^export /gm, "").replace(/export async function/g, "async function");
  return new Function(...Object.keys(args), body + `\nreturn { ${names} };`)(...Object.values(args));
};
const { GENS } = load("../frontend/src/util.js", "export const fmt", s => s.indexOf("\n};", s.indexOf("export const GENS")) + 3, "GENS");
const { KINDS } = load("../frontend/src/ChartExercise.jsx", "const BARS", s => s.indexOf("export default function"), "KINDS",
  { fmt: x => String(x), pick: a => a[0], rnd: lo => lo, TOUCH: false, SMOOTH: "auto", nextOutcome: () => "C" });
const fail = m => { console.error("FAIL: " + m); process.exit(1); };
for (const l of LESSONS) {
  if (l.id === "path" && (l.hook || l.slot)) fail("the first lesson stays plain");
  if (Array.isArray(l.hook) || Array.isArray(l.slot)) fail(`${l.id}: one hook and one slot at most`);
  const h = l.hook;
  if (h && (!h.q || !h.why || h.o?.length < 2 || h.o.length > 4 || h.o[h.a] === undefined)) fail(`${l.id}: hook shape`);
  const s = l.slot;
  if (!s) continue;
  const sections = (l.body.match(/<h3/g) || []).length;
  if (!(s.after >= 1 && s.after <= sections)) fail(`${l.id}: slot must come after the intro (after 1..${sections})`);
  const [type, arg] = s.w.split(":");
  const ok = type === "scen" ? SCENARIOS.some(x => x.lesson === l.id) : type === "chart" ? !!KINDS[arg] : type === "calc" ? !!GENS[arg] : type === "luck" || (type === "sandbox" && !!PRESETS[arg]);
  if (!ok) fail(`${l.id}: slot ${s.w} doesn't resolve`);
}
// post-quiz tool buttons go to real pages and never read as "go trade"
const routes = new Set([...fs.readFileSync(new URL("../frontend/src/main.jsx", import.meta.url), "utf8").matchAll(/path="(\/[^"*]*)"/g)].map(m => m[1]));
for (const l of LESSONS) if (l.tool !== undefined) {
  if (!Array.isArray(l.tool) || l.tool.length !== 2 || !routes.has(l.tool[0])) fail(`${l.id}: tool ${JSON.stringify(l.tool)} isn't a known page`);
  if (/go trade/i.test(l.tool[1])) fail(`${l.id}: tool label must not say "go trade"`);
}
if (LESSONS.filter(l => l.tool).length < 2) fail("sizing and plan should hand over a tool");
console.log("ok");
