// Pure trade simulation for the chart trainer (no React, so tests can import it).
export const FEE = 0.0005, MAKER = 0.0002, FILLWAIT = 10, SLIP = 0.1; // taker / maker fee per side, candles a limit may wait, stop slippage in ATR

// s: { side, type: "market" | "limit", entry, stop, target (null = none), manage: "fixed" | "be" | "trail" }
// Returns { unfilled, bars } or { exit, why, bars, r, path } where path[i] is the stop in force after candle i.
export function simulate(future, atr, s) {
  const L = s.side === "long", dir = L ? 1 : -1, R = Math.abs(s.entry - s.stop), path = [];
  let filled = s.type !== "limit", stop = s.stop;
  const result = (exit, why, bars, makerExit) => {
    const fees = s.entry * (s.type === "limit" ? MAKER : FEE) + exit * (makerExit ? MAKER : FEE);
    return { exit, why, bars, path, r: ((exit - s.entry) * dir - fees) / R };
  };
  const stopFill = k => (L ? Math.min(stop, k.open) : Math.max(stop, k.open)) - dir * SLIP * atr; // gaps fill at the open, plus slippage
  for (let j = 0; j < future.length; j++) {
    const k = future[j], hitS = L ? k.low <= stop : k.high >= stop;
    if (!filled) {
      if (j >= FILLWAIT) return { unfilled: true, bars: j, path };
      if (!(L ? k.low <= s.entry : k.high >= s.entry)) { path.push(null); continue; }
      filled = true;
      if (hitS) return result(stopFill({ open: s.entry }), "stop (same candle as the fill)", j + 1); // pessimistic: unknown order inside the candle
      path.push(stop); continue;
    }
    const hitT = s.target != null && (L ? k.high >= s.target : k.low <= s.target);
    if (hitS) return result(stopFill(k), stop !== s.stop ? (s.manage === "trail" ? "trailing stop" : "break-even stop") : hitT ? "stop (both hit in one candle — counted as stop)" : "stop", j + 1);
    if (hitT) return result(s.target, "target", j + 1, true);
    // manage after the candle closes, so a moved stop only applies from the next candle (no look-ahead)
    if (s.manage === "be" && ((L ? k.high : k.low) - s.entry) * dir >= R) stop = L ? Math.max(stop, s.entry) : Math.min(stop, s.entry);
    if (s.manage === "trail") stop = L ? Math.max(stop, k.high - 2 * atr) : Math.min(stop, k.low + 2 * atr);
    path.push(stop);
  }
  return filled ? result(future.at(-1).close, "time limit", future.length) : { unfilled: true, bars: future.length, path };
}

// Coin-flip benchmark: the same risk management from the last close, long and short averaged.
// If your R isn't better than this, your direction calls add nothing.
export function randomSide(future, atr, entry, s) {
  const R = Math.abs(s.entry - s.stop), T = s.target == null ? null : Math.abs(s.target - s.entry);
  const one = side => { const d = side === "long" ? 1 : -1;
    return simulate(future, atr, { side, type: "market", entry, stop: entry - d * R, target: T == null ? null : entry + d * T, manage: s.manage }).r; };
  return (one("long") + one("short")) / 2;
}

