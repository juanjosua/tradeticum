import { createContext, useContext, useState } from "react";

export const Auth = createContext(null);
export const useAuth = () => useContext(Auth);

// One learner, no accounts: progress lives in localStorage.
const read = (k, d) => { try { return JSON.parse(localStorage.getItem("tt_" + k)) ?? d; } catch { return d; } };
export const save = (k, v) => { localStorage.setItem("tt_" + k, JSON.stringify(v)); schedulePush(); };

// ---- account sync: localStorage stays the working copy; when logged in the whole blob is mirrored to the server.
const KEYS = ["quiz", "drill", "trades", "calc"];
export const sync = { user: null };
const snapshot = () => Object.fromEntries(KEYS.map(k => [k, read(k, null)]).filter(([, v]) => v !== null));
export const applyProgress = p => KEYS.forEach(k => p?.[k] !== undefined && localStorage.setItem("tt_" + k, JSON.stringify(p[k])));
const tradeKey = t => t.id ?? JSON.stringify(t);
// Used once when a device logs in, so progress made before logging in is kept on both sides.
export function mergeProgress(a = {}, b = {}) {
  const quiz = { ...a.quiz };
  Object.entries(b.quiz || {}).forEach(([k, v]) => quiz[k] = Math.max(quiz[k] ?? 0, v));
  const seen = new Set((a.trades || []).map(tradeKey));
  return {
    quiz,
    drill: (a.drill?.n ?? 0) >= (b.drill?.n ?? 0) ? a.drill : b.drill,
    trades: [...(a.trades || []), ...(b.trades || []).filter(t => !seen.has(tradeKey(t)))],
    calc: b.calc ?? a.calc,
  };
}
let timer;
function schedulePush() {
  if (!sync.user) return;
  clearTimeout(timer);
  timer = setTimeout(pushNow, 1000);
}
export const pushNow = () => { timer = null; return fetch("/api/progress", { method: "PUT", keepalive: true, headers: { "Content-Type": "application/json" }, body: JSON.stringify(snapshot()) }); };
addEventListener("pagehide", () => { if (timer) { clearTimeout(timer); pushNow(); } });
export const clearLocal = () => KEYS.forEach(k => localStorage.removeItem("tt_" + k));
export const localProgress = snapshot;
export async function api(path, body) {
  const r = await fetch("/api/" + path, body === undefined ? {} : { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(typeof j.detail === "string" ? j.detail : "Check the username (3–30 letters, numbers, . _ -) and password (8+ characters).");
  return j;
}
export function useStore(k, d) {
  const [v, setV] = useState(() => read(k, d));
  return [v, nv => { save(k, nv); setV(nv); }];
}
export { read };

export const PASS = 0.8;
export const fmt = (x, d = 2) => Number(x).toLocaleString("en-US", { maximumFractionDigits: d });
export const pick = a => a[Math.floor(Math.random() * a.length)];
export const rnd = (lo, hi, step = 1) => lo + step * Math.floor(Math.random() * ((hi - lo) / step + 1));
export const lessonDone = (quiz, id) => (quiz[id] ?? 0) >= PASS;

export async function askAI(path, body) {
  const r = await fetch("/api/" + path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.detail || "AI is unavailable right now.");
  return j.answer;
}

// Endless generated risk-math questions.
export const DRILLS = [
  () => { const acc = pick([500, 1000, 2000, 5000, 10000]), r = pick([0.5, 1, 2]), e = rnd(20, 400), s = +(e * (1 - rnd(2, 8) / 100)).toFixed(2);
    const ans = acc * r / 100 / (e - s);
    return { q: `Account $${fmt(acc)}, risk ${r}%. Long at $${e}, stop $${s}. Position size in coins?`, ans, unit: "coins", how: `Risk $${fmt(acc * r / 100)} ÷ distance $${fmt(e - s)} = ${fmt(ans, 4)} coins.` }; },
  () => { const risk = pick([10, 20, 25, 50, 100]), sp = pick([0.5, 1, 1.5, 2, 2.5, 4, 5]);
    const ans = risk / (sp / 100);
    return { q: `You risk $${risk}. Stop is ${sp}% from entry. Position value in $?`, ans, unit: "$", how: `$${risk} ÷ ${sp / 100} = $${fmt(ans)}.` }; },
  () => { const rr = pick([1, 1.5, 2, 2.5, 3, 4]); const ans = 100 / (1 + rr);
    return { q: `Reward-to-risk ${rr}:1. Break-even win rate in %?`, ans, unit: "%", how: `1 ÷ (1 + ${rr}) = ${fmt(ans, 1)}%.` }; },
  () => { const w = rnd(30, 65), aw = pick([1, 1.5, 2, 2.5, 3]); const ans = w / 100 * aw - (1 - w / 100);
    return { q: `Win rate ${w}%, average win +${aw}R, losses −1R. Expectancy in R per trade?`, ans, unit: "R", how: `${w / 100}×${aw} − ${fmt(1 - w / 100)}×1 = ${fmt(ans, 3)}R.` }; },
  () => { const L = pick([2, 3, 5, 10, 20, 25, 50]), e = rnd(50, 500), side = pick(["long", "short"]);
    const ans = side === "long" ? e * (1 - 1 / L + 0.005) : e * (1 + 1 / L - 0.005);
    return { q: `Isolated ${L}× ${side} from $${e}, maintenance margin 0.5%. Approx. liquidation price?`, ans, unit: "$", how: `${e} × (1 ${side === "long" ? "−" : "+"} 1/${L} ${side === "long" ? "+" : "−"} 0.005) = $${fmt(ans)}.` }; },
  () => { const loss = pick([10, 20, 25, 30, 40, 50, 60, 75]); const ans = loss / (100 - loss) * 100;
    return { q: `Your account is down ${loss}%. Gain in % needed to get back to even?`, ans, unit: "%", how: `${loss} ÷ (100 − ${loss}) = ${fmt(ans, 1)}%.` }; },
  () => { const e = rnd(50, 300), d = rnd(2, 10), side = pick(["long", "short"]), mult = pick([-1, 0.5, 1.5, 2, 3]);
    const s = side === "long" ? e - d : e + d, x = side === "long" ? e + mult * d : e - mult * d;
    return { q: `${side} at $${e}, stop $${s}. You exit at $${x}. Result in R?`, ans: mult, unit: "R", how: `Move ${fmt(side === "long" ? x - e : e - x)} ÷ risk ${d} = ${mult}R.` }; },
];
