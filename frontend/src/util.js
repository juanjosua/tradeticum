import { createContext, useContext, useState } from "react";
import { exitEdited, recordAnswer } from "./gates.js";

export const Auth = createContext(null);
export const useAuth = () => useContext(Auth);

// One learner, no accounts: progress lives in localStorage.
const read = (k, d) => { try { return JSON.parse(localStorage.getItem("tt_" + k)) ?? d; } catch { return d; } };
export const save = (k, v) => { localStorage.setItem("tt_" + k, JSON.stringify(v)); if (ACTIVE.has(k)) bumpToday(); schedulePush(); };
// ---- daily activity: any learning action counts toward today's goal and the streak
const ACTIVE = new Set(["quiz", "drill", "trades", "skips", "practice", "chartex", "journal", "exam", "cards", "daily"]);
export const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
function bumpToday() { const a = read("activity", {}), d = today(); a[d] = (a[d] || 0) + 1; localStorage.setItem("tt_activity", JSON.stringify(a)); }
// consecutive active days ending today (or yesterday, so the streak survives until you've had the chance to practise today)
export function streak(a) {
  const d = new Date(); let n = 0;
  const key = () => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  if (!a[key()]) d.setDate(d.getDate() - 1);
  while (a[key()]) { n++; d.setDate(d.getDate() - 1); }
  return n;
}
export const DAILY_GOAL = 10;