// Was skipping right? A standard 1.5 ATR stop / 2R target trade either way would have lost or gone nowhere.
export function goodSkip(future, atr, entry) {
  const std = side => { const d = side === "long" ? 1 : -1;
    return simulate(future, atr, { side, type: "market", entry, stop: entry - d * 1.5 * atr, target: entry + d * 3 * atr, manage: "fixed" }).r; };
  return std("long") <= 0 && std("short") <= 0;
}
// Traded charts carry the same flag (gs), so skips can be compared with a base rate. Needs 30+ of each; trades from before gs aren't counted.
export function skipSkill(skips, trades) {
  const tr = trades.filter(t => t.gs != null), ns = skips.length, nt = tr.length;
  if (ns < 30 || nt < 30) return null;
  const skip = skips.filter(x => x.good).length / ns, traded = tr.filter(t => t.gs).length / nt;
  const band = 2 * Math.sqrt(skip * (1 - skip) / ns + traded * (1 - traded) / nt), diff = skip - traded;
  return { skip, traded, ns, nt, diff, band, clear: Math.abs(diff) > band };
}
// "Start a new sample": archived records keep only what the earlier-samples line and the skip comparison need (progress syncs under 1 MB)
const nextArch = cur => Math.max(0, ...cur.map(x => x.arch || 0)) + 1;
export const archiveTrades = cur => { const a = nextArch(cur); return cur.map(({ id, r, arch, gs }) => ({ id, r, arch: arch || a, gs })); };
export const archiveSkips = cur => { const a = nextArch(cur); return cur.map(({ id, good, arch }) => ({ id, good, arch: arch || a })); };

// Higher-timeframe candles built only from candles up to the entry, so the last one is still forming (no look-ahead).
const TF = { "1h": ["4h", 14400], "4h": ["1d", 86400], "1d": ["1w", 604800] };
export function higherTF(raw, i0, tf, k) {
  if (!TF[tf]) return null;
  const [name, sec] = TF[tf], out = [];
  const bucket = t => sec === 604800 ? t - ((Math.floor(t / 86400) + 3) % 7) * 86400 - (t % 86400) : Math.floor(t / sec) * sec; // weeks start Monday
  for (const [t, o, h, l, c, v = 0] of raw.slice(Math.max(0, i0 - 900), i0 + 1)) {
    const b = bucket(t), last = out.at(-1);
    if (last && last.time === b) { last.high = Math.max(last.high, h * k); last.low = Math.min(last.low, l * k); last.close = c * k; last.value += v; }
    else out.push({ time: b, open: o * k, high: h * k, low: l * k, close: c * k, value: v });
  }
  return { name, rows: out.slice(-90) };
}

// Higher-timeframe trend at the entry: last close vs its EMA50. null when there is too little history to say.
export function htfTrend(rows) {
  if (!rows || rows.length < 50) return null;
  const k = 2 / 51; let e = rows[0].close;
  for (const r of rows) e = r.close * k + e * (1 - k);
  return rows.at(-1).close > e ? "up" : "down";
}

// Rule-based coach: judges the decision (stop, room, fees, trend), never the outcome. At most 3 notes, each tied to a lesson.
export function coach({ side, stopAtr, plannedRR, feeR, withHtf, htfName }) {
  const n = (x, d = 1) => +x.toFixed(d), notes = [];
  if (stopAtr < 1) notes.push({ msg: `Your stop was ${n(stopAtr)} ATR from entry — inside normal noise, so ordinary wicks can hit it.`, lesson: "indicators", title: "Indicators: ATR" });
  if (plannedRR != null && plannedRR < 2) notes.push({ msg: `Your target was ${n(plannedRR)}R away. At that reward you must win over ${Math.round(100 / (1 + plannedRR))}% of trades just to break even.`, lesson: "expectancy", title: "Expectancy" });
  if (withHtf === false) notes.push({ msg: `You went ${side} against the ${htfName} trend (its price was ${side === "long" ? "below" : "above"} its EMA50).`, lesson: "mtf", title: "Multiple timeframes" });
  if (feeR > 0.15) notes.push({ msg: `Fees cost about ${n(feeR, 2)}R — with a tight stop, fees take a big share of the risk.`, lesson: "execution", title: "Execution" });
  return notes.slice(0, 3);
}
// Decision quality × result in one sentence. A break-even exit (fees only, r ≥ −0.05R) is not a loss.
export function quadrant(r, notes, plannedRR) {
  const loss = r < -0.05, n = notes.length;
  if (!n) return loss ? `Good process, normal loss: losses like this are part of any plan ${plannedRR == null ? "that lets winners run" : "with a 2R target"}. Judge the next one the same way.`
    : "Good process, good outcome: judge the next one the same way.";
  return loss ? "Warnings and a loss: fix the warnings first." : `Won with ${n} warning${n > 1 ? "s" : ""}: the win doesn't make ${n > 1 ? "them" : "it"} safe.`;
}

