import { useEffect, useRef, useState } from "react";
import { createChart } from "lightweight-charts";
import { loadCandles, pick, rnd, fmt, useStore, num, tapWords, TOUCH, SMOOTH } from "./util.js";
import { nextOutcome, baseRates } from "./outcome.js";

// Auto-checked exercises on real historical charts (coin and date hidden, prices rescaled to start near 100).
const BARS = 90;

// ---------- maths on candles ----------
const tr = (r, prev) => Math.max(r.high - r.low, Math.abs(r.high - prev.close), Math.abs(r.low - prev.close));
const atr = (rows, end = rows.length - 1, n = 14) => { let s = 0; for (let i = end - n + 1; i <= end; i++) s += tr(rows[i], rows[i - 1]); return s / n; };
const ema = (rows, n) => { const k = 2 / (n + 1); let e = rows[0].close; return rows.map(r => (e = r.close * k + e * (1 - k))); };
function rsi(rows, n = 14) {
  let g = 0, l = 0;
  for (let i = 1; i <= n; i++) { const d = rows[i].close - rows[i - 1].close; d > 0 ? (g += d) : (l -= d); }
  g /= n; l /= n;
  const out = Array(n + 1).fill(null);
  out[n] = 100 - 100 / (1 + g / (l || 1e-9));
  for (let i = n + 1; i < rows.length; i++) {
    const d = rows[i].close - rows[i - 1].close;
    g = (g * (n - 1) + Math.max(d, 0)) / n; l = (l * (n - 1) + Math.max(-d, 0)) / n;
    out.push(100 - 100 / (1 + g / (l || 1e-9)));
  }
  return out;
}
// most recent pivot (k bars lower/higher on each side), ignoring the last k bars which can't be confirmed yet
function lastPivot(rows, type, k = 3) {
  for (let i = rows.length - 1 - k; i >= k; i--) {
    const v = type === "low" ? rows[i].low : rows[i].high;
    let ok = true;
    for (let j = i - k; j <= i + k && ok; j++) if (j !== i) ok = type === "low" ? rows[j].low > v : rows[j].high < v;
    if (ok) return i;
  }
  return -1;
}
const argmax = (rows, f) => rows.reduce((b, r, i) => (f(r) > f(rows[b]) ? i : b), 0);