// ---- account sync: localStorage stays the working copy; when logged in the whole blob is mirrored to the server.
const KEYS = ["quiz", "drill", "trades", "skips", "calc", "practice", "chartex", "journal", "activity", "exam", "notes", "missed", "cards", "reviews", "daily", "sim", "deleted", "mastery"];
// ready: this device has pulled and merged the server copy since it started, so its pushes can't overwrite newer work from another device
export const sync = { user: null, ready: false };
const snapshot = () => Object.fromEntries(KEYS.map(k => [k, read(k, null)]).filter(([, v]) => v !== null));
export const applyProgress = p => KEYS.forEach(k => p?.[k] !== undefined && localStorage.setItem("tt_" + k, JSON.stringify(p[k])));
const tradeKey = t => t.id ?? JSON.stringify(t);
// Combines this device's copy (a) with the server's (b) when they may differ: on login, and when this device has unsynced changes.
// Where the same item differs, a (this device, where the latest change was made) wins.
export function mergeProgress(a = {}, b = {}) {
  const cxN = c => (c?.n ?? 0) + (c?.calls?.n ?? 0); // predict calls live outside n but must survive sync
  const quiz = { ...a.quiz };
  Object.entries(b.quiz || {}).forEach(([k, v]) => quiz[k] = Math.max(quiz[k] ?? 0, v));
  const seen = new Set((a.trades || []).map(tradeKey));
  return {
    quiz,
    drill: (a.drill?.n ?? 0) >= (b.drill?.n ?? 0) ? a.drill : b.drill,
    trades: [...(a.trades || []), ...(b.trades || []).filter(t => !seen.has(tradeKey(t)))],
    skips: [...(a.skips || []), ...(b.skips || []).filter(s => !(a.skips || []).some(x => x.id === s.id))],
    calc: b.calc ?? a.calc,
    sim: b.sim ?? a.sim,
    // a trade restored on this device leaves "deleted" even if the server still lists it there
    deleted: [...(a.deleted || []).map(d => ({ ...d, dup: d.dup || (b.deleted || []).some(x => x.id === d.id && x.dup) })), ...(b.deleted || []).filter(d => !(a.deleted || []).some(x => x.id === d.id) && !(a.journal || []).some(x => x.id === d.id))],
    activity: Object.fromEntries([...new Set([...Object.keys(a.activity || {}), ...Object.keys(b.activity || {})])].map(k => [k, Math.max(a.activity?.[k] || 0, b.activity?.[k] || 0)])),
    notes: Object.fromEntries([...new Set([...Object.keys(a.notes || {}), ...Object.keys(b.notes || {})])].map(k => [k, (a.notes?.[k] || "").length >= (b.notes?.[k] || "").length ? a.notes?.[k] || "" : b.notes[k]])),
    cards: { ...b.cards, ...Object.fromEntries(Object.entries(a.cards || {}).filter(([k, v]) => !b.cards?.[k] || v.box >= b.cards[k].box)) },
    reviews: Object.fromEntries([...new Set([...Object.keys(a.reviews || {}), ...Object.keys(b.reviews || {})])].map(k => [k, (a.reviews?.[k] || "").length >= (b.reviews?.[k] || "").length ? a.reviews?.[k] || "" : b.reviews[k]])),
    daily: Object.fromEntries([...new Set([...Object.keys(a.daily || {}), ...Object.keys(b.daily || {})])].map(k => [k, { ...b.daily?.[k], ...a.daily?.[k] }])),
    missed: [...new Set([...(a.missed || []), ...(b.missed || [])])],
    mastery: { first: { ...b.mastery?.first, ...a.mastery?.first },
      q: Object.fromEntries([...new Set([...Object.keys(a.mastery?.q || {}), ...Object.keys(b.mastery?.q || {})])].map(k => { const x = a.mastery?.q?.[k], y = b.mastery?.q?.[k]; return [k, !y || (x && x[0] >= y[0]) ? x : y]; })) },
    exam: (a.exam?.best ?? -1) >= (b.exam?.best ?? -1) ? a.exam : b.exam,
    chartex: cxN(a.chartex) >= cxN(b.chartex) ? a.chartex : b.chartex,
    // a trade deleted on this device stays deleted even if the server still has it
    journal: [...(a.journal || []), ...(b.journal || []).filter(j => !(a.journal || []).some(x => x.id === j.id) && !(a.deleted || []).some(x => x.id === j.id))],
    practice: Object.fromEntries([...new Set([...Object.keys(a.practice || {}), ...Object.keys(b.practice || {})])]
      .map(k => [k, [...new Set([...(a.practice?.[k] || []), ...(b.practice?.[k] || [])])]])),
  };
}
let timer;
function schedulePush() {
  localStorage.setItem("tt_dirty", "1"); // even logged out or offline: the next pull merges instead of overwriting
  if (!sync.user || !sync.ready) return;
  clearTimeout(timer);
  timer = setTimeout(pushNow, 1000);
}
// tt_dirty stays set until the server has the latest copy, so changes made offline aren't lost to the server copy on the next load.
export const pushNow = () => { clearTimeout(timer); timer = null; localStorage.setItem("tt_dirty", "1");
  if (!sync.ready) return Promise.resolve(null); // not merged with the server yet: the next successful pull pushes
  const body = JSON.stringify(snapshot());
  // keepalive lets the push finish while the page closes, but browsers refuse keepalive bodies over 64 KB
  return fetch("/api/progress", { method: "PUT", keepalive: body.length < 60000, headers: { "Content-Type": "application/json" }, body })
    .then(r => {
      if (r.ok) { localStorage.removeItem("tt_dirty"); localStorage.setItem("tt_synced", Date.now()); } else if (r.status === 401) dispatchEvent(new Event("tt-logout"));
      if (r.status === 429 && !timer) timer = setTimeout(pushNow, 60000); // the server allows 60 saves per 5 minutes
      syncFail(r.ok || r.status === 401 ? null : r.status === 413 ? "large" : r.status === 429 ? "rate" : r.status); return r; })
    .catch(() => syncFail("offline")); };
// Last push failure, for the banner in main.jsx: null, "offline", "large", "rate" or an HTTP status.
export const syncState = { fail: null };
export const syncFail = f => { syncState.fail = f; dispatchEvent(new Event("tt-sync")); };
// "3 h ago", for the sync note and the account page
export const lastSynced = () => { const t = +localStorage.getItem("tt_synced"), m = Math.round((Date.now() - t) / 60000);
  return !t ? "never" : m < 1 ? "just now" : m < 60 ? `${m} min ago` : m < 2880 ? `${Math.round(m / 60)} h ago` : `${Math.round(m / 1440)} days ago`; };
