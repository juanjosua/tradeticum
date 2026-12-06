// Self-check for util.num (user-typed numbers, incl. Indonesian comma decimals). Run: node tests/test_num.mjs
import fs from "fs";
const src = fs.readFileSync(new URL("../frontend/src/util.js", import.meta.url), "utf8");
const body = src.slice(src.indexOf("export function num("), src.indexOf("export { read }")).replace(/^export /gm, "");
const num = new Function(body + "\nreturn num;")();
const cases = [["1,5", 1.5], ["1.5", 1.5], ["1,000", 1000], ["1,000.5", 1000.5], ["1.000,5", 1000.5], ["$12", 12], ["5 %", 5], ["−1", -1], ["-0,25", -0.25], ["0", 0]];
for (const [s, want] of cases) if (num(s) !== want) throw new Error(`num(${JSON.stringify(s)}) = ${num(s)}, want ${want}`);
for (const s of ["", "abc", "1.2.3", "12abc"]) if (!Number.isNaN(num(s))) throw new Error(`num(${JSON.stringify(s)}) should be NaN`);
console.log("ok");
