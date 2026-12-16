// What happened next, measured on raw candles [time, open, high, low, close, volume]. Pure: shared by the "next" chart
// exercise and the tests, so the base rates on screen and in the hook texts come from the same code and data.
export const atrAt = (R, i, n = 14) => {
  let s = 0;
  for (let j = i - n + 1; j <= i; j++) s += Math.max(R[j][2] - R[j][3], Math.abs(R[j][2] - R[j - 1][4]), Math.abs(R[j][3] - R[j - 1][4]));
  return s / n;
};
// A = closed more than 1 ATR higher `horizon` candles later, B = more than 1 ATR lower, C = in between. ATR uses candles up to i only.
export const nextOutcome = (R, i, atrPeriod = 14, horizon = 10) => {
  const a = atrAt(R, i, atrPeriod), d = R[i + horizon][4] - R[i][4];
  return d > a ? "A" : d < -a ? "B" : "C";
};
// share (%) of each outcome over every frozen candle from index `from` on, in every series; filter(R, i) narrows the situations
export function baseRates(C, from, filter = () => true, horizon = 10) {
  const t = { A: 0, B: 0, C: 0 };
  let n = 0, lo = Infinity, hi = -Infinity;
  for (const R of Object.values(C)) {
    lo = Math.min(lo, R[0][0]); hi = Math.max(hi, R.at(-1)[0]);
    for (let i = from; i <= R.length - 1 - horizon; i++) if (filter(R, i)) { t[nextOutcome(R, i, 14, horizon)]++; n++; }
  }
  return { n, A: t.A / n * 100, B: t.B / n * 100, C: t.C / n * 100, span: [lo, hi] };
}