export const isDirty = () => localStorage.getItem("tt_dirty") === "1";
addEventListener("pagehide", () => { if (timer) { clearTimeout(timer); pushNow(); } });
export const clearLocal = () => { [...KEYS, "dirty", "synced", "examdraft", "quizdraft", "journaldraft"].forEach(k => localStorage.removeItem("tt_" + k)); };
export const localProgress = snapshot;
// fetch, but a network failure says what happened instead of the browser's raw "Failed to fetch" / "Load failed"
const reach = (url, opts, what) => fetch(url, opts).catch(() => {
  throw new Error(navigator.onLine ? "Couldn't reach Tradeticum. Check your connection and try again." : `You're offline — ${what} needs a connection. Your progress is saved on this device.`);
});
export async function api(path, body) {
  const r = await reach("/api/" + path, body === undefined ? {} : { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }, "this");
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(typeof j.detail === "string" ? j.detail : r.status === 422 && /^(login|register)$/.test(path) ? "Check the username (3–30 letters, numbers, . _ -) and password (8+ characters)." : r.status === 422 ? "Check the values you entered." : "Something went wrong — try again.");
  return j;
}
// Setter also takes a function of the CURRENT stored value, so several components sharing one store don't overwrite each other.
export function useStore(k, d) {
  const [v, setV] = useState(() => read(k, d));
  return [v, nv => { if (typeof nv === "function") nv = nv(read(k, d)); save(k, nv); setV(nv); }];
}
// Number from user input: accepts "1,5" (comma decimal, common in Indonesia), "1,000.5", "1.000,5", "$12", "5%", "−1".
export function num(x) {
  let s = String(x ?? "").replace(/[$%\s]/g, "").replace(/−/g, "-");
  if (s.includes(",") && s.includes(".")) s = s.lastIndexOf(",") > s.lastIndexOf(".") ? s.replace(/\./g, "").replace(",", ".") : s.replace(/,/g, "");
  else if (/^-?\d{1,3}(,\d{3})+$/.test(s)) s = s.replace(/,/g, ""); // shortcut: "1,500" reads as 1500, not 1.5
  else s = s.replace(",", ".");
  return s === "" ? NaN : Number(s);
}
// The one "is my edge real?" test used everywhere: mean R, its standard error, and proven = 100+ trades with mean − 2·SE > 0.
export function edgeStats(rs) {
  const n = rs.length; if (!n) return null;
  const mean = rs.reduce((a, b) => a + b, 0) / n;
  const sd = n > 1 ? Math.sqrt(rs.reduce((a, r) => a + (r - mean) ** 2, 0) / (n - 1)) : 0, se = n > 1 ? sd / Math.sqrt(n) : Infinity;
  let peak = 0, eq = 0, maxDD = 0; for (const r of rs) { eq += r; peak = Math.max(peak, eq); maxDD = Math.max(maxDD, peak - eq); }
  return { n, mean, sd, se, low: mean - 2 * se, maxDD, proven: n >= 100 && mean - 2 * se > 0 };
}
// Colour for an expectancy: green only when proven (100+ trades, band above 0), red once the whole ±2 SE band is below 0.
export const verdict = e => !e ? "" : e.proven ? "good" : e.n > 1 && e.mean + 2 * e.se < 0 ? "bad" : "";
export const PROOF = "100+ trades and expectancy − 2 standard errors above 0";
export { read };
// Install as an app: Chrome/Edge/Android fire beforeinstallprompt (kept for the Home button); iPhone needs Share > Add to Home Screen.
export const install = { prompt: null };
addEventListener("beforeinstallprompt", e => { e.preventDefault(); install.prompt = e; dispatchEvent(new Event("tt-install")); });
addEventListener("appinstalled", () => { install.prompt = null; localStorage.setItem("tt_hideinstall", "1"); dispatchEvent(new Event("tt-install")); });
// Touch screen (phone, tablet): charts don't pan or zoom under a finger, prompts say "tap", trainer levels wait for a confirm.
export const SMOOTH = typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
// Scroll an element to the top of the screen; a layout change mid-scroll (a chart loading) cancels smooth scrolling, so finish the jump after.
export const goTo = el => { if (!el) return; el.scrollIntoView({ behavior: SMOOTH, block: "start" }); setTimeout(() => Math.abs(el.getBoundingClientRect().top) > 40 && el.scrollIntoView({ block: "start" }), 800); };
export const TOUCH = typeof matchMedia !== "undefined" && matchMedia("(pointer: coarse)").matches;
export const tapWords = s => (TOUCH && s ? s.replace(/\bClick/g, "Tap").replace(/\bclick/g, "tap") : s);
// Record a right/wrong answer for a quiz question, scenario or flashcard (see recordAnswer in gates.js).
export function answer(key, ok) { const r = recordAnswer(read("mastery", {}), read("missed", []), key, ok); save("mastery", r.mastery); save("missed", r.missed); }

