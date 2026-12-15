// Self-check for "Luck or skill?": the skilled trader really has +0.15R and the others 0R. Run: node tests/test_luck.mjs
import fs from "fs";
import { LUCK, rOf } from "../frontend/src/luck.js";
const src = fs.readFileSync(new URL("../frontend/src/Simulator.jsx", import.meta.url), "utf8");
const { simulate } = new Function(src.slice(src.indexOf("export function simulate"), src.indexOf("export default function")).replace(/^export /gm, "") + "\nreturn { simulate };")();
const fail = m => { console.error("FAIL: " + m); process.exit(1); };
// rOf undoes simulate exactly
const r = rOf([1, 1.02, 1.0098], 0.01);
if (Math.abs(r[0] - 2) > 1e-9 || Math.abs(r[1] + 1) > 1e-9) fail("rOf round trip " + r);
const meanR = win => { const rs = simulate({ win, rr: LUCK.rr, risk: LUCK.risk, trades: LUCK.max, fee: LUCK.fee }, 100).curves.flatMap(c => rOf(c, LUCK.risk)); return rs.reduce((a, b) => a + b, 0) / rs.length; };
const sk = meanR(LUCK.skilled), z = meanR(LUCK.zero); // 40 000 trades each: standard error about 0.007R
if (Math.abs(sk - 0.15) > 0.03) fail("skilled mean " + sk);
if (Math.abs(z) > 0.03) fail("zero-edge mean " + z);
console.log("ok");
