// Self-check for util.verdict: the one colour rule for expectancy (Home tile, EdgeGate, journal groups). Run: node tests/test_verdict.mjs
import fs from "fs";
const src = fs.readFileSync(new URL("../frontend/src/util.js", import.meta.url), "utf8");
const body = src.slice(src.indexOf("export function edgeStats("), src.indexOf("export const PROOF")).replace(/^export /gm, "");
const { edgeStats, verdict } = new Function(body + "; return { edgeStats, verdict };")();
const fail = m => { console.error("FAIL", m); process.exit(1); };
const rs = (n, mean, w) => Array.from({ length: n }, (_, i) => mean + (i % 2 ? w : -w)); // alternating spread around mean
const is = (got, want, m) => { if (got !== want) fail(`${m}: got "${got}", want "${want}"`); };
is(verdict(edgeStats([])), "", "no trades");
is(verdict(edgeStats([2])), "", "one lucky +2R trade stays neutral");
is(verdict(edgeStats(rs(30, -1, 0.3))), "bad", "whole band below zero is red, even under 100 trades");
is(verdict(edgeStats(rs(99, 0.5, 0.3))), "", "band above zero but only 99 trades is not proven");
is(verdict(edgeStats(rs(100, 0.5, 0.3))), "good", "100 trades with band above zero is green");
is(verdict(edgeStats(rs(100, 0.05, 2))), "", "band straddling zero stays neutral");
console.log("ok");