export const PASS = 0.8;
let candlesP; // historical candles, fetched once per visit
export const loadCandles = () => (candlesP ??= fetch("/data/candles.json").then(r => { if (!r.ok) throw new Error("data"); return r.json(); })
  .catch(e => { candlesP = null; throw e; })); // forget a failed load so "New chart" can retry
export const fmt = (x, d = 2) => Number(x).toLocaleString("en-US", { maximumFractionDigits: d });
export const pick = a => a[Math.floor(Math.random() * a.length)];
export const rnd = (lo, hi, step = 1) => lo + step * Math.floor(Math.random() * ((hi - lo) / step + 1));
export const lessonDone = (quiz, id) => (quiz[id] ?? 0) >= PASS;

export async function askAI(path, body) {
  const r = await reach("/api/" + path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }, "the AI");
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.detail || "AI is unavailable right now.");
  return j.answer;
}

// Endless generated risk-math questions.
export const GENS = {
  size: () => { const acc = pick([500, 1000, 2000, 5000, 10000]), r = pick([0.5, 1, 2]), e = rnd(20, 400), s = +(e * (1 - rnd(2, 8) / 100)).toFixed(2);
    const ans = acc * r / 100 / (e - s);
    return { q: `Account $${fmt(acc)}, risk ${r}%. Long at $${e}, stop $${s}. Position size in coins?`, ans, unit: "coins", how: `Risk $${fmt(acc * r / 100)} ÷ distance $${fmt(e - s)} = ${fmt(ans, 4)} coins.` }; },
  posval: () => { const risk = pick([10, 20, 25, 50, 100]), sp = pick([0.5, 1, 1.5, 2, 2.5, 4, 5]);
    const ans = risk / (sp / 100);
    return { q: `You risk $${risk}. Stop is ${sp}% from entry. Position value in $?`, ans, unit: "$", how: `$${risk} ÷ ${sp / 100} = $${fmt(ans)}.` }; },
  breakeven: () => { const rr = pick([1, 1.5, 2, 2.5, 3, 4]); const ans = 100 / (1 + rr);
    return { q: `Reward-to-risk ${rr}:1. Break-even win rate in %?`, ans, unit: "%", how: `1 ÷ (1 + ${rr}) = ${fmt(ans, 1)}%.` }; },
  expectancy: () => { const w = rnd(30, 65), aw = pick([1, 1.5, 2, 2.5, 3]); const ans = w / 100 * aw - (1 - w / 100);
    return { q: `Win rate ${w}%, average win +${aw}R, losses −1R. Expectancy in R per trade?`, ans, unit: "R", how: `${w / 100}×${aw} − ${fmt(1 - w / 100)}×1 = ${fmt(ans, 3)}R.` }; },
  liq: () => { const L = pick([2, 3, 5, 10, 20, 25, 50]), e = rnd(50, 500), side = pick(["long", "short"]);
    const ans = side === "long" ? e * (1 - 1 / L + 0.005) : e * (1 + 1 / L - 0.005);
    return { q: `Isolated ${L}× ${side} from $${e}, maintenance margin 0.5%. Approx. liquidation price?`, ans, unit: "$", how: `${e} × (1 ${side === "long" ? "−" : "+"} 1/${L} ${side === "long" ? "+" : "−"} 0.005) = $${fmt(ans)}.` }; },
  recovery: () => { const loss = pick([10, 20, 25, 30, 40, 50, 60, 75]); const ans = loss / (100 - loss) * 100;
    return { q: `Your account is down ${loss}%. Gain in % needed to get back to even?`, ans, unit: "%", how: `${loss} ÷ (100 − ${loss}) = ${fmt(ans, 1)}%.` }; },
  rmult: () => { const e = rnd(50, 300), d = rnd(2, 10), side = pick(["long", "short"]), mult = pick([-1, 0.5, 1.5, 2, 3]);
    const s = side === "long" ? e - d : e + d, x = side === "long" ? e + mult * d : e - mult * d;
    return { q: `${side} at $${e}, stop $${s}. You exit at $${x}. Result in R?`, ans: mult, unit: "R", how: `Move ${fmt(side === "long" ? x - e : e - x)} ÷ risk ${d} = ${mult}R.` }; },
  // tol: accepted relative error (default 2%)
  funding: () => { const r = pick([0.005, 0.01, 0.02, 0.03, 0.05]); const ans = r * 3 * 365;
    return { q: `Funding is ${r}% every 8 hours. Approximate annual cost in % for a long holding all year?`, ans, unit: "%", how: `${r}% × 3 × 365 = ${fmt(ans, 2)}%.` }; },
  basis: () => { const spot = rnd(50, 110) * 1000, prem = pick([1, 1.5, 2, 3, 4]), days = pick([30, 60, 90, 120, 180]); const fut = spot * (1 + prem / 100); const ans = prem * 365 / days;
    return { q: `Spot $${fmt(spot)}, future $${fmt(fut)}, ${days} days to expiry. Annualised basis in %?`, ans, unit: "%", how: `${prem}% × 365 ÷ ${days} = ${fmt(ans, 1)}%.` }; },
  kelly: () => { const w = pick([40, 45, 50, 55, 60]), r = pick([1.5, 2, 2.5, 3]); const ans = (w / 100 - (1 - w / 100) / r) * 100;
    return { q: `Win rate ${w}%, average win ÷ average loss = ${r}. Full Kelly fraction in %?`, ans, unit: "%", how: `${w / 100} − ${fmt(1 - w / 100)} ÷ ${r} = ${fmt(ans, 1)}%. Pros use a quarter of this or less.` }; },
  streak: () => { const n = pick([50, 100, 200, 500]), wr = pick([35, 40, 45, 50, 55]); const q = 1 - wr / 100, ans = Math.log(n * wr / 100) / Math.log(1 / q); // Schilling's longest-run estimate
    return { q: `Win rate ${wr}%. Roughly the longest losing streak to expect in ${n} trades?`, ans, unit: "losses", tol: 0.12, how: `ln(${n} × ${fmt(1 - q)}) ÷ ln(1 ÷ ${fmt(q)}) ≈ ${fmt(ans, 1)}; ±2 either way is normal luck.` }; },
  atrsize: () => { const risk = pick([10, 20, 25, 50, 100]), atr = pick([0.8, 1.5, 2, 3.2, 4.5, 120, 250]), k = pick([1.5, 2, 3]); const ans = risk / (k * atr);
    return { q: `Risk $${risk}, stop = ${k} × ATR, ATR = ${atr}. Position size in coins?`, ans, unit: "coins", how: `$${risk} ÷ (${k} × ${atr}) = ${fmt(ans, 4)} coins.` }; },
  fees: () => { const fee = pick([0.02, 0.04, 0.05, 0.075, 0.1]), n = pick([20, 50, 100, 200]); const ans = fee * 2 * n;
    return { q: `Fee ${fee}% per side, ${n} round trips. Total fees as % of one position's size?`, ans, unit: "%", how: `${fee}% × 2 × ${n} = ${fmt(ans, 2)}%.` }; },
  feeshare: () => { const sp = pick([0.3, 0.5, 0.8, 1, 2, 3]), fee = pick([0.05, 0.1]); const ans = fee * 2 / sp * 100;
    return { q: `Stop is ${sp}% from entry; fees are ${fee}% per side (market in and out). Fees as % of your risk?`, ans, unit: "%", how: `${fee * 2}% ÷ ${sp}% = ${fmt(ans, 1)}% of the risk.` }; },
  rr: () => { const e = rnd(20, 300), d = rnd(2, 10), m = pick([1, 1.5, 2, 2.5, 3, 4]), side = pick(["long", "short"]);
    const s = side === "long" ? e - d : e + d, t = side === "long" ? e + m * d : e - m * d;
    return { q: `${side} at ${e}, stop ${s}, target ${t}. Reward-to-risk?`, ans: m, unit: ": 1", how: `${m * d} ÷ ${d} = ${m}.` }; },
  profitfactor: () => { const gp = rnd(10, 60) * 100, gl = rnd(10, 50) * 100; const ans = gp / gl;
    return { q: `Gross profit $${fmt(gp)}, gross loss $${fmt(gl)}. Profit factor?`, ans, unit: "", how: `${fmt(gp)} ÷ ${fmt(gl)} = ${fmt(ans, 2)}.` }; },
  stderr: () => { const sd = pick([1, 1.2, 1.5, 2, 2.5]), n = pick([25, 49, 100, 144, 400]); const ans = sd / Math.sqrt(n);
    return { q: `Your trades have a standard deviation of ${sd}R. After ${n} trades, standard error of your expectancy in R?`, ans, unit: "R", how: `${sd} ÷ √${n} = ${fmt(ans, 3)}R. The true expectancy is roughly within ±${fmt(2 * ans, 2)}R of what you measured.` }; },
  fdv: () => { const circ = pick([5, 10, 15, 20, 30, 45]), max = 100; const ans = 100 - circ;
    return { q: `A token has ${circ}M tokens circulating out of ${max}M max supply. What % of supply is still to come?`, ans, unit: "%", how: `(${max} − ${circ}) ÷ ${max} = ${ans}%.` }; },
  mcap: () => { const price = pick([0.002, 0.05, 0.4, 2.5, 12]), supply = pick([100, 500, 2000, 10000]); const ans = price * supply;
    return { q: `Price $${price}, circulating supply ${fmt(supply)} million tokens. Market cap in $ millions?`, ans, unit: "$M", how: `$${price} × ${fmt(supply)}M = $${fmt(ans, 2)}M.` }; },
  annvol: () => { const d = pick([1.5, 2, 2.5, 3, 4, 5]); const ans = d * Math.sqrt(365);
    return { q: `Daily returns have a standard deviation of ${d}%. Annualised volatility in % (crypto trades 365 days)?`, ans, unit: "%", how: `${d}% × √365 ≈ ${fmt(ans, 1)}%.` }; },
};