// Results grouped by one property at a time. Only groups of 10+ trades are returned; under 30 is still mostly noise.
const EXIT = t => !t.why || t.why === "time limit" ? "Time limit" : t.why === "target" ? "Target" : /trailing|break-even/.test(t.why) ? "Moved stop" : "Stop";
const DIMS = [
  ["Direction", t => (t.side === "short" ? "Short" : "Long")],
  ["Entry", t => (t.type === "limit" ? "Limit" : "Market")], // trades from before limit orders existed were all market
  ["Stop management", t => ({ be: "Break-even", trail: "Trailing" })[t.manage] || "Fixed stop"],
  ["Stop size", t => (t.stopAtr == null ? null : t.stopAtr < 1 ? "Under 1 ATR" : t.stopAtr <= 2 ? "1–2 ATR" : "Over 2 ATR")],
  ["Higher timeframe", t => (t.withHtf == null ? null : t.withHtf ? "With its trend" : "Against its trend")],
  ["Regime", t => t.regime ?? null],
  ["Timeframe", t => t.tf ?? null],
  ["Coin", t => t.coin ?? null],
  ["Exit", EXIT],
];
// Market condition at entry, from the visible candles only. Trend: Kaufman efficiency ratio of the last 50 closes
// (net move ÷ total path) at 0.2 or more (about 30% of the charts). Volatility: last 14 candles' average range vs the whole visible chart's.
export function regime(past) {
  if (!past || past.length < 51) return null;
  const c = past.slice(-51).map(r => r.close), path = c.slice(1).reduce((s, x, i) => s + Math.abs(x - c[i]), 0);
  const er = path ? Math.abs(c.at(-1) - c[0]) / path : 0;
  const rng = rs => rs.reduce((s, r) => s + r.high - r.low, 0) / rs.length;
  return `${er >= 0.2 ? "Trend" : "Range"} · ${rng(past.slice(-14)) >= rng(past) ? "high" : "low"} volatility`;
}
// The whole profit comes from one regime while every other regime with 10+ trades loses: the edge may be the market, not you.
export function oneRegime(groups) {
  const rows = groups.find(d => d.dim === "Regime")?.rows || [];
  const win = rows.filter(r => r.exp > 0);
  return rows.length >= 2 && win.length === 1 ? { hi: win[0], lo: rows.filter(r => r !== win[0]) } : null;
}
export function breakdown(trades, min = 10) {
  return DIMS.map(([dim, key]) => {
    const g = {};
    for (const t of trades) { const k = key(t); if (k != null) (g[k] ||= []).push(t.r); }
    const rows = Object.entries(g).filter(([, rs]) => rs.length >= min)
      .map(([label, rs]) => ({ label, n: rs.length, win: rs.filter(r => r > 0).length / rs.length, exp: rs.reduce((a, b) => a + b, 0) / rs.length, total: rs.reduce((a, b) => a + b, 0), rs }));
    return { dim, rows };
  }).filter(d => d.rows.length);
}
// The biggest gap in expectancy between two groups of the same kind (both 10+ trades), for one plain-language line.
// Exit reason is skipped: targets always beat stops, so that gap says nothing about decisions.
export function biggestGap(groups) {
  let best = null;
  for (const d of groups) if (d.dim !== "Exit" && d.dim !== "Coin") for (const a of d.rows) for (const b of d.rows) if (a.exp - b.exp > (best?.gap ?? 0)) best = { dim: d.dim, hi: a, lo: b, gap: a.exp - b.exp };
  return best;
}