// ---------- exercise kinds ----------
// make(rows, target) returns the exercise (or null to try another chart). mode: choice | candle | price | stopsize | plan
const KINDS = {
  // predict: freeze the last candle, the learner calls it, then the hidden next candles play. Never graded right/wrong.
  next: { mode: "predict", title: "What happens next?", future: 10, zoom: 35,
    options: ["Up more than 1 ATR", "Down more than 1 ATR", "Stays within ±1 ATR"],
    make: () => ({ prompt: "The last candle is frozen. Where will price close 10 candles from now? Make your call, then watch them play out." }) },
  trend: { mode: "choice", title: "Read the trend", options: ["Uptrend", "Downtrend", "Range"],
    prompt: "Look at the last ~60 candles. Is this market trending up, trending down, or ranging?",
    make(rows, t) {
      const s = rows.slice(-60), a = atr(rows), net = (s.at(-1).close - s[0].close) / a;
      const path = s.slice(1).reduce((x, r, i) => x + Math.abs(r.close - s[i].close), 0), er = Math.abs(s.at(-1).close - s[0].close) / path;
      const cls = net > 4 && er > 0.25 ? 0 : net < -4 && er > 0.25 ? 1 : Math.abs(net) < 1.5 && er < 0.12 ? 2 : -1;
      if (cls !== t) return null;
      return { answer: cls, explain: `Over the last 60 candles price moved ${fmt(net, 1)} ATR net, and ${fmt(er * 100, 0)}% of its travel was in one direction. ${["Higher highs and higher lows — an uptrend.", "Lower highs and lower lows — a downtrend.", "Lots of movement, little net progress — a range."][cls]}` };
    } },
  divergence: { mode: "choice", title: "RSI divergence", rsi: true, options: ["Bearish divergence", "Bullish divergence", "No divergence"],
    prompt: "Compare the two marked swings on price with RSI (bottom pane) at the same candles. What do you see?",
    make(rows, t) {
      const r = rsi(rows), a = atr(rows), type = t === 0 ? "high" : t === 1 ? "low" : pick(["high", "low"]);
      const i2 = lastPivot(rows, type), i1 = i2 > 0 ? lastPivot(rows.slice(0, i2 - 2), type) : -1;
      if (i1 < 20 || i2 < rows.length - 15 || i2 - i1 < 5) return null;
      const p = type === "high" ? x => rows[x].high : x => rows[x].low, dp = (p(i2) - p(i1)) / a, dr = r[i2] - r[i1];
      const up = type === "high" ? 1 : -1; // higher high / lower low = price extending the move
      let cls;
      if (dp * up > 0.2 && dr * up < -3) cls = type === "high" ? 0 : 1; // price extends, RSI fails to
      else if (dp * up > 0.2 && dr * up > 3) cls = 2; // RSI confirms the move
      else return null;
      if (cls !== t) return null;
      const word = type === "high" ? ["higher high", "lower high"] : ["lower low", "higher low"];
      return { answer: cls, marks: [i1, i2].map(i => ({ i, below: type === "low" })), zoom: Math.max(30, rows.length - i1 + 8),
        explain: `Price made a ${word[0]} (${fmt(p(i1), 2)} → ${fmt(p(i2), 2)}) while RSI went ${fmt(r[i1], 0)} → ${fmt(r[i2], 0)}. ${
          cls === 0 ? `RSI made a ${word[1]}: buying momentum is fading — a warning for longs, not a short signal on its own. Wait for structure to break.`
          : cls === 1 ? `RSI made a ${word[1]}: selling momentum is fading — a warning for shorts. A long still needs a break of structure and a stop under the low.`
          : "RSI confirmed the move with a new extreme of its own: momentum agrees with price, so no divergence."}` };
    } },
  hiddendiv: { mode: "choice", title: "Hidden divergence", rsi: true, options: ["Hidden bullish divergence", "Hidden bearish divergence", "No divergence"],
    prompt: "Compare the two marked pullback swings on price with RSI at the same candles. Is there a hidden divergence?",
    make(rows, t) {
      const r = rsi(rows), a = atr(rows), type = t === 0 ? "low" : t === 1 ? "high" : pick(["high", "low"]);
      const i2 = lastPivot(rows, type), i1 = i2 > 0 ? lastPivot(rows.slice(0, i2 - 2), type) : -1;
      if (i1 < 20 || i2 < rows.length - 15 || i2 - i1 < 5) return null;
      const p = type === "high" ? x => rows[x].high : x => rows[x].low, dp = (p(i2) - p(i1)) / a, dr = r[i2] - r[i1];
      const trend = type === "low" ? 1 : -1; // higher low in an uptrend / lower high in a downtrend = trend intact
      if (!(dp * trend > 0.2) || Math.abs(dr) < 3) return null;
      const cls = dr * trend < 0 ? (type === "low" ? 0 : 1) : 2;
      if (cls !== t) return null;
      const pw = type === "low" ? "higher low" : "lower high", rw = dr > 0 ? (type === "low" ? "higher low" : "higher high") : (type === "low" ? "lower low" : "lower high");
      return { answer: cls, marks: [i1, i2].map(i => ({ i, below: type === "low" })), zoom: Math.max(30, rows.length - i1 + 8),
        explain: `Price made a ${pw} (${fmt(p(i1), 2)} → ${fmt(p(i2), 2)}) while RSI made a ${rw} (${fmt(r[i1], 0)} → ${fmt(r[i2], 0)}). ${
          cls === 0 ? "Hidden bullish: the pullback stretched RSI further than price — a continuation clue in an uptrend, best used to time a long at support."
          : cls === 1 ? "Hidden bearish: the bounce pushed RSI higher than price managed — a continuation clue in a downtrend."
          : "RSI moved the same way as price, so there is no hidden divergence — just a normal pullback."}` };
    } },
  regime: { mode: "choice", title: "Volatility regime", options: ["Volatility expanding", "Volatility contracting"],
    prompt: "Compare the size of the recent candles with the rest of the chart. Is volatility expanding or contracting?",
    make(rows, t) {
      const now = atr(rows), base = atr(rows, rows.length - 15, 50);
      const cls = now / base > 1.5 ? 0 : now / base < 0.65 ? 1 : -1;
      if (cls !== t % 2) return null;
      return { answer: cls, explain: `ATR(14) now is ${fmt(now, 2)} versus ${fmt(base, 2)} on average before — ${fmt(now / base, 2)}×. ${cls ? "Contracting volatility often comes before a big move; breakouts get interesting." : "Expanding volatility: widen stops, cut size."}` };
    } },
  rsi: { mode: "choice", title: "Read the RSI", options: ["Overbought (above 70)", "Oversold (below 30)", "Neutral (40–60)"], rsi: true,
    prompt: "The bottom pane shows RSI(14). Where is it on the last candle?",
    make(rows, t) {
      const r = rsi(rows).at(-1), cls = r > 70 ? 0 : r < 30 ? 1 : r >= 40 && r <= 60 ? 2 : -1;
      if (cls !== t) return null;
      return { answer: cls, explain: `RSI is ${fmt(r, 1)}. ${["Overbought is not a sell signal on its own — strong trends stay overbought.", "Oversold is not a buy signal on its own — downtrends stay oversold.", "Neutral momentum: no stretch either way."][cls]}` };
    } },
  emafilter: { mode: "choice", title: "Trend filter", ema: 50, options: ["Above a rising 50 EMA — favour longs", "Below a falling 50 EMA — favour shorts", "Mixed — no clear filter"],
    prompt: "The blue line is the 50 EMA. What does the trend filter say on the last candle?",
    make(rows, t) {
      const e = ema(rows, 50), up = e.at(-1) > e.at(-11), above = rows.at(-1).close > e.at(-1);
      const cls = above && up ? 0 : !above && !up ? 1 : 2;
      if (cls !== t) return null;
      return { answer: cls, explain: `Price is ${above ? "above" : "below"} the 50 EMA, which is ${up ? "rising" : "falling"} over the last 10 candles. ${["A trend follower looks for longs only.", "A trend follower looks for shorts only.", "Price and the average disagree — the filter says stand aside or reduce size."][cls]}` };
    } },
  wick: { mode: "candle", title: "Candle anatomy", prompt: "Click the candle with the longest upper wick.",
    make(rows) { const f = r => r.high - Math.max(r.open, r.close), i = argmax(rows, f);
      return { best: i, accept: j => f(rows[j]) >= 0.9 * f(rows[i]), explain: "A long upper wick means price was pushed up and rejected. It matters most when it forms at resistance." }; } },
  body: { mode: "candle", title: "Candle anatomy", prompt: "Click the candle with the biggest bullish (green) body.",
    make(rows) { const f = r => r.close - r.open, i = argmax(rows, f);
      return { best: i, accept: j => f(rows[j]) >= 0.9 * f(rows[i]), explain: "Big bodies closing near their high show strong buying for that period." }; } },
  volume: { mode: "candle", title: "Volume", volume: true, prompt: "Click the candle with the highest volume (bars at the bottom).",
    make(rows) { const f = r => r.v, i = argmax(rows, f);
      return { best: i, accept: j => f(rows[j]) >= 0.9 * f(rows[i]), explain: "Volume spikes mark where many traders acted — climaxes, breakouts, or capitulation. Check what price did right after." }; } },
  swinglow: { mode: "candle", title: "Market structure", prompt: "Click the most recent swing low (a low with higher lows on both sides).",
    make(rows) { const i = lastPivot(rows, "low"); if (i < 0) return null;
      return { best: i, accept: j => Math.abs(j - i) <= 1, explain: "The most recent swing low is the line in the sand for an uptrend — a long's stop usually goes just below it." }; } },
  swinghigh: { mode: "candle", title: "Market structure", prompt: "Click the most recent swing high (a high with lower highs on both sides).",
    make(rows) { const i = lastPivot(rows, "high"); if (i < 0) return null;
      return { best: i, accept: j => Math.abs(j - i) <= 1, explain: "The most recent swing high is the nearest resistance. A close above it is a break of structure upward." }; } },
  noise: { mode: "choice", title: "Stop vs noise", entryLine: true, zoom: 35, options: ["Inside normal noise — too tight", "Beyond normal noise"],
    prompt: "Long at the last close; the dashed line is the stop. Compare it with the size of normal candles. Is the stop inside the noise?",
    make(rows, t) {
      const e = rows.at(-1).close, a = atr(rows), m = t === 0 ? rnd(2, 5) / 10 : rnd(15, 25) / 10;
      return { answer: t, swing: [[e - m * a, "stop"]], explain: `The stop is ${fmt(m, 1)} ATR below entry (ATR = ${fmt(a, 2)}). ${t === 0 ? "Under ~1 ATR, ordinary wiggles hit it before your idea is tested." : "At ~1.5–2.5 ATR, only a real move against you should reach it — size down to keep the $ risk the same."}` };
    } },
  rr: { mode: "choice", title: "Risk : reward", entryLine: true, zoom: 35, options: ["1 : 1", "2 : 1", "3 : 1"],
    prompt: "Long at the last close with the stop and target shown. What is the reward-to-risk?",
    make(rows, t) {
      const e = rows.at(-1).close, a = atr(rows), stop = e - a, target = e + (t + 1) * a;
      return { answer: t, swing: [[stop, "stop"], [target, "target"]], explain: `(${fmt(target, 2)} − ${fmt(e, 2)}) ÷ (${fmt(e, 2)} − ${fmt(stop, 2)}) = ${t + 1}. Break-even win rate = 1 ÷ (1 + ${t + 1}) = ${fmt(100 / (t + 2), 0)}%.` };
    } },
  ordertype: { mode: "choice", title: "Order type", options: ["Limit order", "Stop (stop-market) order", "Market order"],
    make(rows, t) {
      const c = rows.at(-1).close, s = rows.slice(-40), lo = Math.min(...s.map(r => r.low)), hi = Math.max(...s.map(r => r.high));
      if (lo > c * 0.99 || hi < c * 1.01) return null;
      return { answer: t, swing: t === 0 ? [[lo, "support"]] : t === 1 ? [[hi, "resistance"]] : [],
        prompt: ["You want to buy a pullback to the marked support, below the current price. Which order?",
          "You want to buy only if price breaks above the marked resistance. Which order?",
          "Your setup just triggered on this close and you must be in now, whatever the fill. Which order?"][t],
        explain: ["A limit buy rests below price and fills only at your price or better (maker fee).",
          "A buy stop sits above price and becomes a market order when the level breaks — it catches the breakout but can slip.",
          "A market order fills now at the best available price: certain fill, uncertain price, taker fee."][t] };
    } },
  liq: { mode: "price", title: "Liquidation", entryLine: true,
    make(rows) {
      const e = rows.at(-1).close, room = e - Math.min(...rows.map(r => r.low));
      const opts = [5, 10, 20, 25, 50].filter(n => e / n < room * 0.9 && e / n > room * 0.15); if (!opts.length) return null;
      const n = pick(opts), want = e * (1 - 1 / n);
      return { prompt: `Long at the last close (${fmt(e, 2)}) with ${n}× isolated leverage. Click roughly where it gets liquidated (ignore maintenance margin and fees).`,
        check: p => ({ ok: Math.abs(p - want) <= 0.12 * (e / n), msg: `Liquidation ≈ ${fmt(e, 2)} × (1 − 1/${n}) = ${fmt(want, 2)} — a ${fmt(100 / n, 1)}% drop wipes the margin. Real exchanges liquidate a bit earlier because of maintenance margin, so your stop must sit well above this. You clicked ${fmt(p, 2)}.` }),
        lines: [[want, "#ef4444", "liquidation"]] }; } },
  meanrev: { mode: "price", title: "Range trade", zoom: 62,
    make(rows) {
      const s = rows.slice(-60), a = atr(rows), net = (s.at(-1).close - s[0].close) / a;
      const path = s.slice(1).reduce((x, r, i) => x + Math.abs(r.close - s[i].close), 0), er = Math.abs(s.at(-1).close - s[0].close) / path;
      if (Math.abs(net) > 2 || er > 0.15) return null;
      const lo = Math.min(...s.map(r => r.low)), hi = Math.max(...s.map(r => r.high)), top = lo + 0.25 * (hi - lo);
      return { prompt: "This market is ranging between the marked lines. Click a sensible price for a mean-reversion long.",
        swing: [[lo, "range low"], [hi, "range high"]],
        check: p => ({ ok: p >= lo - 0.3 * a && p <= top, msg: p < lo - 0.3 * a ? `That's below the range — a breakdown, not a bounce. Buy near the low (${fmt(lo, 2)}–${fmt(top, 2)}), stop just under it.` : `Mean-reversion longs belong in the bottom quarter of the range (${fmt(lo, 2)}–${fmt(top, 2)}), with a stop just below the range low and the middle or top as target.${p > top ? " Buying higher gives a poor R:R." : ""} You clicked ${fmt(p, 2)}.` }),
        lines: [[top, "#10b981", "buy zone top"]] }; } },
  sweep: { mode: "candle", title: "Liquidity sweep", prompt: "Click a candle that swept a previous swing low: its wick went under the low, then it closed back above.",
    make(rows) {
      const isSweep = i => { const j = lastPivot(rows.slice(0, i), "low"); return j >= 0 && rows[i].low < rows[j].low && rows[i].close > rows[j].low && rows.slice(j + 1, i).every(r => r.low >= rows[j].low); };
      let best = -1; for (let i = rows.length - 1; i > 10 && best < 0; i--) if (isSweep(i)) best = i;
      if (best < 0) return null;
      return { best, accept: isSweep, lines: [[rows[lastPivot(rows.slice(0, best), "low")].low, "#f5b942", "swept low"]], explain: "Stops sit just under obvious swing lows. A wick through them that closes back above means those stops were filled and buyers absorbed the selling — often a reversal clue, and a reason not to put your stop exactly at the low." }; } },
  stopatr: { mode: "price", title: "ATR stop", entryLine: true,
    make(rows) { const e = rows.at(-1).close, a = atr(rows), want = e - 2 * a;
      return { prompt: `Long entry at the last close (${fmt(e, 2)}). ATR(14) is ${fmt(a, 2)}. Click where a 2 × ATR stop goes.`,
        check: p => ({ ok: Math.abs(p - want) <= 0.35 * a, msg: `A 2 × ATR stop is ${fmt(e, 2)} − 2 × ${fmt(a, 2)} = ${fmt(want, 2)}. You clicked ${fmt(p, 2)}.` }), lines: [[want, "#10b981", "2×ATR"]] }; } },
  fib: { mode: "price", title: "Fibonacci",
    make(rows) {
      const s = rows.length - 60, L = s + argmax(rows.slice(s), r => -r.low), H = L + argmax(rows.slice(L), r => r.high);
      const lo = rows[L].low, hi = rows[H].high, span = Math.max(...rows.map(r => r.high)) - Math.min(...rows.map(r => r.low));
      if (H - L < 5 || H > rows.length - 4 || hi - lo < 0.5 * span) return null; // the swing must dominate the chart to be readable
      const want = hi - 0.618 * (hi - lo);
      return { prompt: `The swing from the marked low (${fmt(lo, 2)}) to the marked high (${fmt(hi, 2)}) is drawn. Click its 61.8% retracement.`,
        swing: [[lo, "swing low"], [hi, "swing high"]],
        check: p => ({ ok: Math.abs(p - want) <= 0.04 * (hi - lo), msg: `61.8% retracement = ${fmt(hi, 2)} − 0.618 × (${fmt(hi, 2)} − ${fmt(lo, 2)}) = ${fmt(want, 2)}. You clicked ${fmt(p, 2)}.` }), lines: [[want, "#f5b942", "61.8%"]] }; } },
  stopsize: { mode: "stopsize", title: "Stop and size", entryLine: true,
    make(rows) {
      const e = rows.at(-1).close, a = atr(rows), i = lastPivot(rows, "low"); if (i < 0) return null;
      const sl = rows[i].low; if (sl >= e - 0.3 * a) return null;
      return { prompt: `Long at the last close (${fmt(e, 2)}). 1) Click a stop just below the most recent swing low. 2) Then size the trade for $10 risk.`, pivot: i,
        checkStop: p => p < sl && p >= sl - 1.5 * a ? { ok: true, msg: `Good stop: below the swing low at ${fmt(sl, 2)}, so normal noise should not hit it.` }
          : { ok: false, msg: p >= sl ? `Too tight: the swing low is at ${fmt(sl, 2)} — a stop above it sits inside normal noise.` : `Too far: more than 1.5 ATR below the swing low (${fmt(sl, 2)}). That wastes size.` },
        entry: e }; } },
  plan: { mode: "plan", title: "Plan the trade", entryLine: true,
    make(rows) {
      const e = rows.at(-1).close, a = atr(rows), i = lastPivot(rows, "low"); if (i < 0) return null;
      const sl = rows[i].low; if (sl >= e - 0.3 * a) return null;
      return { prompt: `Long at the last close (${fmt(e, 2)}). Click a stop below the most recent swing low, then a target at least 2R away.`, pivot: i,
        check: (stop, target) => {
          const r = (target - e) / (e - stop);
          if (!(stop < sl && stop >= sl - 1.5 * a)) return { ok: false, msg: `The stop should sit just below the swing low at ${fmt(sl, 2)} (within 1.5 ATR).` };
          if (r < 1.95) return { ok: false, msg: `Your target is only ${fmt(r, 2)}R. Aim for at least 2R, or skip the trade.` };
          return { ok: true, msg: `Stop below structure, target ${fmt(r, 2)}R. Now check: is there resistance before your target?` };
        }, entry: e }; } },
};

