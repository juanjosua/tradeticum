// Lesson sandboxes: tap the controls, see the consequence, then read the formula. Pure, so node tests can run compute().
import { MMR, sizeTrade, liqPrice, liqFirst } from "./risk.js";
const usd = (x, d = 2) => "$" + Number(x).toLocaleString("en-US", { minimumFractionDigits: d && !Number.isInteger(x) && x < 1000 ? d : 0, maximumFractionDigits: d }); // $90.50, $1,000
const INSTANT = "at or beyond entry (instant liquidation)";

export const PRESETS = {
  leverage: {
    controls: [{ key: "lev", label: "Leverage", steps: [1, 3, 10, 25, 50, 100], unit: "×" }, { key: "stop", label: "Stop distance", steps: [1, 3, 5], unit: "%" }],
    start: { lev: 1, stop: 1 },
    // fixed trade, the lesson's own example: $1,000 account, 1% risk, long from $100
    compute({ lev, stop }, mmr = MMR) {
      const acc = 1000, risk = 1, entry = 100, stopPrice = entry * (1 - stop / 100);
      const { riskUsd, size, value } = sizeTrade(acc, risk, entry, stopPrice), margin = value / lev;
      const liq = liqPrice(entry, lev, true, mmr), first = liqFirst(liq, stopPrice, true);
      const liqText = liq === null ? INSTANT : usd(liq);
      return {
        loss: riskUsd, value, margin, liq, first, stopPrice, entry, liqText,
        math: [`Size = ${usd(riskUsd)} ÷ (${usd(entry)} × ${stop}%) = ${usd(size, 2).slice(1)} coins → ${usd(value)} position.`,
          `Margin = ${usd(value)} ÷ ${lev}× = ${usd(margin)}.`,
          `Liq ≈ ${usd(entry)} × (1 − 1/${lev} + ${mmr * 100}%) ${liq === null ? "→ " + INSTANT : "= " + liqText}.`],
        caption: first
          ? `Your planned loss is still ${usd(riskUsd)}, but at ${lev}× liquidation sits inside your stop. Lower the leverage until liquidation is beyond the stop.`
          : `1% rule: the loss stays ${usd(riskUsd)} (1% of ${usd(acc)}) at every leverage; leverage only changed the margin.`,
      };
    },
  },
};
