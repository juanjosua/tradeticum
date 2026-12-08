// Practice per lesson: `calc` = generated number exercises (keys of GENS in util.js),
// `tasks` = hands-on exercises the learner ticks off. Free tools are enough: TradingView, CoinGlass,
// an exchange's demo/testnet mode, and Tradeticum's own trainer and calculator.
export const PRACTICE = {
  landscape: { calc: ["mcap"], tasks: [
    "Look up the top 10 coins by market cap on CoinGecko or CoinMarketCap. Write down each one's market cap and what share BTC has (BTC dominance).",
    "Compare BTC's and one small-cap coin's biggest daily % move over the last 30 days. How many times bigger is the small cap's?",
    "Find USDT's and USDC's current price. Are they exactly $1.000? Note the difference." ] },
  custody: { tasks: [
    "Security audit: switch every exchange account from SMS to an authenticator app, and turn on the withdrawal address whitelist.",
    "If you use API keys anywhere, check each one: withdrawals disabled, IP restriction on. Delete keys you no longer use.",
    "Write down how much of your crypto sits on each exchange. Is any single exchange holding more than you could afford to lose?" ] },
  markets: { calc: ["feeshare"], tasks: [
    "Open the BTCUSDT order book on any exchange. Write down the best bid, best ask and the spread in $ and in %.",
    "Do the same for a small-cap coin. How many times wider is its spread (in %)?",
    "Find your exchange's maker and taker fees for spot and for perps on its fee page." ] },
  ordertypes: { tasks: [
    "On your exchange's demo or testnet, place a post-only limit BUY order above the ask. Note what happens (it should be rejected or cancelled).",
    "On demo, open a small position with TP and SL attached at entry, set to reduce-only and triggered by mark price. Screenshot the order panel.",
    "Find where your exchange lets you choose 'mark price' vs 'last price' for stop triggers." ] },
  derivatives: { calc: ["funding", "basis"], tasks: [
    "On CoinGlass (or your exchange), look up the current BTC perp funding rate on three exchanges. Convert each to an annual rate.",
    "Find a quarterly BTC future and compute its annualised basis versus spot.",
    "Check whether your exchange's BTC perp is linear (USDT) or inverse (coin-margined). Write down which you'd use and why." ] },
  survival: { calc: ["recovery"], tasks: [
    "Write your personal risk rule: risk % per trade, daily loss limit, and the number of losses in a row after which you stop for the day.",
    "Put the rule somewhere you see it every time you trade (sticky note, phone wallpaper, top of your journal)." ] },
  sizing: { calc: ["size", "posval"], tasks: [
    "Pick any coin now. Choose a logical stop on the chart and use the Calculator page to size a 1% risk trade on a $1,000 account. Write the size down.",
    "Repeat with a stop twice as far away. Confirm the size halves while the $ risk stays the same." ] },
  leverage: { calc: ["liq"], tasks: [
    "In the Calculator, find the highest leverage where liquidation is still beyond your stop for a 3% stop. Then for a 1% stop.",
    "On demo, open a tiny isolated position at 5× and find the liquidation price the exchange shows. Compare it with the formula." ] },
  expectancy: { calc: ["expectancy", "breakeven", "rmult"], tasks: [
    "Take your last 10 practice trades from the Chart trainer stats (or play 10 now). Calculate the win rate, average win in R and the expectancy by hand.",
    "Using the break-even table, write the minimum win rate your favourite reward-to-risk needs." ] },
  ruin: { calc: ["streak"], tasks: [
    "Simulate on paper: starting at 100, apply 9 losses in a row at 1% risk, then at 5% and 10%. Write the three final balances.",
    "List the positions you'd hold if you went long BTC, ETH and SOL at once. Write your total heat assuming they move together." ] },
  volsizing: { calc: ["atrsize", "kelly"], tasks: [
    "Add ATR(14) to a 4H chart of BTC and of a volatile alt. Size a $20-risk trade with a 2×ATR stop on each and compare the sizes.",
    "Compute full Kelly for your own (or your trainer) stats, then a quarter of it. How does it compare to 1%?" ] },
  charttypes: { tasks: [
    "Open BTC's weekly chart since 2015 on linear scale, then log scale. Write down one thing that looks completely different.",
    "Switch the same chart to Heikin Ashi and compare the last close with the real candle close. Note the difference.",
    "Compare one day's high on spot BTCUSDT and on the BTCUSDT perp. Which wicked further?" ] },
  candles: { tasks: [
    "Find 3 long-wick rejection candles at an obvious level on a 4H chart. Screenshot them and note what happened next.",
    "Find 3 that appeared in the middle of nowhere (no level). Compare what happened next." ] },
  mtf: { tasks: [
    "Pick a coin. Write a one-line bias from the daily chart, a setup from the 4H, and what trigger you'd wait for on the 1H.",
    "Play 5 Chart trainer rounds and, before each decision, write whether the bigger picture visible on screen supports your trade.",
    "Turn on \"Show higher timeframe\" in the Chart trainer for 10 rounds. Only trade in the direction of the higher-timeframe trend; skip the rest. Compare your R with your earlier rounds." ] },
  structure: { tasks: [
    "On BTC's daily chart, label the last 6 swing highs and lows as HH/HL/LH/LL. Is it trending up, down or ranging?",
    "Mark the level whose break would end the current trend. That is where a trend-following stop would go." ] },
  levels: { tasks: [
    "Draw the 3 most important support and resistance zones on BTC's daily chart. Use zones, not single lines.",
    "Find one example of a resistance that became support (a flip) and one sweep of an obvious low followed by a reversal." ] },
  trendlines: { tasks: [
    "Draw an uptrend line with at least 3 touches on any coin's 4H or daily chart. Then draw its parallel channel.",
    "Find one trendline break that led to a reversal and one that only led to sideways price. What did structure do in each?" ] },
  patterns: { tasks: [
    "Find one head-and-shoulders, one flag and one triangle on any crypto chart. Mark the confirmation level and the invalidation (stop) for each.",
    "Find one pattern that failed. How far did price run the other way after the failure?" ] },
  volume: { tasks: [
    "Add a volume profile (visible range) to BTC's 4H chart. Mark the POC and the value area.",
    "Anchor a VWAP to the last major swing low. Did price respect it on pullbacks?",
    "Compare a breakout candle's volume with the 20-candle average volume. Did the breakout hold?" ] },
  indicators: { tasks: [
    "Put the 50 and 200 MA on BTC daily. Write the current regime (above/below, rising/falling).",
    "Strip your chart down to at most two indicators. Write what job each one does for you." ] },
  momentum: { tasks: [
    "Find one regular bearish divergence on RSI and check whether a structure break followed before price fell.",
    "Find one hidden bullish divergence in an uptrend pullback and what happened next." ] },
  fibonacci: { tasks: [
    "Draw a Fibonacci retracement on the last clear swing in BTC. Do any levels line up with prior support/resistance? Mark only the confluent ones.",
    "Draw the same swing using wicks, then using candle bodies. How different are the levels?" ] },
  theories: { tasks: [
    "Find a range on any coin that ended with a false break below (a Wyckoff spring) before a rally. Screenshot it.",
    "Label the market cycle phase (accumulation, markup, distribution, markdown) for BTC over the last two years." ] },
  liquidity: { tasks: [
    "On CoinGlass or your exchange, find the ±2% order book depth for BTC and for a small-cap coin. How many times larger is BTC's?",
    "Estimate how large a market order on the small cap would move price by 1%." ] },
  volatility: { calc: ["annvol"], tasks: [
    "Compare ATR(14) on BTC daily today with its value 3 months ago. Is volatility expanding or contracting?",
    "Look up Deribit's DVOL index. Is implied volatility high or low compared with its last year?" ] },
  derivdata: { tasks: [
    "On CoinGlass, note BTC price, open interest and funding over the last week. Classify the move using the price/OI table.",
    "Open a liquidation heatmap. Where are the nearest large clusters above and below price?" ] },
  orderflow: { tasks: [
    "Watch the BTC trade tape (time & sales) for 5 minutes during a busy hour. Note the largest trades and whether they were buys or sells.",
    "Add a CVD indicator (or view CVD on a free order-flow site). Find one spot where price rose but CVD fell." ] },
  options: { tasks: [
    "On Deribit (public data), find the BTC options expiry with the most open interest and its biggest strikes.",
    "Look up the current 25-delta skew or put/call ratio. Write whether the market is paying more for downside or upside." ] },
  macro: { tasks: [
    "Write down the date and time (in WIB) of the next CPI release and the next FOMC decision.",
    "Overlay BTC with DXY and the Nasdaq (NDX) on TradingView for the last year. Note one period of strong correlation and one where it broke." ] },
  cycles: { tasks: [
    "Mark the 2016, 2020 and 2024 halvings on BTC's weekly log chart. Measure the months from each halving to the next cycle top.",
    "Plot BTC dominance (BTC.D) and ETH/BTC. Is money currently rotating into alts or back into BTC?" ] },
  tokenomics: { calc: ["fdv"], tasks: [
    "Pick an altcoin. Write its market cap, FDV and the ratio between them.",
    "Find its next token unlock on an unlock calendar. What % of circulating supply unlocks, and who receives it?" ] },
  onchain: { tasks: [
    "On a free on-chain dashboard, find BTC exchange netflow for the last 30 days. Net inflow or outflow?",
    "Find BTC's current realised price and MVRV. Where does today sit compared with past cycle tops and bottoms?" ] },
  events: { tasks: [
    "Build this week's event list: macro data, token unlocks, options expiry, and any big crypto news dates. Note them in WIB.",
    "Look at what BTC did in the hour after the last CPI release. How big was the range compared with a normal hour?" ] },
  styles: { tasks: [
    "Write how many hours a day you can realistically watch charts and at which times (WIB). Pick the trading style that fits.",
    "Write the timeframes you will use for that style and commit to them for the next month." ] },
  setups: { calc: ["rr"], tasks: [
    "Write one setup in full: context, entry trigger, stop rule, target rule. One paragraph.",
    "Find 5 past examples of that setup on charts and note the R each would have made." ] },
  trendfollow: { tasks: [
    "Apply a 20-day breakout rule to BTC over the last two years by eye: mark each entry and exit with a 10-day-low trailing stop. Count wins and losses.",
    "Which trades made most of the profit? Calculate how much of the total came from the best two." ] },
  meanrev: { tasks: [
    "Find a clear range on any coin. Mark 3 trades buying support and selling resistance with stops just outside the range.",
    "Find the moment the range broke. What would a mean-reversion trader without a stop have lost?" ] },
  regimes: { tasks: [
    "Classify BTC's current regime on the daily chart: trending or ranging, high or low volatility. Write the evidence (MA slope, ADX, ATR).",
    "Write which of your setups you will use in that regime, and which you'll pause." ] },
  marketneutral: { calc: ["funding"], tasks: [
    "Using current funding on BTC, compute what a $1,000 spot-long / perp-short position would earn in 30 days if funding stayed the same.",
    "List three ways this position could still lose money." ] },
  plan: { tasks: [
    "Open the Journal page and log one trade (paper is fine) with the pre-trade checklist filled in.",
    "Fill in the checklist for one real chart right now — even if the answer is 'no trade'." ] },
  execution: { calc: ["fees"], tasks: [
    "Look at your last 10 trades (real or demo). Write planned entry vs actual fill and calculate the average slippage.",
    "Find your exchange's fee tiers. What monthly volume would cut your taker fee?" ] },
  manage: { calc: ["rmult"], tasks: [
    "Write your management rules: when you move to break-even, when you take partials, and your time stop.",
    "Replay 5 Chart trainer trades and write after each whether you would have been tempted to move the stop.",
    "Play 20 Chart trainer trades: 10 with a fixed stop and target, 10 with \"No target\" and the trailing stop. Compare win rate and average R — which suits your setups?" ] },
  psychology: { tasks: [
    "Write your three most likely emotional mistakes and the rule that blocks each one.",
    "After your next 5 trades (practice or real), rate your emotional state 1–5 before entry. Compare with results." ] },
  biases: { tasks: [
    "For your next trade idea, write the strongest case against it before entering.",
    "Review your journal and find one trade where a named bias (loss aversion, recency, anchoring…) changed your decision." ] },
  routine: { tasks: [
    "Write your daily routine: prep time, alerts, trading window, review time — with times in WIB.",
    "Follow it for 5 days in a row and tick each day you did." ] },
  journal: { tasks: [
    "Use the Journal page (or your own spreadsheet) and log your first trade with every field from the lesson.",
    "Log 10 trades (practice or real) with a screenshot and reason written at entry." ] },
  backtest: { tasks: [
    "Write one set of rules, then manually backtest it on 30 trades from the past on one coin. Include fees.",
    "Test the same rules on a second coin and a different year (out-of-sample). Did the results hold?" ] },
  metrics: { calc: ["profitfactor"], tasks: [
    "From your trainer or journal trades, calculate win rate, expectancy, profit factor and max drawdown in R.",
    "Compare your max drawdown with what you said you could tolerate in the Survival lesson." ] },
  stats: { calc: ["stderr"], tasks: [
    "Calculate the standard deviation of your trade results in R (a spreadsheet's STDEV works) and the standard error of your expectancy.",
    "How many more trades would halve that uncertainty? (Hint: four times as many.)" ] },
  automation: { tasks: [
    "Set up a price alert on TradingView for one level on your watchlist — your first step of automation.",
    "Write a kill-switch plan for any bot you'd run: max daily loss, who stops it, and how." ] },
  scams: { tasks: [
    "Check one token you're interested in with a token safety scanner (honeypot/contract checks) and verify its contract address on the project's official site.",
    "Leave or mute any group that promises guaranteed returns or 'signals'." ] },
  taxes: { tasks: [
    "Export your full trade history from every exchange you use and store it somewhere safe.",
    "Look up the current crypto tax rules from your country's tax authority and write a 3-line summary." ] },
  edge: { tasks: [
    "Reach 100 Chart trainer trades and write your expectancy after fees.",
    "Write your go-live plan: paper period, starting risk %, and the results that must match before you increase risk." ] },
  career: { tasks: [
    "Write your scaling ladder: risk steps and the milestone required for each.",
    "If you're considering a prop firm, write its rules, fees and payout terms, and search for independent payout reviews." ] },
};

// Auto-checked exercises on real charts, shown in the lesson's Practice section (kinds live in ChartExercise.jsx).
export const CHARTS = {
  ordertypes: ["ordertype"], derivatives: ["liq"], survival: ["noise"], leverage: ["liq"], expectancy: ["rr"],
  sizing: ["stopsize"], volsizing: ["stopatr", "noise"],
  charttypes: ["body"], candles: ["wick", "body"], mtf: ["trend", "emafilter"], structure: ["trend", "swinglow"],
  levels: ["swinghigh", "swinglow"], trendlines: ["swinglow", "swinghigh"], patterns: ["sweep", "swinghigh"],
  volume: ["volume"], indicators: ["emafilter"], momentum: ["rsi", "divergence", "hiddendiv"], fibonacci: ["fib"], theories: ["trend", "sweep"],
  liquidity: ["sweep"], volatility: ["regime"], orderflow: ["sweep", "volume"],
  styles: ["trend"], setups: ["plan"], trendfollow: ["emafilter", "trend"], meanrev: ["meanrev"], regimes: ["trend", "regime"],
  plan: ["plan"], execution: ["ordertype"], manage: ["plan"],
};
