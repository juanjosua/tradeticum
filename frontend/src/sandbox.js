// Lesson sandboxes: tap the controls, see the consequence, then read the formula. Pure, so node tests can run compute().
// compute(v) returns { headline: {label, value} | {warn: [bold, rest]}, extra?, tiles: [[value, label]], ruler: {entry, stop, liq?, liqText?, lo?}, note, caption, math }
import { MMR, sizeTrade, liqPrice, liqFirst } from "./risk.js";
const usd = (x, d = 2) => "$" + Number(x).toLocaleString("en-US", { minimumFractionDigits: d && !Number.isInteger(x) && x < 1000 ? d : 0, maximumFractionDigits: d }); // $90.50, $1,000
const num = (x, d) => Number(x).toLocaleString("en-US", { maximumFractionDigits: d });
const INSTANT = "at or beyond entry (instant liquidation)";
const lossLine = loss => ({ label: "Loss if your stop is hit", value: usd(loss) });

export const PRESETS = {
  leverage: {
    intro: "Try it: change leverage and stop",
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
        headline: first ? { warn: [`Liquidated ${liq === null ? liqText : "at about " + liqText}, before your stop at ${usd(stopPrice)}.`,
          `A normal wick closes you out before your idea is proven wrong, and you lose the whole ${usd(margin)} margin plus a liquidation fee. On cross margin the rest of your account is at risk too.`] } : lossLine(riskUsd),
        extra: lev === 100 ? "100× is what some exchanges allow, not what you should use." : "",
        tiles: [[usd(value), "position value"], [usd(margin), "margin locked"],
          [liq === null ? "instant" : liqText, liq !== null && liq < 1 ? "liquidation: price would have to nearly vanish" : "liquidation (approx.)"]],
        ruler: { entry, stop: stopPrice, liq, liqText, lo: entry * 0.89 },
        note: "Liq. = where the exchange force-closes you. Approximate: real exchanges add fees and tiered maintenance margin (0.5% assumed).",
        math: [`Size = ${usd(riskUsd)} ÷ (${usd(entry)} × ${stop}%) = ${num(size, 2)} coins → ${usd(value)} position.`,
          `Margin = ${usd(value)} ÷ ${lev}× = ${usd(margin)}.`,
          `Liq ≈ ${usd(entry)} × (1 − 1/${lev} + ${mmr * 100}%) ${liq === null ? "→ " + INSTANT : "= " + liqText}.`],
        caption: first
          ? `Your planned loss is still ${usd(riskUsd)}, but at ${lev}× liquidation sits inside your stop. Lower the leverage until liquidation is beyond the stop.`
          : `1% rule: the loss stays ${usd(riskUsd)} (1% of ${usd(acc)}) at every leverage; leverage only changed the margin.`,
      };
    },
  },
  sizing: {
    intro: "Try it: change the stop and the risk",
    controls: [{ key: "stop", label: "Stop distance", steps: [0.25, 0.5, 1, 2, 5], unit: "%" }, { key: "risk", label: "Risk per trade", steps: [0.5, 1, 2], unit: "%" }],
    start: { stop: 1, risk: 1 },
    // the lesson's own example: $1,000 account, long BTC at $60,000
    compute({ stop, risk }) {
      const acc = 1000, entry = 60000, stopPrice = entry * (1 - stop / 100);
      const { riskUsd, size, value } = sizeTrade(acc, risk, entry, stopPrice), lev = Math.ceil(value / acc - 1e-9);
      const streak = r => Math.round((1 - (1 - r / 100) ** 10) * 100);
      return {
        loss: riskUsd, value, size, lev, entry, stopPrice,
        headline: lossLine(riskUsd),
        tiles: [[num(size, 5) + " BTC", "position size"], [usd(value), "position value"],
          value > acc ? [`≈ ${lev}×`, "leverage needed to open it"] : ["none", "leverage needed: it fits your account"]],
        ruler: { entry, stop: stopPrice },
        note: "",
        math: [`Size = ${usd(riskUsd)} ÷ (${usd(entry)} × ${stop}%) = ${num(size, 5)} BTC → ${usd(value)} position.`,
          `If the stop is hit: ${num(size, 5)} × ${usd(entry - stopPrice)} = ${usd(riskUsd)}.`],
        caption: (value > acc
          ? `This position is worth ${usd(value)}, more than your ${usd(acc)} account, so it only fits with at least ${lev}× leverage. The loss at the stop is still ${usd(riskUsd)}.`
          : `Tighter stop, bigger position; wider stop, smaller position. The loss at the stop stays ${usd(riskUsd)}.`)
          + (risk > 1 ? ` Above the 1% rule: 10 losses in a row at ${risk}% cost about ${streak(risk)}% of the account, versus about ${streak(1)}% at 1%.` : ""),
      };
    },
  },
  volsizing: {
    intro: "Try it: change the stop and the market",
    controls: [{ key: "k", label: "Stop size", steps: [1, 1.5, 2, 3], unit: "× ATR" }, { key: "atr", label: "Market", steps: [2, 6], labels: ["Calm (ATR $2)", "Wild (ATR $6)"] }],
    start: { k: 2, atr: 2 },
    // $1,000 account, 1% risk, long a coin at $100; ATR = how far price typically moves per candle
    compute({ k, atr }) {
      const acc = 1000, risk = 1, entry = 100, dist = k * atr, stopPrice = entry - dist;
      const { riskUsd, size, value } = sizeTrade(acc, risk, entry, stopPrice);
      return {
        loss: riskUsd, value, size, entry, stopPrice,
        headline: lossLine(riskUsd),
        tiles: [[usd(dist), `stop distance (${num(dist / entry * 100, 1)}% of price)`], [num(size, 2) + " coins", "position size"], [usd(value), "position value"]],
        ruler: { entry, stop: stopPrice },
        note: "",
        math: [`Stop = ${k} × ${usd(atr)} = ${usd(dist)} → ${usd(stopPrice)}.`, `Size = ${usd(riskUsd)} ÷ ${usd(dist)} = ${num(size, 2)} coins → ${usd(value)} position.`],
        caption: (atr === 6
          ? `Wild market: ATR is 3× bigger, so the stop is 3× further and the position 3× smaller. Same ${usd(riskUsd)} at risk.`
          : `Calm market: a tighter stop allows a bigger position, still ${usd(riskUsd)} at risk.`)
          + (k === 1 ? " A 1×ATR stop sits inside normal noise: ordinary wiggles will stop you out often." : ""),
      };
    },
  },
};
