// Shared risk maths for the Calculator and the lesson sandboxes, so the two can't drift apart.
export const MMR = 0.005; // maintenance margin rate assumed for majors (real exchanges use tiers)
export const sizeTrade = (acc, riskPct, entry, stop) => {
  const riskUsd = acc * riskPct / 100, size = riskUsd / Math.abs(entry - stop);
  return { riskUsd, size, value: size * entry };
};
// First-order isolated-margin liquidation. null when mmr >= 1/lev: liquidation at or beyond entry, i.e. instant.
export const liqPrice = (entry, lev, long, mmr = MMR) =>
  mmr >= 1 / lev ? null : long ? entry * (1 - 1 / lev + mmr) : entry * (1 + 1 / lev - mmr);
export const liqFirst = (liq, stop, long) => liq === null || (long ? liq >= stop : liq <= stop); // null (instant liquidation) counts as first