// Seeded run: swap Math.random for a deterministic generator so everyone gets the same chart for the same seed.
function seeded(seed, fn) {
  let a = [...seed].reduce((h, c) => (Math.imul(h ^ c.charCodeAt(0), 2654435761) >>> 0), 1779033703);
  const orig = Math.random;
  Math.random = () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  try { return fn(); } finally { Math.random = orig; }
}
export const seededPick = (seed, list) => seeded(seed, () => list[Math.floor(Math.random() * list.length)]);

function makeExercise(C, kind) {
  const K = KINDS[kind], keys = Object.keys(C), target = K.options ? rnd(0, K.options.length - 1) : 0;
  for (let tries = 0; tries < 600; tries++) {
    // predict kinds take the window as drawn: steering towards a target answer would fake the outcome mix
    const t = K.future ? 0 : tries < 400 ? target : rnd(0, (K.options?.length || 1) - 1); // fall back to any answer if the wanted one is rare
    const raw = C[pick(keys)], i0 = rnd(0, raw.length - BARS - (K.future || 1)), k = 100 / raw[i0][4];
    const n = TOUCH && K.mode === "candle" ? 40 : BARS; // a phone-width chart can't fit 90 tappable candles
    const conv = ([time, o, h, l, c, v]) => ({ time, open: o * k, high: h * k, low: l * k, close: c * k, v });
    const rows = raw.slice(i0, i0 + n).map(conv);
    const ex = K.make(rows, t);
    if (ex && K.future) return { ...ex, rows, future: raw.slice(i0 + n, i0 + n + K.future).map(conv), outcome: nextOutcome(raw, i0 + n - 1), atr: atr(rows) };
    if (ex) return { ...ex, rows };
  }
  return null;
}
let RATES; // base rates for the predict exercise, computed once from the bundled charts
const OUT = { A: "rose more than 1 ATR", B: "fell more than 1 ATR", C: "stayed within ±1 ATR" };
const month = t => new Date(t * 1000).toLocaleString("en-US", { month: "short", year: "numeric", timeZone: "UTC" });