// Unbiased shuffle (sort(() => Math.random() - 0.5) is not: items tend to stay near where they started).
export const shuffle = a => a.map(x => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map(p => p[1]);

// Journal: practice = chart trainer, paper = live market without money, real = real money. Old entries have no mode.
export const modeOf = t => t.mode || (/\(practice\)/.test(t.coin) ? "practice" : "paper");
// R multiple after fees; null while the trade is open or the numbers are incomplete
export function tradeR(t) {
  const e = num(t.entry), s = num(t.stop0 ?? t.stop), x = num(t.exit), dir = t.side === "short" ? -1 : 1; // R from the initial stop: moving a stop later can't shrink a loss
  if (!e || !s || t.exit === "" || isNaN(x) || (e - s) * dir <= 0) return null;
  const risk = (e - s) * dir, feeR = t.size ? (num(t.fees) || 0) / (risk * num(t.size)) : 0;
  return (x - e) * dir / risk - feeR;
}
// Risk as % of the account, from the initial stop. null without size and account size (can't be checked).
export function riskPct(t) {
  const e = num(t.entry), s = num(t.stop0 ?? t.stop), q = num(t.size), a = num(t.account);
  return e && s && q > 0 && a > 0 ? Math.abs(e - s) * q / a * 100 : null;
}
// Journal trades that count toward milestones: closed, and paper or real (not trainer copies)
export const journalRows = j => j.map(t => ({ id: t.id, mode: modeOf(t), r: tradeR(t), coin: t.coin, setup: t.setup, date: t.date, open: t.exit === "" || t.exit == null, exitEdited: exitEdited(t) }));
export const deletedRows = d => d.map(t => ({ id: t.id, mode: modeOf(t), r: tradeR(t), dup: !!t.dup }));
export const liveClosed = j => j.filter(t => modeOf(t) !== "practice" && tradeR(t) !== null).length;
// One look for every lightweight-charts chart; candle colours are meaning-only (up/down), never reward.
const GRID = "rgba(15,27,53,.07)", EDGE = "#dbe6f2";
export const CHART = { autoSize: true, layout: { background: { color: "#ffffff" }, textColor: "#51607a" },
  grid: { vertLines: { color: GRID }, horzLines: { color: GRID } }, rightPriceScale: { borderColor: EDGE },
  crosshair: { vertLine: { color: "#b9c7d9", labelBackgroundColor: "#51607a" }, horzLine: { color: "#b9c7d9", labelBackgroundColor: "#51607a" } },
  localization: { timeFormatter: () => "" } };
export const CANDLE = { upColor: "#10b981", downColor: "#ef4444", wickUpColor: "#10b981", wickDownColor: "#ef4444", borderVisible: false };
