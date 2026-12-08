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
