// "Luck or skill?": one trader with a real edge, three without. Expectancy = win × rr − (1 − win) − fee.
export const LUCK = { risk: 0.01, rr: 2, fee: 0.05, skilled: 0.40, zero: 0.35, max: 400, steps: [50, 100, 200, 400] }; // +0.15R and 0R a trade
// per-trade R back out of an equity curve from simulate(): each step is eq × (1 + risk × R)
export const rOf = (curve, risk) => curve.slice(1).map((e, t) => (e / curve[t] - 1) / risk);
