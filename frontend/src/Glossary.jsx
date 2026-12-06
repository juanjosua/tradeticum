import { useState } from "react";
import { Link } from "react-router-dom";
import { PageHero } from "./pages.jsx";

// [term, definition, lesson id to read more]
const TERMS = [
  ["ATR (Average True Range)", "Average size of a candle's full range, including gaps, over N periods (usually 14). The standard ruler for stops and volatility.", "volsizing"],
  ["Ask / Bid", "The lowest price a seller accepts (ask) and the highest price a buyer pays (bid). The gap between them is the spread.", "markets"],
  ["Basis", "Futures price minus spot price. Positive basis (contango) usually means leveraged longs are paying up.", "derivdata"],
  ["Break of structure (BOS)", "Price closing beyond the last swing high (in an uptrend) or swing low (in a downtrend), confirming the trend continues — or, against the trend, that it may be ending.", "structure"],
  ["Breakeven win rate", "The win rate at which a strategy makes zero: 1 ÷ (1 + R:R). With 2:1 trades you break even at 33%.", "expectancy"],
  ["Candle (candlestick)", "One period of price shown as open, high, low and close. The body is open→close, the wicks are the extremes.", "candles"],
  ["Cold wallet / self-custody", "Holding your own private keys, offline or on a hardware device, so no exchange can freeze or lose your coins.", "custody"],
  ["Confluence", "Several independent reasons pointing at the same price or direction — for example a support level, the 50 EMA and a 61.8% retracement together.", "levels"],
  ["Cross / isolated margin", "Isolated margin risks only the margin you put on that position; cross margin uses your whole futures balance and can liquidate all of it.", "leverage"],
  ["Divergence", "Price makes a new high (or low) but an oscillator like RSI does not. A warning that momentum is fading, not a signal by itself.", "momentum"],
  ["Drawdown", "Fall from the account's peak to its lowest point afterwards. A 50% drawdown needs a 100% gain to recover.", "survival"],
  ["EMA / SMA", "Exponential / simple moving average of closing prices. The EMA weighs recent candles more, so it turns faster.", "indicators"],
  ["Expectancy", "Average result per trade: win rate × average win − loss rate × average loss. Usually measured in R. Must be positive after fees.", "expectancy"],
  ["FDV (fully diluted valuation)", "Price × maximum token supply. A large gap between market cap and FDV means a lot of future unlock selling.", "tokenomics"],
  ["Fibonacci retracement", "Levels at 38.2%, 50% and 61.8% of a swing where pullbacks often pause. Useful only when they line up with other structure.", "fibonacci"],
  ["Funding rate", "Periodic payment between longs and shorts on perpetual futures that keeps the perp near spot. Positive funding: longs pay shorts.", "derivatives"],
  ["Hedge", "A position that loses when your main position wins and vice versa, to reduce total risk.", "marketneutral"],
  ["Higher high / higher low", "The building blocks of an uptrend. Lower highs and lower lows make a downtrend.", "structure"],
  ["Kelly criterion", "Formula for the bet size that maximises long-run growth. Real traders use a fraction (¼ or less) because edge estimates are noisy.", "volsizing"],
  ["Leverage", "Borrowed exposure. 10× means $100 controls $1,000. It changes your liquidation distance, not how much you should risk.", "leverage"],
  ["Limit / market order", "A limit order waits at your price (maker, cheaper, may not fill). A market order fills now at the best available price (taker, slippage).", "ordertypes"],
  ["Liquidation", "Forced closing of a leveraged position when margin runs out. Your stop must always sit well before your liquidation price.", "leverage"],
  ["Liquidity", "How much can be traded near the current price without moving it. Thin liquidity means slippage and wicks.", "liquidity"],
  ["Long / short", "A long profits when price rises; a short profits when price falls (sell first, buy back later).", "derivatives"],
  ["Maker / taker", "A maker adds an order to the book (limit), a taker removes one (market). Takers pay higher fees.", "execution"],
  ["Market cap", "Price × circulating supply. Compare coins by market cap, never by unit price.", "tokenomics"],
  ["Market structure", "The pattern of swing highs and lows that defines trend or range.", "structure"],
  ["Mean reversion", "Strategies that bet a stretched price will return toward an average. Works in ranges, gets run over in trends.", "meanrev"],
  ["Open interest (OI)", "Total size of open futures contracts. Rising OI with rising price means new longs are entering.", "derivdata"],
  ["Order book", "The live list of resting buy and sell limit orders at each price.", "orderflow"],
  ["Overfitting", "Tuning a strategy so closely to past data that it fits noise and fails live. More rules and parameters make it worse.", "backtest"],
  ["Perpetual future (perp)", "A futures contract with no expiry, kept close to spot by funding payments. The most traded crypto instrument.", "derivatives"],
  ["Position size", "How many units you buy: risk in $ ÷ distance to stop. The single most important number in every trade.", "sizing"],
  ["Profit factor", "Gross profit ÷ gross loss. Above 1 makes money; 1.5+ after fees is solid.", "metrics"],
  ["Pump and dump", "Coordinated buying of a thin coin to sell into the buyers it attracts. Late buyers are the exit liquidity.", "scams"],
  ["R (R-multiple)", "Profit or loss measured in units of the risk you took. Risk $50, make $100 = +2R.", "expectancy"],
  ["Range", "Sideways market bouncing between support and resistance without a clear trend.", "structure"],
  ["Regime", "The current market state — trending or ranging, calm or volatile. Each strategy works only in some regimes.", "regimes"],
  ["Risk of ruin", "Probability of losing so much you cannot continue. It explodes as risk per trade rises.", "ruin"],
  ["Risk per trade", "The percentage of your account you lose if the stop is hit. Professionals keep it around 0.5–1%.", "sizing"],
  ["Risk:reward (R:R)", "Distance to target ÷ distance to stop. 2:1 means you aim to make twice what you risk.", "expectancy"],
  ["RSI (Relative Strength Index)", "Momentum oscillator from 0 to 100. Above 70 is 'overbought', below 30 'oversold' — both can persist in strong trends.", "momentum"],
  ["Sharpe ratio", "Average return ÷ volatility of returns. Higher means smoother returns for the same profit.", "metrics"],
  ["Slippage", "The difference between the price you expected and the price you got. Worst with market orders in fast or thin markets.", "execution"],
  ["Spot", "Buying the actual coin for immediate delivery. No leverage, no liquidation.", "markets"],
  ["Spread", "Gap between best bid and best ask. A cost you pay on every market order.", "markets"],
  ["Stablecoin", "A token designed to track a currency, usually the US dollar (USDT, USDC). Only as safe as its reserves.", "landscape"],
  ["Stop-loss", "An order that closes your trade at the price where your idea is proven wrong. Placed at entry, never widened.", "survival"],
  ["Support / resistance", "Price zones where buying (support) or selling (resistance) has stopped moves before.", "levels"],
  ["Swing high / swing low", "A candle whose high (or low) is beyond the candles on both sides. The pivots that define structure.", "structure"],
  ["Take-profit", "An order that closes your trade at your target.", "manage"],
  ["Timeframe", "The period each candle covers (5m, 1h, 4h, 1d). Higher timeframes carry more weight.", "mtf"],
  ["Tokenomics", "Supply, emissions, unlocks and distribution of a token — who can sell, how much, and when.", "tokenomics"],
  ["Trailing stop", "A stop you move behind price as the trade goes your way, locking in profit.", "manage"],
  ["Trend following", "Strategies that buy strength and sell weakness, accepting many small losses for a few large wins.", "trendfollow"],
  ["Unlock (token unlock)", "Scheduled release of locked team or investor tokens — often a source of selling pressure.", "events"],
  ["Volatility", "How much price moves. Measured with ATR or the standard deviation of returns. Size down when it rises.", "volatility"],
  ["Volume", "How much was traded in a period. Confirms breakouts and marks climaxes.", "volume"],
  ["Wick (shadow)", "The thin line above or below a candle body showing prices that were reached but rejected.", "candles"],
  ["Win rate", "Percentage of trades that make money. Meaningless without the size of wins and losses.", "expectancy"],
];

export default function Glossary() {
  const [q, setQ] = useState("");
  const s = q.trim().toLowerCase();
  const shown = TERMS.filter(([t, d]) => !s || t.toLowerCase().includes(s) || d.toLowerCase().includes(s));
  return <>
    <PageHero kicker="Reference" title="Glossary" img="/brand/page-learn.svg">The words traders use, in one line each, with the lesson that explains them.</PageHero>
    <input type="search" placeholder={`Search ${TERMS.length} terms…`} value={q} onChange={e => setQ(e.target.value)} aria-label="Search the glossary" style={{ marginBottom: "1rem" }} />
    <dl className="glossary card">
      {shown.map(([t, d, id]) => <div key={t}><dt>{t}</dt><dd>{d} {id && <Link to={`/lesson/${id}`}>Lesson →</Link>}</dd></div>)}
      {!shown.length && <p className="muted">No term matches “{q}”.</p>}
    </dl>
  </>;
}