export default function ChartExercise({ kind, onDone, keys, seed, hideNext }) {
  const K = KINDS[kind];
  const box = useRef(), live = useRef({});
  const [ex, setEx] = useState(null);
  const [err, setErr] = useState("");
  const [res, setRes] = useState(null); // {ok, msg}
  const [step, setStep] = useState({}); // stop/target picks and size input for multi-step kinds
  const [size, setSize] = useState("");
  const [pend, setPend] = useState(null); // touch: {j} or {price} tapped but not yet confirmed
  const [score, setScore] = useStore("chartex", { n: 0, ok: 0 });
  const [mine, setMine] = useState(null); // predict: the learner's locked call (A/B/C)
  const resEl = useRef();

  const record = r => { setRes(r); onDone?.(r); setScore(c => { const mine = c.k?.[kind] || [0, 0]; return { n: c.n + 1, ok: c.ok + (r.ok ? 1 : 0), k: { ...c.k, [kind]: [mine[0] + 1, mine[1] + (r.ok ? 1 : 0)] } }; }); live.current.reveal?.(); };
  // predict kinds: lock the call, play the hidden candles, then show the outcome. Kept out of n/ok/k so it never counts as accuracy.
  const call = p => {
    if (mine || res) return;
    setMine(p);
    live.current.play(() => {
      const o = ex.outcome, z = { A: 0, B: 0, C: 0 };
      setScore(c => { const cl = c.calls || { n: 0, out: z, pick: z }; return { ...c, calls: { n: cl.n + 1, out: { ...cl.out, [o]: cl.out[o] + 1 }, pick: { ...cl.pick, [p]: cl.pick[p] + 1 } } }; });
      setRes({ ok: true }); onDone?.({ ok: true });
    });
  };
  const next = () => loadCandles().then(C => {
    if (K.future) RATES ??= baseRates(C, BARS - 1);
    const e = seed ? seeded(seed, () => makeExercise(C, kind)) : makeExercise(C, kind);
    if (!e) throw new Error("no exercise");
    setEx(e); setErr(""); setRes(null); setMine(null); setStep({}); setSize(""); setPend(null);
  }).catch(() => setErr("Could not load this exercise — reload the page to try again."));
  useEffect(() => { next(); }, [kind]);

  useEffect(() => {
    if (!ex) return;
    const chart = createChart(box.current, { autoSize: true, layout: { background: { color: "#0f1b35" }, textColor: "#93a4c3" },
      grid: { vertLines: { color: "#1a2b52" }, horzLines: { color: "#1a2b52" } },
      timeScale: { tickMarkFormatter: () => "", rightOffset: K.future ? 12 : 4, shiftVisibleRangeOnNewBar: !K.future, lockVisibleTimeRangeOnResize: true }, localization: { timeFormatter: () => "" }, handleScroll: false, handleScale: false });
    const series = chart.addCandlestickSeries({ upColor: "#10b981", downColor: "#ef4444", wickUpColor: "#10b981", wickDownColor: "#ef4444", borderVisible: false });
    series.setData(ex.rows);
    const pane = K.rsi ? 0.45 : K.volume ? 0.28 : 0.08;
    series.priceScale().applyOptions({ scaleMargins: { top: 0.08, bottom: pane } });
    if (K.volume) {
      const v = chart.addHistogramSeries({ priceScaleId: "vol", priceFormat: { type: "volume" }, color: "#3b5b9a" });
      chart.priceScale("vol").applyOptions({ scaleMargins: { top: 0.78, bottom: 0 } });
      v.setData(ex.rows.map(r => ({ time: r.time, value: r.v })));
    }
    if (K.rsi) {
      const floor = Math.min(...ex.rows.map(r => r.low)) * 0.97; // the price axis runs into the RSI pane: blank its labels there
      series.applyOptions({ priceFormat: { type: "custom", minMove: 0.01, formatter: v => (v < floor ? "" : v.toFixed(2)) } });
      const r = chart.addLineSeries({ priceScaleId: "rsi", color: "#f5b942", lineWidth: 1.5, priceLineVisible: false, priceFormat: { type: "custom", minMove: 0.1, formatter: v => v.toFixed(1) } });
      chart.priceScale("rsi").applyOptions({ scaleMargins: { top: 0.6, bottom: 0.02 } });
      const vals = rsi(ex.rows);
      r.setData(ex.rows.map((x, i) => ({ time: x.time, value: vals[i] })).filter(x => x.value !== null));
      if (ex.marks) r.setMarkers(ex.marks.map(m => ({ time: ex.rows[m.i].time, position: m.below ? "belowBar" : "aboveBar", color: "#f5b942", shape: "circle" })));
      [70, 30].forEach(lv => r.createPriceLine({ price: lv, color: "#93a4c3", lineStyle: 2, lineWidth: 1, axisLabelVisible: false }));
    }
    if (K.ema) chart.addLineSeries({ color: "#60a5fa", lineWidth: 2, priceLineVisible: false, lastValueVisible: false })
      .setData(ema(ex.rows, K.ema).map((value, i) => ({ time: ex.rows[i].time, value })));
    if (K.entryLine) series.createPriceLine({ price: ex.rows.at(-1).close, color: "#0e93fb", title: "entry" });
    (ex.swing || []).forEach(([p, t]) => series.createPriceLine({ price: p, color: "#93a4c3", lineStyle: 2, title: t }));
    const last = ex.rows.at(-1).close;
    if (K.future) [last + ex.atr, last - ex.atr].forEach(price => series.createPriceLine({ price, color: "#93a4c3", lineStyle: 2, lineWidth: 1, axisLabelVisible: false }));
    // keep every marked line on screen: price lines don't count toward autoscale by themselves; predict: room for 2 ATR either way
    const marked = [...(ex.swing || []).map(x => x[0]), ...(K.future ? [last + 2 * ex.atr, last - 2 * ex.atr] : [])];
    if (marked.length) series.applyOptions({ autoscaleInfoProvider: orig => { const r = orig(); if (r?.priceRange) { r.priceRange.minValue = Math.min(r.priceRange.minValue, ...marked); r.priceRange.maxValue = Math.max(r.priceRange.maxValue, ...marked); } return r; } });
    const base = (ex.marks || []).map(m => ({ time: ex.rows[m.i].time, position: m.below ? "belowBar" : "aboveBar", color: "#f5b942", shape: m.below ? "arrowUp" : "arrowDown" }));
    if (K.future) base.push({ time: ex.rows.at(-1).time, position: "aboveBar", color: "#f5b942", shape: "arrowDown", text: "now" });
    if (base.length) series.setMarkers(base);
    chart.timeScale().fitContent();
    const zoom = ex.zoom || K.zoom;
    if (zoom) chart.timeScale().setVisibleLogicalRange({ from: ex.rows.length - zoom, to: ex.rows.length + (K.future ? 12 : 3) }); // close-up so a 1-ATR stop is readable
    const picks = [];
    const mark = (price, color, title) => picks.push(series.createPriceLine({ price, color, title }));
    Object.assign(live.current, {
      series, mark, base, pendLine: null, pendMarked: false,
      play: done => { // 150 ms a candle; all at once for reduced motion
        if (SMOOTH === "auto") { ex.future.forEach(r => series.update(r)); return done(); }
        let k = 0;
        live.current.tick = setInterval(() => { series.update(ex.future[k++]); if (k === ex.future.length) { clearInterval(live.current.tick); done(); } }, 150);
      },
      reveal: () => {
        (ex.lines || []).forEach(([p, c, t]) => series.createPriceLine({ price: p, color: c, title: t, lineStyle: 2 }));
        const at = ex.best ?? ex.pivot;
        const below = kind === "swinglow" || kind === "sweep" || ex.pivot !== undefined;
        if (at !== undefined) series.setMarkers([{ time: ex.rows[at].time, position: below ? "belowBar" : "aboveBar", color: "#f5b942", shape: below ? "arrowUp" : "arrowDown", text: ex.pivot !== undefined ? "swing low" : "here" }]);
      },
    });
    chart.subscribeClick(p => live.current.onClick?.(p));
    return () => { clearInterval(live.current.tick); chart.remove(); };
  }, [ex]);

  // click handling reads the latest state through a ref
  live.current.onClick = p => {
    if (!ex || res || !p.point) return;
    const price = live.current.series.coordinateToPrice(p.point.y), j = ex.rows.findIndex(r => r.time === p.time);
    if (K.mode === "candle" ? j < 0 : price == null || K.mode === "choice" || (K.mode === "stopsize" && step.stop !== undefined)) return;
    if (TOUCH) return setPend(K.mode === "candle" ? { j } : { price }); // a finger is imprecise: show the pick, count it only on Confirm
    act({ j, price });
  };
  // the pending pick drawn on the chart (touch only)
  const clearPend = () => {
    const L = live.current;
    if (L.pendLine) { L.series.removePriceLine(L.pendLine); L.pendLine = null; }
    if (L.pendMarked) { L.series.setMarkers(L.base); L.pendMarked = false; }
  };
  useEffect(() => {
    const L = live.current;
    if (!L.series) return;
    clearPend();
    if (pend?.price != null) L.pendLine = L.series.createPriceLine({ price: pend.price, color: "#f5b942", lineStyle: 2, title: "?" });
    if (pend?.j != null) { L.series.setMarkers([...L.base, { time: ex.rows[pend.j].time, position: "aboveBar", color: "#f5b942", shape: "arrowDown", text: "?" }].sort((a, b) => a.time - b.time)); L.pendMarked = true; }
  }, [pend, ex]);
  const nudge = d => setPend(q => q.j != null ? { j: Math.min(ex.rows.length - 1, Math.max(0, q.j + d)) } : { price: q.price + d * 0.1 * atr(ex.rows, ex.rows.length - 1) });
  const confirm = () => { const q = pend; clearPend(); setPend(null); act(q); };
  const act = ({ j, price }) => {
    if (K.mode === "candle") {
      record({ ok: ex.accept(j), msg: ex.explain });
    } else if (K.mode === "price") {
      live.current.mark(price, "#93a4c3", "you");
      record(ex.check(price));
    } else if (K.mode === "stopsize" && step.stop === undefined) {
      const c = ex.checkStop(price);
      if (!c.ok) return record(c);
      live.current.mark(price, "#ef4444", "stop");
      setStep({ stop: price, msg: c.msg });
    } else if (K.mode === "plan") {
      if (step.stop === undefined) { if (price >= ex.entry) return; live.current.mark(price, "#ef4444", "stop"); setStep({ stop: price }); }
      else { if (price <= ex.entry) return; live.current.mark(price, "#10b981", "target"); record(ex.check(step.stop, price)); }
    }
  };

  // keyboard: 1/2/3 answer multiple-choice exercises (only where one exercise owns the page, e.g. the gym)
  useEffect(() => {
    if (!keys || !ex || res || mine || !["choice", "predict"].includes(K.mode)) return;
    const h = e => { const i = +e.key - 1; if (!e.ctrlKey && !e.metaKey && !e.altKey && !["INPUT", "TEXTAREA", "SELECT"].includes(e.target.tagName) && i >= 0 && i < K.options.length) K.mode === "predict" ? call("ABC"[i]) : record({ ok: i === ex.answer, msg: ex.explain }); };
    addEventListener("keydown", h);
    return () => removeEventListener("keydown", h);
  }, [keys, ex, res, mine]);
  useEffect(() => { if (res && K.mode === "predict") resEl.current?.scrollIntoView({ behavior: SMOOTH, block: "nearest" }); }, [res]);

  const checkSize = e => {
    e.preventDefault();
    const v = num(size), want = 10 / (ex.entry - step.stop);
    if (isNaN(v)) return;
    record({ ok: Math.abs(v - want) <= want * 0.03, msg: `${step.msg} Size = $10 ÷ (${fmt(ex.entry, 2)} − ${fmt(step.stop, 2)}) = ${fmt(want, 3)} units.` });
  };

  const prompt = tapWords(ex?.prompt || K.prompt);
  return <div className="exercise chartex">
    <p><span className="pill">{K.title}</span> {err || (ex ? prompt : "Loading chart…")}</p>
    <div className={K.rsi ? "exchart tall" : "exchart"} ref={box} />
    {pend && !res && <div className="row pend" style={{ marginTop: ".4rem" }}>
      <span>{pend.j != null ? "Marked candle" : `Price ${fmt(pend.price, 2)}`} — adjust, then confirm.</span>
      <button type="button" className="ghost" onClick={() => nudge(-1)} aria-label={pend.j != null ? "Previous candle" : "Lower"}>{pend.j != null ? "◀" : "▼"}</button>
      <button type="button" className="ghost" onClick={() => nudge(1)} aria-label={pend.j != null ? "Next candle" : "Higher"}>{pend.j != null ? "▶" : "▲"}</button>
      <button type="button" onClick={confirm}>Confirm</button></div>}
    {ex && !res && K.mode === "choice" && <div className="row" style={{ marginTop: ".6rem" }}>
      {K.options.map((o, i) => <button key={o} className="ghost" onClick={() => record({ ok: i === ex.answer, msg: ex.explain })}>{keys && <kbd>{i + 1}</kbd>} {o}</button>)}</div>}
    {ex && !res && K.mode === "stopsize" && step.stop !== undefined && <form className="row" onSubmit={checkSize} style={{ marginTop: ".6rem" }}>
      <span>Stop at {fmt(step.stop, 2)}. Size for $10 risk:</span>
      <input value={size} onChange={e => setSize(e.target.value)} inputMode="decimal" enterKeyHint="go" style={{ maxWidth: 140 }} aria-label="Position size" autoFocus={!TOUCH} />
      <span className="muted">units</span><button>Check</button></form>}
    {ex && !res && K.mode === "plan" && <p className="muted">{tapWords(step.stop === undefined ? "Click below the entry line for your stop." : `Stop ${fmt(step.stop, 2)} set — now click your target above the entry.`)}</p>}
    {ex && K.mode === "predict" && <>
      <p className="muted">Dashed lines: 1 ATR above and below the frozen close.</p>
      {RATES && <p className="muted">Across our charts ({month(RATES.span[0])} – {month(RATES.span[1])}, a mostly falling market), 10 candles later price was up more than 1 ATR {fmt(RATES.A, 0)}%, down more than 1 ATR {fmt(RATES.B, 0)}% and within ±1 ATR {fmt(RATES.C, 0)}% of the time.</p>}
      <div className="calls">{K.options.map((o, i) => { const p = "ABC"[i]; return <button key={p} className={mine === p ? "" : "ghost"} disabled={!!mine} aria-pressed={mine === p} onClick={() => call(p)}>{keys && <kbd>{i + 1}</kbd>} <b>{p}</b> {o}</button>; })}</div>
    </>}
    <div aria-live="polite">{K.mode === "predict"
      ? mine && (res ? <p ref={resEl}>Your call: {K.options["ABC".indexOf(mine)].replace(/^./, c => c.toLowerCase())}. Outcome: {OUT[ex.outcome]}.{score.calls?.n >= 20 && ` Always answering C would have scored ${fmt(score.calls.out.C / score.calls.n * 100, 0)}% on the charts you've seen.`}</p> : <p className="muted">Revealing…</p>)
      : res && <p><b className={res.ok ? "good" : "bad"}>{res.ok ? "Correct." : "Not quite."}</b> {res.msg}</p>}</div>
    {(res || err) && !seed && !hideNext && <button onClick={next}>New chart</button>}
  </div>;
}

export const CHART_KINDS = Object.keys(KINDS);
