import { Link } from "react-router-dom";

// One printable page with the rules and formulas worth knowing by heart.
const S = ({ title, children }) => <section className="card cheat"><h2>{title}</h2>{children}</section>;

export default function Cheatsheet() {
  return <>
    <header className="row noprint" style={{ margin: "1rem 0" }}>
      <h1 style={{ margin: 0 }}>Cheat sheet</h1><span style={{ flex: 1 }} />
      <button onClick={() => print()}>Print / save as PDF</button>
    </header>
    <div className="cheatgrid">
      <S title="Risk rules">
        <ul>
          <li>Risk <b>0.5–1%</b> of the account per trade. Never more because you're "sure".</li>
          <li>Circuit breaker: stop for the day after <b>−3%</b> or <b>3 losses in a row</b>.</li>
          <li>Stop goes where the idea is wrong, placed <b>at entry</b>, never widened.</li>
          <li>Liquidation must sit <b>far beyond</b> the stop.</li>
          <li>Losses compound against you: −50% needs <b>+100%</b> to recover.</li>
        </ul>
      </S>
      <S title="Formulas">
        <ul>
          <li>Size = risk $ ÷ |entry − stop|</li>
          <li>R multiple = result ÷ initial risk</li>
          <li>Expectancy = win% × avg win − loss% × avg loss</li>
          <li>Break-even win rate = 1 ÷ (1 + R:R)</li>
          <li>Liquidation (isolated, approx.) ≈ entry × (1 − 1/leverage + MMR) for a long, × (1 + 1/leverage − MMR) for a short (MMR = maintenance margin, ~0.5%)</li>
          <li>Recovery needed = loss ÷ (1 − loss)</li>
          <li>Profit factor = gross profit ÷ gross loss</li>
        </ul>
      </S>
      <S title="Pre-trade checklist">
        <ol>
          <li>Higher-timeframe bias?</li><li>Which of my setups? (none → no trade)</li><li>Entry and order type?</li>
          <li>Stop beyond noise (≥ ~1 ATR) where the idea is wrong?</li><li>Target ≥ 2R before the next level?</li>
          <li>Size from the formula; liquidation far away?</li><li>News, funding or unlocks soon?</li><li>Calm? Under the daily limit?</li>
        </ol>
      </S>
      <S title="Reading the chart">
        <ul>
          <li>Uptrend = higher highs + higher lows. Losing the last higher low is the first warning.</li>
          <li>Trade from levels the market already respected; the middle of a range is no-man's-land.</li>
          <li>Indicators confirm, they don't decide. RSI 70/30 can stay stretched in trends.</li>
          <li>Divergence is a warning, not an entry. Wait for structure to break.</li>
          <li>Higher timeframe wins when timeframes disagree.</li>
        </ul>
      </S>
      <S title="Execution">
        <ul>
          <li>Limit = your price, maybe no fill (maker). Market = filled now, price unknown (taker).</li>
          <li>Buy stop above price catches breakouts; expect slippage.</li>
          <li>Fees on both sides: check they're small next to your risk.</li>
          <li>Avoid entering minutes before scheduled news.</li>
        </ul>
      </S>
      <S title="Your process">
        <ul>
          <li>Journal every trade: setup, plan, R, emotion, rule followed?</li>
          <li>Judge a system on 100+ trades, not a streak — and trust it only when expectancy − 2 × standard error is above 0.</li>
          <li>Path: lessons → drills → chart practice → 100+ practice trades with expectancy − 2 SE above 0 → paper trade live → small real size.</li>
          <li>Keep only trading money on exchanges.</li>
        </ul>
      </S>
    </div>
    <p className="muted noprint">Each line is explained in the <Link to="/learn">lessons</Link>; terms are in the <Link to="/glossary">glossary</Link>.</p>
  </>;
}
