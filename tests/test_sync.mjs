// Self-check for merging this device's progress with the server copy. Run: node tests/test_sync.mjs
// util.js imports React and touches browser globals, so stub just enough to load it.
const store = {};
globalThis.localStorage = { getItem: k => store[k] ?? null, setItem: (k, v) => (store[k] = String(v)), removeItem: k => delete store[k] };
globalThis.addEventListener = () => {};
const { mergeProgress } = await import("../frontend/src/util.js");
const ok = (c, m) => { if (!c) { console.error("FAIL:", m); process.exit(1); } };
const T = (id, exit) => ({ id, coin: "BTC", entry: "100", stop: "95", exit });

// a trade closed on this device keeps that version, not the server's open one
let m = mergeProgress({ journal: [T("a", "110")] }, { journal: [T("a", ""), T("b", "")] });
ok(m.journal.find(t => t.id === "a").exit === "110", "local edit wins");
ok(m.journal.some(t => t.id === "b"), "server-only trade kept");
// a trade deleted on this device stays deleted
m = mergeProgress({ journal: [], deleted: [{ ...T("a", "90"), deletedOn: "2026-12-01" }] }, { journal: [T("a", "90")], deleted: [] });
ok(!m.journal.some(t => t.id === "a") && m.deleted.length === 1, "local delete wins");
// a trade restored on this device leaves "deleted"
m = mergeProgress({ journal: [T("a", "90")], deleted: [] }, { journal: [], deleted: [{ ...T("a", "90"), deletedOn: "2026-12-01" }] });
ok(m.journal.some(t => t.id === "a") && !m.deleted.some(t => t.id === "a"), "local restore wins");
// a trade deleted on the server and never touched here stays deleted there too
m = mergeProgress({ journal: [], deleted: [] }, { journal: [], deleted: [{ ...T("c", "90"), deletedOn: "2026-12-01" }] });
ok(m.deleted.some(t => t.id === "c"), "server delete kept");
// quiz scores and activity take the best of both
m = mergeProgress({ quiz: { x: 0.6 }, activity: { d1: 3 } }, { quiz: { x: 0.8, y: 1 }, activity: { d1: 5, d2: 1 } });
ok(m.quiz.x === 0.8 && m.quiz.y === 1 && m.activity.d1 === 5 && m.activity.d2 === 1, "max of both");
// a locked "Predict first" answer rides in practice and survives a merge from either side; this device's pick comes first
m = mergeProgress({ practice: { "hook:x": [2] } }, { practice: { "hook:x": [0], y: [1] } });
ok(m.practice["hook:x"][0] === 2 && m.practice.y[0] === 1, "hook kept, local first");
m = mergeProgress({ practice: {} }, { practice: { "hook:x": [0] } });
ok(m.practice["hook:x"][0] === 0, "hook from server kept");
console.log("ok");
