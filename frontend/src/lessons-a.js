// New lessons for units 1–3 (foundations, risk, charts). Units and order are set in lessons.js.
export const A = [
{ id:"path", title:"Your path: from zero to real money, with gates",
body:`
<p>This course is long on purpose. Before lesson 2, here is the whole road and — more important — the <b>gates</b>: measurable tests you must pass before moving on. Most people who lose money skip straight to step 5.</p>
<h3>The road</h3>
<ol>
<li><b>Learn</b> — pass every lesson quiz and the final exam (80%+). Gate: tracked on the home page under "Your road to real money".</li>
<li><b>Drill the math</b> — 50 risk drills correct at 90%+. Sizing must be automatic before any chart work matters.</li>
<li><b>Practise decisions</b> in the chart trainer. Gate: <b>100+ trades and expectancy − 2 standard errors above 0</b>, fees included. Lesson "Statistics" explains why "positive" alone isn't enough.</li>
<li><b>Paper trade live markets</b> for at least 2 months / 50+ trades, journaled as "paper". Gate: you followed your plan on 90%+ of trades, and paper expectancy is above zero and roughly matches the trainer.</li>
<li><b>Real money, tiny</b>: spot only, no leverage, risk <b>0.25%</b> per trade, for 100 trades, journaled as "real" with size and account size filled in, so the site can check the risk. Gate: real results stay within the paper results' error band.</li>
<li><b>Scale slowly</b>: 0.25% → 0.5% → 0.75% → 1%, each step only after another 100 trades that hold up. If you fall 10% from your equity peak, drop back one step.</li>
</ol>
<h3>What it looks like in rupiah</h3>
<p>Say your trading capital is <b>Rp 5,000,000</b> — money you could lose entirely without changing your life (not rent, not emergency savings, not borrowed). At 0.25% risk, each trade risks <b>Rp 12,500</b>. With a stop 2% below entry, the position is Rp 12,500 ÷ 0.02 = <b>Rp 625,000</b>. That feels small. It is supposed to: at this stage you are paying tuition to learn how you behave with real money, not trying to get rich.</p>
<h3>Getting set up (when you reach step 5)</h3>
<ul>
<li>Use an exchange that is <b>licensed for Indonesian users</b> (crypto is supervised by OJK since January 2025, earlier by Bappebti). Check the regulator's list yourself — never a link from a chat group.</li>
<li>Expect KYC (ID card and selfie), IDR deposit by bank transfer, and a minimum order size — check it fits your position sizes.</li>
<li>Turn on 2FA with an authenticator app, never SMS alone. Withdraw long-term holdings to your own wallet (lesson: Custody).</li>
<li>Stay on <b>spot</b> until your real-money gate is passed. Perpetual futures add funding, liquidation and the temptation to size up.</li>
</ul>
<h3>Why gates and not dates</h3>
<p>Nobody can promise how long this takes. Some people pass the trainer gate in a few months; many never do — and finding that out on practice charts is the cheapest lesson in trading. A gate failed is information, not a disaster.</p>
<div class="key">Takeaway: learn → drill → prove it in practice → paper → tiny real → scale. Move forward only when the numbers say so.</div>`,
quiz:[
{q:"When are you ready to move from the chart trainer to paper trading?", o:["After 20 winning trades in a row, since a streak that long can't be luck","After 100+ trades with expectancy − 2 standard errors above 0","When you feel confident","After one month"], a:1, why:"Feelings and short streaks are mostly luck. The gate is statistical: enough trades that even the pessimistic end of the error band is profitable."},
{q:"Capital Rp 5,000,000, risk 0.25%, stop 2% below entry. Position size?", o:["Rp 12,500","Rp 100,000","Rp 625,000","Rp 5,000,000"], a:2, why:"Risk = Rp 5,000,000 × 0.25% = Rp 12,500. Position = risk ÷ stop distance = 12,500 ÷ 0.02 = Rp 625,000."},
{q:"Your first real-money trades should be…", o:["Perps with 10× to make it worthwhile","Spot, no leverage, 0.25% risk","All capital in one coin","Whatever your friends trade"], a:1, why:"The first real stage tests your behaviour with real money. Spot and tiny risk keep mistakes cheap; leverage adds liquidation risk you don't need yet."},
{q:"You are down 10% from your equity peak after scaling to 0.75% risk. Your plan says…", o:["Double risk to win it back","Drop back one step to 0.5%","Stop journaling","Switch to a new strategy today"], a:1, why:"A drawdown at a new size is a sign the size or the edge hasn't held up. Stepping back protects the account while you check your journal."}]},
{ id:"landscape", slot:{ after:1, w:"calc:mcap" }, title:"The crypto market landscape",
body:`
<p>Before trading anything, know what you are trading and how this market differs from stocks or forex.</p>
<h3>The main asset groups</h3>
<ul>
<li><b>Bitcoin (BTC)</b> — fixed maximum supply of 21 million. New supply halves roughly every four years (the "halving"; the latest was April 2024). The deepest, most liquid market.</li>
<li><b>Ether (ETH)</b> — the base asset of Ethereum, used to pay for smart contracts. Proof-of-stake since September 2022.</li>
<li><b>Large-cap alts</b> (SOL, BNB, XRP…) and <b>small caps / memecoins</b> — far more volatile, thinner order books, more manipulation.</li>
<li><b>Stablecoins</b> (USDT, USDC) — tokens meant to hold $1. They are the "cash" of crypto trading. They can break their peg: USDC briefly fell to about $0.87 in March 2023 when a bank holding its reserves failed.</li>
</ul>
<h3>Key measures</h3>
<ul>
<li><b>Market cap</b> = price × circulating supply. A $0.01 coin is not "cheap" if there are a trillion of them.</li>
<li><b>BTC dominance</b> = BTC's share of total crypto market cap. Rising dominance usually means money is hiding in BTC; falling dominance often comes with "alt seasons".</li>
<li><b>Beta</b>: most alts move with BTC but harder. When BTC drops 5%, many alts drop 8–15%.</li>
</ul>
<h3>How crypto is different</h3>
<ul>
<li><b>24/7 trading.</b> No closing bell, no weekend break. Weekend liquidity is thinner, so moves can be erratic.</li>
<li><b>Sessions still matter.</b> Volume rises when Asia, Europe and especially US traders are active; US data releases move crypto too.</li>
<li><b>Fragmented venues.</b> The same coin trades on dozens of exchanges at slightly different prices.</li>
<li><b>Lighter regulation</b> in many places, so manipulation and exchange failures are real risks (see later lessons).</li>
</ul>
<div class="key">Takeaway: treat BTC as the market's anchor. Know what you hold — coin, stablecoin, or derivative — and how volatile it really is.</div>`,
quiz:[
{q:"What is a coin's market cap?", o:["Its price","Price × circulating supply","Total volume traded today","Price × maximum supply"], a:1, why:"Price × circulating supply. Price × maximum supply is the fully diluted valuation (FDV)."},
{q:"BTC drops 5%. What typically happens to most altcoins?", o:["They rise","They drop less","They drop more","They don't move"], a:2, why:"Alts usually have higher beta to BTC — they fall (and rise) harder."},
{q:"Can a stablecoin lose its $1 peg?", o:["Never — it is always backed 1:1 by dollars in a bank","Yes, temporarily or permanently","Only on weekends","Only USDT"], a:1, why:"USDC fell to ~$0.87 in March 2023; algorithmic stablecoins like UST collapsed completely in 2022."},
{q:"Why can weekend price action be erratic?", o:["Markets are closed","Liquidity is thinner","Fees are higher","Funding stops"], a:1}]},

{ id:"custody", slot:{ after:1, w:"scen" }, title:"Exchanges, custody and security",
body:`
<p>The fastest way to lose everything in crypto is not a bad trade — it is losing your funds to a failed exchange, a hack or a phishing link.</p>
<h3>Centralised vs decentralised exchanges</h3>
<ul>
<li><b>CEX</b> (Binance, Bybit, OKX, local licensed exchanges): order books, fiat on-ramps, derivatives. The exchange holds your coins — you have <b>counterparty risk</b>. FTX was one of the biggest exchanges in the world when it collapsed in November 2022 and customer funds were frozen.</li>
<li><b>DEX</b> (Uniswap, Hyperliquid…): trade from your own wallet via smart contracts. You keep custody, but face smart-contract bugs, front-running and scam tokens.</li>
</ul>
<h3>Rules for exchange risk</h3>
<ul>
<li>Use regulated/licensed exchanges where you live (in Indonesia, licensed crypto exchanges are supervised by OJK since 2025).</li>
<li>Keep only trading capital on exchanges; spread it across more than one.</li>
<li>Move long-term holdings to self-custody (a hardware wallet).</li>
</ul>
<h3>Security basics</h3>
<ul>
<li>Use an authenticator app or security key for 2FA — not SMS (SIM-swap attacks).</li>
<li>Unique password per exchange, stored in a password manager. Enable withdrawal address whitelists.</li>
<li><b>Your seed phrase is the wallet.</b> Never type it into a website, never photograph it, never share it with "support".</li>
<li><b>API keys</b> for bots or journals: trading only, <b>never withdrawals</b>, restricted to your IP address.</li>
<li>Bookmark exchange URLs. Phishing sites and fake ads copy them pixel-perfectly.</li>
</ul>
<div class="key">Takeaway: your edge means nothing if your funds sit somewhere unsafe. Security is part of risk management.</div>`,
quiz:[
{q:"What is counterparty risk on a centralised exchange?", o:["Price going against you after you've entered a trade","The exchange failing or freezing your funds","High fees","Slippage"], a:1},
{q:"Best 2FA option?", o:["SMS code sent to your phone number","Authenticator app or hardware key","Email only","None"], a:1, why:"SMS can be hijacked via SIM-swap."},
{q:"An API key for a trading journal should have…", o:["Withdrawal permission, so it can move funds for you","Read or trade permission only, IP-restricted","Full admin rights","No restrictions"], a:1},
{q:"'Support' asks for your seed phrase to fix an issue. You…", o:["Send it","Refuse — it's a scam","Send half","Send it by email only"], a:1}]},

{ id:"ordertypes", slot:{ after:1, w:"chart:ordertype" }, title:"Advanced order types and settings",
body:`
<p>Beyond market, limit and stop orders, exchanges offer tools that save money and prevent mistakes.</p>
<h3>Time-in-force</h3>
<ul>
<li><b>GTC</b> (good-till-cancelled): stays until filled or cancelled.</li>
<li><b>IOC</b> (immediate-or-cancel): fill what you can now, cancel the rest.</li>
<li><b>FOK</b> (fill-or-kill): fill everything now or nothing.</li>
<li><b>Post-only</b>: only adds liquidity; cancelled if it would fill instantly. Guarantees the maker fee.</li>
</ul>
<h3>Stops</h3>
<ul>
<li><b>Stop-market</b>: guaranteed to execute once triggered, price not guaranteed. Best for stop-losses.</li>
<li><b>Stop-limit</b>: becomes a limit order once triggered. Price guaranteed, fill not — in a crash it may never fill and your "stop" does nothing.</li>
<li><b>Trailing stop</b>: follows price by a fixed amount or %, locks in profit.</li>
<li><b>Trigger price type</b>: on perps choose <b>mark price</b> (fair price from several exchanges) or <b>last price</b>. Mark price avoids being stopped by a single-exchange wick.</li>
</ul>
<h3>Safety settings</h3>
<ul>
<li><b>Reduce-only</b>: the order can only shrink a position, never open or flip one. Use it for take-profits and stops.</li>
<li><b>OCO</b> (one-cancels-other): a take-profit and a stop together; when one fills the other cancels.</li>
<li><b>TP/SL attached to entry</b>: stop and target are placed the moment you get filled.</li>
</ul>
<h3>Large orders</h3>
<p><b>TWAP</b> splits an order over time; <b>iceberg</b> orders show only a small part of the size. Useful once your size moves the market.</p>
<div class="key">Takeaway: stops as stop-market on mark price, exits as reduce-only, entries as post-only limits when you are not in a hurry.</div>`,
quiz:[
{q:"Why can a stop-limit fail as a stop-loss?", o:["It costs more","In a fast move price can skip past the limit and it never fills","It always triggers too early, before price actually reaches your stop","It is not allowed on perps"], a:1},
{q:"What does 'reduce-only' do?", o:["Reduces fees","Ensures the order can only shrink your position","Reduces leverage","Halves the order size each time it is sent to the exchange"], a:1},
{q:"You want the maker fee for sure. Which option?", o:["IOC","FOK","Post-only","Market"], a:2},
{q:"Why trigger perp stops on mark price?", o:["It's always lower","It avoids stops from a single exchange's abnormal wick","It's faster, because mark price updates before the last traded price","It has no fees"], a:1}]},

{ id:"derivatives", slot:{ after:1, w:"chart:liq" }, title:"Derivatives: margin, perps, futures and funding",
body:`
<p>Most crypto volume is in derivatives. You need to understand exactly how they work before touching leverage.</p>
<h3>Margin trading on spot</h3>
<p>You borrow coins or stablecoins from the exchange to buy or short spot, and pay hourly interest. Less common now than perps.</p>
<h3>Perpetual futures</h3>
<ul>
<li><b>Linear</b> (USDT- or USDC-margined): profit and loss in stablecoins. Simplest.</li>
<li><b>Inverse</b> (coin-margined, e.g. BTC-margined): collateral and P&amp;L in the coin itself — a long position in effect doubles your exposure to BTC falling.</li>
<li><b>Index price</b>: average spot price across exchanges. <b>Mark price</b>: index-based fair price used for liquidations and unrealised P&amp;L.</li>
<li><b>Funding</b>: paid between longs and shorts, usually every 8 hours (some contracts every 1–4 hours). Payment = position value × funding rate. The neutral baseline on many exchanges is 0.01% per 8h ≈ 11% a year — holding a long perp for months is not free.</li>
<li><b>Insurance fund and ADL</b>: when liquidations can't be filled at the bankruptcy price, the insurance fund covers the gap; if it runs out, exchanges <b>auto-deleverage</b> profitable traders on the other side.</li>
</ul>
<h3>Dated futures and basis</h3>
<p>Quarterly futures expire on a fixed date and have no funding. Their price differs from spot by the <b>basis</b>. Futures above spot = <b>contango</b> (normal in bull markets); below = <b>backwardation</b> (fear).</p>
<p><code>Annualised basis ≈ (futures ÷ spot − 1) × 365 ÷ days to expiry</code>. A high basis means leveraged longs are paying up — a sign of euphoria.</p>
<div class="key">Takeaway: know your contract (linear or inverse), your trigger price (mark), and your carrying cost (funding or basis).</div>`,
quiz:[
{q:"Funding is 0.01% every 8 hours. Roughly what is that per year?", o:["0.01%","1%","~11%","~33%"], a:2, why:"0.01% × 3 × 365 ≈ 10.95%."},
{q:"Which price do exchanges use for liquidations?", o:["Last traded price","Mark price","Your entry price","Order book mid"], a:1},
{q:"Futures trading above spot is called…", o:["Backwardation","Contango","Funding","Deleveraging"], a:1},
{q:"BTC future at $103,000, spot at $100,000, 90 days to expiry. Annualised basis?", o:["~3%","~12%","~30%","~3.65%"], a:1, why:"3% × 365/90 ≈ 12.2%."},
{q:"Why is a long on an inverse (coin-margined) contract riskier when BTC falls?", o:["Higher fees","Your collateral (BTC) also loses value","It has no stop-loss option on most exchanges","Funding doubles"], a:1}]},

{ id:"ruin", slot:{ after:1, w:"calc:streak" }, title:"Risk of ruin, losing streaks and portfolio heat",
body:`
<p>Single-trade risk is only half the story. You also need to survive <b>sequences</b> of trades and <b>several positions at once</b>.</p>
<h3>Losing streaks are normal</h3>
<p>The longest losing streak you should expect in n trades is about <code>log(n × win rate) ÷ log(1 ÷ loss rate)</code>. With a 40% win rate (60% losses), over 100 trades that is ≈ <b>7 losses in a row</b>, and anywhere from 5 to 9 is normal luck. If 9 straight losses would break you or your discipline, your risk is too high.</p>
<h3>Risk of ruin</h3>
<p>Risk of ruin is the chance of losing so much you can't (or won't) continue. It rises explosively with risk per trade. With a modest edge, 1% risk per trade gives a near-zero ruin chance; 10% gives a very real one, even with the same strategy.</p>
<h3>Portfolio heat</h3>
<p><b>Heat</b> = total risk of all open positions (sum of what you lose if every stop is hit). Cap it, e.g. at 3–5% of the account.</p>
<h3>Correlation</h3>
<p>Crypto assets are highly correlated: in a sell-off most alts fall with BTC. Being long SOL, AVAX and LINK at 1% each is closer to one 3% bet on "crypto up" than three independent trades. Count correlated positions together, or reduce size on each.</p>
<div class="key">Takeaway: plan for the 9-loss streak, cap total open risk, and treat correlated positions as one bet.</div>`,
quiz:[
{q:"Win rate 40%. Expected longest losing streak in ~100 trades?", o:["2–3","About 7","About 30","60"], a:1, why:"ln(100 × 0.4) ÷ ln(1 ÷ 0.6) ≈ 7, and 5–9 is a normal range."},
{q:"What is portfolio heat?", o:["Total margin used across all your open positions","Total loss if all open stops are hit","Number of open trades","Daily P&L"], a:1},
{q:"You're long 3 altcoins risking 1% each. Effective risk in a market-wide dump?", o:["About 1%, because each trade has its own stop","Close to 3%, since they are correlated","0%","Impossible to say"], a:1},
{q:"How does risk of ruin change as risk per trade increases?", o:["Linearly","It barely changes","It rises explosively","It falls"], a:2}]},

{ id:"volsizing", slot:{ after:1, w:"sandbox:volsizing" }, title:"Volatility-based sizing, Kelly and scaling",
body:`
<h3>Size to volatility</h3>
<p>Volatile coins need wider stops; wider stops mean smaller size (from the sizing formula). Using <b>ATR</b> (Average True Range: the average full range of the last ~14 candles — how far price typically moves per bar) makes this automatic: stop = entry − k × ATR (often k = 1.5–3), then size = risk $ ÷ (k × ATR). Every trade then carries the same dollar risk whatever the coin's volatility.</p>
<h3>Kelly criterion</h3>
<p>Kelly gives the bet fraction that maximises long-run growth: <code>f* = W − (1 − W) ÷ R</code>, where W = win rate, R = average win ÷ average loss.</p>
<p>Example: W = 45%, R = 2 → f* = 0.45 − 0.55 ÷ 2 = <b>17.5%</b> risk per trade. That is extremely aggressive: drawdowns of 50%+ are normal at full Kelly, and your W and R are only estimates. Even <b>quarter-Kelly</b> here is 4.4% — still far above the 0.5–2% most professionals risk, because W and R are noisy estimates and real drawdowns hurt more than the math says. Treat Kelly as an <b>upper bound</b>, never a target.</p>
<h3>Scaling in and out</h3>
<ul>
<li><b>Scaling in</b>: enter in parts (e.g. half at the level, half on confirmation). Total risk across all parts must still be ≤ your 1R.</li>
<li><b>Pyramiding</b>: adding to a <b>winner</b>, moving the stop so total risk never exceeds the original 1R.</li>
<li><b>Scaling out</b>: partial profits at targets (see trade management).</li>
</ul>
<h3>Changing risk over time</h3>
<p>Some traders cut risk (e.g. halve it) during drawdowns and restore it after recovering. That is fine if it is a written rule, never an emotional reaction.</p>
<div class="key">Takeaway: let volatility set the stop, let the stop set the size, and treat Kelly as an upper bound you never reach.</div>`,
quiz:[
{q:"ATR doubles on a coin. With ATR-based stops and fixed dollar risk, position size should…", o:["Double","Halve","Stay the same","Go to zero"], a:1},
{q:"Kelly fraction for W = 50%, R = 2?", o:["10%","25%","50%","75%"], a:1, why:"0.5 − 0.5/2 = 0.25."},
{q:"Why do pros use a fraction of Kelly?", o:["Kelly is illegal","Full Kelly causes huge drawdowns and inputs are uncertain","Exchanges cap position size at a fraction of the Kelly amount","It lowers fees"], a:1},
{q:"Pyramiding correctly means…", o:["Adding to losers","Adding to winners while keeping total risk ≤ 1R","Doubling after each loss until a win recovers everything","Removing stops"], a:1}]},

{ id:"charttypes", slot:{ after:1, w:"chart:body" }, title:"Chart types, scales and data",
body:`
<h3>Chart types</h3>
<ul>
<li><b>Line chart</b>: closes only. Clean for big-picture trend and levels.</li>
<li><b>Bar (OHLC)</b> and <b>candlestick</b>: open, high, low, close. The standard.</li>
<li><b>Heikin Ashi</b>: smoothed candles averaged from previous ones. Trends look cleaner, but the prices shown are <b>not real traded prices</b> — never use them for entries, stops or backtests.</li>
<li><b>Renko / range bars</b>: built from price movement, not time. Remove noise, hide timing.</li>
</ul>
<h3>Linear vs logarithmic scale</h3>
<p>On a linear scale each $1 is the same height; on a log scale each <b>percentage</b> move is the same height. A move from $1,000 to $2,000 (+100%) looks tiny next to $50,000 to $60,000 (+20%) on linear — misleading. Use <b>log scale</b> for long-term crypto charts and long trendlines.</p>
<h3>Which data?</h3>
<ul>
<li>Different exchanges print different wicks. Spot vs perp charts differ (perps can wick harder).</li>
<li>For analysis use the deepest market (e.g. BTCUSDT on a major exchange) or an aggregated index; for execution, the venue you actually trade on.</li>
<li>Candle close times are in UTC on most platforms — the daily candle closes at 00:00 UTC (07:00 WIB).</li>
</ul>
<div class="key">Takeaway: candles for trading, log scale for the long run, and real prices (never Heikin Ashi) for every number you act on.</div>`,
quiz:[
{q:"Why not use Heikin Ashi prices for stops?", o:["They are delayed one full day behind the real market","They are averaged, not real traded prices","They show no wicks","They are illegal"], a:1},
{q:"Which scale shows equal percentage moves at equal height?", o:["Linear (the default)","Logarithmic","Renko","Volume"], a:1},
{q:"When does the daily candle close on most platforms (WIB)?", o:["00:00 WIB","07:00 WIB","12:00 WIB","Depends on the coin"], a:1, why:"00:00 UTC = 07:00 WIB (UTC+7)."}]},

{ id:"mtf", slot:{ after:1, w:"chart:trend" }, title:"Multi-timeframe analysis",
body:`
<p>Every chart sits inside a bigger one. Multi-timeframe analysis stops you trading against the dominant force.</p>
<h3>The three-chart method</h3>
<ul>
<li><b>Higher timeframe (HTF)</b> — direction and key levels (e.g. daily).</li>
<li><b>Setup timeframe</b> — where you find the pattern (e.g. 4H).</li>
<li><b>Trigger timeframe</b> — precise entry and tight invalidation (e.g. 1H or 15m).</li>
</ul>
<p>A factor of about 4–6 between them works well: 1D / 4H / 1H for swing trades, 4H / 1H / 15m for day trades.</p>
<h3>Alignment</h3>
<ul>
<li>All three agree (e.g. daily uptrend, 4H pullback to support, 1H breaks back up) → best trades.</li>
<li>HTF against you → smaller size, quicker targets, or skip.</li>
<li>Price right into a big HTF level → expect a reaction there, even if the lower timeframe looks strong.</li>
</ul>
<h3>Mistakes</h3>
<ul>
<li><b>Timeframe hopping</b>: switching charts until one agrees with the trade you already want. Decide your three timeframes in advance.</li>
<li>Managing a 4H trade on a 1-minute chart — noise will shake you out.</li>
</ul>
<div class="key">Takeaway: higher timeframe for "what", middle for "where", lower for "when" — chosen before you look.</div>`,
quiz:[
{q:"For a swing trade, a sensible timeframe set is…", o:["1m / 3m / 5m","1D / 4H / 1H","1W / 1M / 1Y","1H only"], a:1},
{q:"Daily trend is down; the 15m chart shows a strong rally. Sensible action?", o:["Big long","Smaller size or wait — you're against the HTF","Max leverage long, since the 15m rally is strong","Ignore the daily"], a:1},
{q:"What is 'timeframe hopping'?", o:["Using three timeframes to plan one trade: higher, middle, lower","Switching charts until one confirms what you want","Trading weekends","Using log scale"], a:1}]},

{ id:"trendlines", slot:{ after:1, w:"chart:swinglow" }, title:"Trendlines and channels",
body:`
<p>A trendline connects swing lows in an uptrend (or swing highs in a downtrend). It visualises the trend's slope and gives a dynamic support/resistance.</p>
<h3>Drawing them honestly</h3>
<ul>
<li>Two touches draw a line; a <b>third touch</b> confirms it.</li>
<li>Connect wicks or bodies, but be consistent. Don't force a line through candles.</li>
<li>Use <b>log scale</b> for long-term crypto trendlines; lines drawn on linear scale break much earlier.</li>
<li>Very steep lines (parabolic moves) don't last — expect them to break and the trend to slow.</li>
</ul>
<h3>Channels</h3>
<p>Draw a parallel line through the opposite swings. Price oscillating inside a channel gives trade zones: buy near the lower line in an up-channel, take profit near the upper line.</p>
<h3>Breaks</h3>
<p>A trendline break means the trend is <b>changing pace</b>, not necessarily reversing — it may go sideways. The stronger signal is a break of <b>structure</b> (the last higher low). A break followed by a retest from the other side is a classic entry.</p>
<h3>The honest caveat</h3>
<p>Trendlines are subjective: two traders draw two different lines. Use them alongside horizontal levels and structure, not alone.</p>
<div class="key">Takeaway: trendlines show slope and rhythm; structure and horizontal levels decide.</div>`,
quiz:[
{q:"How many touches confirm a trendline?", o:["One","Two draw it; a third confirms","Ten","None needed if the line looks right to you"], a:1},
{q:"An uptrend line breaks. Most accurate reading?", o:["A guaranteed reversal — flip your position to short","The trend is changing pace; check structure","Buy more","Nothing happened"], a:1},
{q:"Why use log scale for multi-year crypto trendlines?", o:["It looks nicer","Percentage moves are shown consistently","Exchanges require it for charts longer than a year","It removes wicks"], a:1}]},

{ id:"patterns", slot:{ after:1, w:"chart:sweep" }, title:"Classic chart patterns",
body:`
<p>Chart patterns are recurring shapes created by the battle between buyers and sellers. They are useful <b>context</b>, not certainty.</p>
<h3>Reversal patterns</h3>
<ul>
<li><b>Head and shoulders</b>: three peaks, middle highest; the neckline joins the lows between them. Confirmed by a <b>close below the neckline</b>. Measured target ≈ head-to-neckline height projected down. Inverse version at bottoms.</li>
<li><b>Double top / bottom</b>: two failed attempts at the same level, confirmed by breaking the middle low/high.</li>
</ul>
<h3>Continuation patterns</h3>
<ul>
<li><b>Flags and pennants</b>: a sharp move ("pole"), then a short tight pause against it. Breakout usually continues the pole's direction.</li>
<li><b>Triangles</b>: ascending (flat top, rising lows — usually bullish), descending (flat bottom, falling highs — usually bearish), symmetrical (neutral; trade the break).</li>
<li><b>Wedges</b>: converging lines sloping the same way. Rising wedges often break down; falling wedges often break up.</li>
</ul>
<h3>How to use them</h3>
<ul>
<li>Wait for confirmation (a candle <b>close</b> beyond the line), ideally with volume.</li>
<li>Place the stop where the pattern is invalidated (e.g. back inside the triangle, above the right shoulder).</li>
<li>Measured-move targets are rough guides — check them against real levels.</li>
<li><b>Failed patterns are signals too.</b> A breakout that quickly reverses traps traders and often runs hard the other way.</li>
</ul>
<p>Large studies of chart patterns find modest edges at best and high failure rates. That is fine with good risk management — it's never fine without it.</p>
<div class="key">Takeaway: patterns tell you where to look and where you're wrong; your stop protects you when they fail.</div>`,
quiz:[
{q:"When is a head and shoulders top confirmed?", o:["When the right shoulder forms","On a close below the neckline","At the head","Never"], a:1},
{q:"A flag usually breaks…", o:["Against the pole","In the direction of the pole","Sideways","Randomly with no tendency"], a:1},
{q:"A breakout above a triangle quickly falls back inside. This is…", o:["Meaningless","A failed pattern — often a signal the other way","A guaranteed rally","A reason to remove your stop and give the trade more room"], a:1},
{q:"Best stop for a triangle breakout long?", o:["At entry","Back inside the triangle, beyond the last swing","10% below entry, so normal volatility can't touch it","No stop"], a:1}]},

{ id:"volume", slot:{ after:1, w:"chart:volume" }, title:"Volume, VWAP and volume profile",
body:`
<h3>Volume basics</h3>
<ul>
<li>Moves on <b>rising volume</b> show conviction; moves on falling volume show fading interest.</li>
<li><b>Climax volume</b> (a huge spike after a long move) often marks exhaustion.</li>
<li>Breakouts on high volume hold more often than quiet ones.</li>
</ul>
<h3>VWAP</h3>
<p>Volume-weighted average price = the average price paid, weighted by volume, since a starting point. Daily VWAP resets each day; <b>anchored VWAP</b> starts from an event you choose (a big low, a news candle). Institutions benchmark fills against it. Price above VWAP = buyers in control for that period; VWAP often acts as support/resistance.</p>
<h3>Volume profile</h3>
<p>Shows volume traded <b>at each price</b> (horizontal histogram) instead of each time period.</p>
<ul>
<li><b>POC</b> (point of control): price with the most volume — a magnet.</li>
<li><b>Value area</b>: range containing ~70% of volume.</li>
<li><b>High-volume nodes</b> act as support/resistance; <b>low-volume nodes</b> are gaps price moves through quickly.</li>
</ul>
<h3>Crypto caveat</h3>
<p>Volume is split across exchanges, and some smaller exchanges inflate volume with wash trading. Use volume from major exchanges or aggregated data.</p>
<div class="key">Takeaway: volume confirms or questions price. Where volume traded heavily, price tends to react.</div>`,
quiz:[
{q:"A breakout on very high volume compared to one on low volume is…", o:["Less reliable","More reliable","Identical","Always fake"], a:1},
{q:"What is the POC in a volume profile?", o:["Highest price","Price level with the most volume traded","The opening price of the session the profile covers","A type of order"], a:1},
{q:"Price tends to move quickly through…", o:["High-volume nodes","Low-volume nodes","VWAP","The POC"], a:1},
{q:"Why be careful with volume on small exchanges?", o:["It's delayed","It can be inflated by wash trading","It's in a different currency","It's always zero"], a:1}]},

{ id:"momentum", slot:{ after:1, w:"chart:rsi" }, hook:{ q:"RSI is a 0–100 gauge of recent buying strength; above 70 is called overbought. In our charts (Mar 2024 – Dec 2026, a mostly falling market), when RSI was above 70, how often was price down more than 1 ATR ten candles later?", o:["About 5%", "About 30%", "About 60%", "About 85%"], a:1, why:"About 30%, close to the 33% for any candle. Overbought alone did not predict a drop: wait for structure to break before acting on it." }, title:"Momentum oscillators and divergence",
body:`
<p>Oscillators measure the <b>speed</b> of price moves. Used well they show strength, exhaustion and hidden weakness.</p>
<h3>RSI (14)</h3>
<p>Compares recent average gains with losses on a 0–100 scale. Classic levels 70/30, but in trends RSI shifts its range: in strong uptrends it often holds 40–80, in downtrends 20–60. RSI failing to reach 70 on a rally is itself information.</p>
<h3>MACD (12, 26, 9)</h3>
<p>MACD line = 12 EMA − 26 EMA; signal line = 9 EMA of the MACD; histogram = the difference. Crossovers and the zero line show momentum shifts. It lags — good for trend direction, poor for timing in ranges.</p>
<h3>Stochastic</h3>
<p>Where the close sits within the recent high–low range. Fast and noisy; best in ranges.</p>
<h3>Divergence</h3>
<ul>
<li><b>Regular bearish</b>: price makes a higher high, oscillator a lower high → momentum fading.</li>
<li><b>Regular bullish</b>: price lower low, oscillator higher low.</li>
<li><b>Hidden bullish</b> (continuation): price higher low, oscillator lower low — common on pullbacks in uptrends.</li>
</ul>
<p>Divergence can persist through several highs. Treat it as a <b>warning</b>, and wait for a price trigger (a structure break) before acting.</p>
<div class="key">Takeaway: oscillators describe momentum; price structure gives the signal. Divergence + a break of structure at a key level is a strong combination.</div>`,
quiz:[
{q:"Price makes a higher high, RSI a lower high. This is…", o:["Regular bearish divergence","Hidden bullish divergence","Regular bullish divergence","Nothing"], a:0},
{q:"In a strong uptrend, RSI often ranges between…", o:["0–30","20–60","40–80","Exactly 50"], a:2},
{q:"MACD line is calculated as…", o:["RSI − 50","12 EMA − 26 EMA","Volume × price","High − low"], a:1},
{q:"You see bearish divergence. Best action?", o:["Short immediately, before the reversal gets going","Wait for a price trigger like a structure break","Buy more","Ignore price"], a:1}]},

{ id:"fibonacci", slot:{ after:1, w:"chart:fib" }, title:"Fibonacci and other measuring tools",
body:`
<h3>Fibonacci retracements</h3>
<p>Drawn from a swing low to swing high (or the reverse), showing levels at <b>38.2%, 50%, 61.8%</b> (and 78.6%) of the move. Pullbacks in healthy trends often stall in the 38.2–61.8% zone. (50% is not a Fibonacci ratio, but traders watch it anyway.)</p>
<h3>Extensions</h3>
<p>1.272 and 1.618 projections of a move are used as profit targets beyond the prior high.</p>
<h3>Why they "work" — and when they don't</h3>
<ul>
<li>There is no strong evidence markets obey Fibonacci ratios. They partly work because many traders watch them (self-fulfilling) and because pullbacks have to stop <i>somewhere</i> in that range.</li>
<li>Different swing choices give different levels — easy to fit after the fact.</li>
</ul>
<h3>Use confluence</h3>
<p>A Fibonacci level is worth attention only when it lines up with something real: a prior support/resistance, a volume node, a moving average, a round number. Three tools pointing to the same zone beat one magic ratio.</p>
<h3>Other measuring tools</h3>
<p>Measured moves (pattern height projected), ATR multiples for targets, and prior swing lengths do the same job with fewer illusions.</p>
<div class="key">Takeaway: Fibonacci is a map of where pullbacks often pause — useful with confluence, dangerous as a belief system.</div>`,
quiz:[
{q:"Most-watched Fibonacci retracement zone?", o:["0–10%","38.2–61.8%","90–100%","161.8%"], a:1},
{q:"Is 50% a Fibonacci ratio?", o:["Yes","No, but traders watch it","Only on BTC","Only on weekly charts"], a:1},
{q:"A 61.8% retracement lines up with prior resistance-turned-support and the 50 MA. This is…", o:["Confluence — a stronger zone","Meaningless","A reason to skip","A guaranteed bounce from that level"], a:0}]},

{ id:"theories", slot:{ after:1, w:"chart:trend" }, hook:{ q:"Dow says trends persist. In our charts (Mar 2024 – Dec 2026, a mostly falling market), after price rose more than 3 ATR in 20 candles, how often did it rise more than another 1 ATR over the next 10?", o:["About 10%", "About 27%", "About 60%", "About 90%"], a:1, why:"About 27%, barely above the 24% for any candle. A strong run alone is no edge; in this falling sample the next move was more often down (35%)." }, title:"Classic market theories: Dow, Wyckoff, Elliott",
body:`
<p>Professional technicians learn the classic theories — not as gospel, but because their ideas run through everything else.</p>
<h3>Dow Theory (1900s)</h3>
<ul><li>Markets have three trends: primary (months–years), secondary (weeks–months corrections), minor (days).</li>
<li>Trends have phases: accumulation, public participation, distribution.</li>
<li>A trend persists until clear signals say it has reversed — the root of "higher highs and higher lows".</li>
<li>Volume should confirm the trend.</li></ul>
<h3>Wyckoff method</h3>
<ul><li>Large players ("the composite man") <b>accumulate</b> in ranges after declines and <b>distribute</b> in ranges after advances.</li>
<li>Key events: a <b>spring</b> (a false break below the range that reverses up) and an <b>upthrust</b> (a false break above that reverses down).</li>
<li>Very relevant to crypto's liquidity sweeps and ranges.</li></ul>
<h3>Elliott Wave</h3>
<ul><li>Trends move in 5 waves with the trend (1–5) and corrections in 3 (A–B–C), nested at every timeframe.</li>
<li>Highly subjective: wave counts change constantly and can explain anything after the fact. Useful as a rough map of trend maturity (a "fifth wave" is late in a move), weak as a prediction engine.</li></ul>
<h3>Market cycle phases</h3>
<p>Accumulation → markup → distribution → markdown. Recognising which phase you're in tells you which strategies fit.</p>
<div class="key">Takeaway: Dow gives you trend logic, Wyckoff gives you range logic, Elliott gives you trend maturity — none gives certainty.</div>`,
quiz:[
{q:"In Wyckoff terms, a false break below a range that quickly reverses up is a…", o:["Upthrust","Spring","Fifth wave","Neckline"], a:1},
{q:"Elliott Wave's main weakness?", o:["Too few waves","Highly subjective counts that change after the fact","Only works on BTC","It requires options data that most retail traders can't access"], a:1},
{q:"Dow Theory's idea that a trend continues until clear reversal signals is the root of…", o:["RSI","Higher highs / higher lows structure","Funding rates staying positive or negative","Fibonacci"], a:1},
{q:"Market cycle phase order?", o:["Markup → accumulation → markdown → distribution","Accumulation → markup → distribution → markdown","Distribution → accumulation → markup → markdown","There are no phases"], a:1}]},
];
