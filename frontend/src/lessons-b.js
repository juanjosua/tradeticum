// New lessons for units 4–6 (market internals, fundamentals & macro, strategies).
export const B = [
{ id:"liquidity", slot:{ after:1, w:"chart:sweep" }, title:"Liquidity, slippage and market makers",
body:`
<p><b>Liquidity</b> is how much you can buy or sell without moving the price. It decides your real costs and how far your stop can slip.</p>
<h3>Measuring it</h3>
<ul>
<li><b>Spread</b>: gap between best bid and ask.</li>
<li><b>Depth</b>: total size resting within e.g. ±1–2% of the price. Many data sites show "2% depth" per exchange.</li>
<li><b>Slippage</b>: difference between expected and actual average fill. A market order larger than the depth near the top of the book "walks the book" through worse prices.</li>
</ul>
<h3>Market makers</h3>
<p>Market makers continuously quote both sides and earn the spread (and maker rebates). They provide most liquidity — and pull it when volatility spikes, which is why spreads widen and stops slip during news and crashes.</p>
<h3>When liquidity is thin</h3>
<ul>
<li>Small-cap alts, new listings, weekends, holiday periods, and the minutes around big news.</li>
<li>Thin books make price easy to push: stop hunts and fake breakouts are more common.</li>
</ul>
<h3>Practical rules</h3>
<ul>
<li>Keep your order size a small fraction of the visible depth.</li>
<li>Expect stops to fill worse than planned in fast markets — budget for it in your risk.</li>
<li>Prefer coins and pairs with deep books while learning.</li>
</ul>
<div class="key">Takeaway: liquidity is a cost and a risk. Trade where it is deep; size down where it is thin.</div>`,
quiz:[
{q:"Your market order is larger than the size at the best ask. What happens?", o:["It's rejected","It fills through worse prices (slippage)","It fills at the best ask for the whole size","It becomes a limit order"], a:1},
{q:"Why do spreads widen during big news?", o:["Exchange fees rise automatically during news events","Market makers pull quotes when risk rises","Exchanges close","Funding resets"], a:1},
{q:"Where are stop hunts more common?", o:["Deep BTC books","Thin, illiquid markets","Stablecoin pairs","Nowhere"], a:1}]},

{ id:"volatility", slot:{ after:1, w:"scen" }, title:"Volatility: measuring and trading it",
body:`
<h3>Realised vs implied</h3>
<ul>
<li><b>Realised (historical) volatility</b>: how much price actually moved. Annualised ≈ standard deviation of daily returns × √365 for crypto (it trades every day).</li>
<li><b>Implied volatility (IV)</b>: the volatility priced into options — the market's forecast. Deribit's DVOL index is the crypto equivalent of the VIX.</li>
</ul>
<p>BTC has historically had annualised volatility of roughly 40–80%; many alts double that. That means a "normal" BTC day is a 2–4% range.</p>
<h3>How volatility behaves</h3>
<ul>
<li><b>Clustering</b>: volatile days follow volatile days; quiet follows quiet.</li>
<li><b>Compression → expansion</b>: long quiet ranges (narrow Bollinger Bands — lines 2 standard deviations around a 20-period average that pinch together when price is quiet — and low ATR) tend to end in big moves. Direction is unknown — the size of the move is the signal.</li>
<li>Volatility spikes on sell-offs more than on rallies (fear is faster than greed).</li>
</ul>
<h3>Using it</h3>
<ul>
<li>Set stops and targets in ATR multiples, so they adapt to conditions.</li>
<li>Size down when volatility is high; your dollar risk stays the same.</li>
<li>Expect breakout strategies to work better after compression, mean reversion to work better when volatility is falling.</li>
</ul>
<div class="key">Takeaway: volatility tells you how far price is likely to move, not which way. Let it set your stop distance and size.</div>`,
quiz:[
{q:"Implied volatility comes from…", o:["Past prices","Options prices","Funding rates","Volume"], a:1},
{q:"A long, very tight range with low ATR often leads to…", o:["Continued silence forever","A large move (direction unknown)","A guaranteed rally","Exchange delisting"], a:1},
{q:"Volatility rises sharply. With fixed dollar risk you should…", o:["Increase size to make up for the bigger moves","Reduce size (wider stops)","Remove stops","Ignore it"], a:1},
{q:"Why annualise crypto volatility with √365 rather than √252?", o:["Tradition","Crypto trades every day of the year","It gives smaller numbers","Exchanges require it"], a:1}]},

{ id:"derivdata", slot:{ after:1, w:"scen" }, title:"Reading derivatives data: funding, open interest, liquidations",
body:`
<p>Derivatives data shows how traders are <b>positioned</b>. Crowded positions are fuel for sharp moves the other way.</p>
<h3>Open interest (OI)</h3>
<p>OI = total open contracts. It rises when new positions open and falls when they close.</p>
<table><tr><th>Price</th><th>OI</th><th>Usual reading</th></tr>
<tr><td>Up</td><td>Up</td><td>New longs entering (leveraged rally)</td></tr>
<tr><td>Up</td><td>Down</td><td>Short covering</td></tr>
<tr><td>Down</td><td>Up</td><td>New shorts entering</td></tr>
<tr><td>Down</td><td>Down</td><td>Longs closing / being liquidated</td></tr></table>
<h3>Funding</h3>
<p>Persistently high positive funding = longs crowded and paying to stay in. Negative funding = shorts crowded. Extremes often come near local tops/bottoms — but funding can stay extreme in strong trends.</p>
<h3>Liquidations</h3>
<p>Leveraged positions get force-closed in cascades: liquidated longs sell, pushing price lower, liquidating more longs. <b>Liquidation heatmaps</b> estimate where clusters of liquidation prices sit; price is often drawn to them.</p>
<h3>Other gauges</h3>
<ul><li><b>Basis</b> on dated futures (euphoria vs fear).</li>
<li><b>Long/short ratio</b> (accounts, often retail): extremes are contrarian hints.</li>
<li><b>Spot vs perp leadership</b>: rallies led by spot buying are healthier than perp-driven ones.</li></ul>
<div class="key">Takeaway: use positioning data as context. High OI + extreme funding + price into a level = conditions for a squeeze, not a signal by itself.</div>`,
quiz:[
{q:"Price rising while open interest falls usually means…", o:["New longs","Short covering","New shorts","Nothing"], a:1},
{q:"Funding is very high and OI at record levels after a rally. Main risk?", o:["Longs are crowded — a long squeeze is possible","Shorts are crowded and will be forced to cover soon","No risk","Exchange downtime"], a:0},
{q:"What is a liquidation cascade?", o:["Exchange fee schedule","Forced closes pushing price, triggering more forced closes","A type of limit order that fills in several steps as price falls","Daily funding"], a:1},
{q:"Which rally is usually healthier?", o:["Driven by spot buying","Driven only by leveraged perp longs","Both identical","Neither"], a:0}]},

{ id:"orderflow", slot:{ after:1, w:"chart:sweep" }, title:"Order flow and the order book",
body:`
<p>Order flow is the study of actual transactions — who is hitting whom. It matters most for short-term traders.</p>
<h3>Aggressive vs passive</h3>
<p>Every trade has a passive side (a resting limit order) and an aggressive side (a market order). <b>Aggressive buyers</b> lift the ask; aggressive sellers hit the bid.</p>
<h3>Tools</h3>
<ul>
<li><b>Time &amp; sales (tape)</b>: every trade printed with size and side.</li>
<li><b>Delta</b>: aggressive buy volume − aggressive sell volume for a candle. <b>CVD</b> (cumulative volume delta) adds it up over time.</li>
<li><b>Footprint charts</b>: buy/sell volume at each price inside each candle.</li>
<li><b>Order book heatmaps</b>: resting limit orders over time.</li>
</ul>
<h3>Patterns</h3>
<ul>
<li><b>Absorption</b>: heavy aggressive selling but price doesn't fall — a large passive buyer is absorbing. Often precedes a bounce.</li>
<li><b>Divergence</b>: price makes a new high but CVD doesn't — buying pressure is weaker than it looks.</li>
<li><b>Spot CVD vs perp CVD</b>: who is really buying.</li>
</ul>
<h3>Traps</h3>
<p>Large visible orders can be <b>spoofing</b> — placed to influence others, then cancelled before they fill. Illegal in regulated markets, common in crypto. Never trust a wall just because it is big.</p>
<div class="key">Takeaway: order flow shows the fight behind each candle. Powerful for timing; noisy and easy to over-read for swing traders.</div>`,
quiz:[
{q:"Delta for a candle is…", o:["High − low","Aggressive buy volume − aggressive sell volume","Close − open","Funding rate × open interest at the candle's close"], a:1},
{q:"Heavy market selling but price holds steady suggests…", o:["Absorption by passive buyers","An imminent crash as sellers overwhelm the book","Exchange error","High funding"], a:0},
{q:"A huge bid wall disappears as price approaches. Likely…", o:["Spoofing","Liquidation","Funding payment","Normal market making only"], a:0}]},

{ id:"options", hook:{ q:"You buy a call for a $200 premium. What's the most you can lose?", o:["$200, the premium", "Unlimited", "However far the coin falls", "Your whole account"], a:0, why:"A buyer's maximum loss is the premium paid. It's the seller who carries the open-ended risk." }, title:"Options basics for crypto traders",
body:`
<p>Even if you never trade options, their data tells you what large players expect.</p>
<h3>The basics</h3>
<ul>
<li><b>Call</b>: right (not obligation) to buy at the <b>strike</b> before/at <b>expiry</b>. <b>Put</b>: right to sell.</li>
<li>The buyer pays a <b>premium</b>; maximum loss = premium. The seller receives the premium and takes the risk — selling uncovered calls has unlimited loss.</li>
<li>In the money (ITM), at the money (ATM), out of the money (OTM).</li>
</ul>
<h3>The Greeks</h3>
<ul>
<li><b>Delta</b>: how much the option moves per $1 move in the underlying (≈ probability of finishing ITM).</li>
<li><b>Gamma</b>: how fast delta changes.</li>
<li><b>Theta</b>: time decay — options lose value every day, hurting buyers.</li>
<li><b>Vega</b>: sensitivity to implied volatility.</li>
</ul>
<h3>Crypto options market</h3>
<p>Deribit dominates BTC and ETH options. Big monthly and quarterly expiries (last Friday of the month, 08:00 UTC) can pin price near heavily traded strikes.</p>
<h3>Data worth watching</h3>
<ul>
<li><b>Implied volatility</b> (DVOL): expected movement.</li>
<li><b>Skew</b>: puts priced above calls = demand for downside protection (fear).</li>
<li><b>Put/call ratios</b> and open interest by strike: where big positions sit.</li>
</ul>
<h3>Practical use</h3>
<p>A put can hedge a spot holding like insurance. Beginners should not sell options — the small steady premiums hide rare, huge losses.</p>
<div class="key">Takeaway: buy options only with money you'd risk anyway; read options data for sentiment and expected volatility.</div>`,
quiz:[
{q:"Maximum loss when buying an option?", o:["Unlimited","The premium paid","The strike price","Twice the premium"], a:1},
{q:"Theta hurts option…", o:["Buyers (value decays each day)","Sellers, because they must pay it each day","Nobody","Only puts"], a:0},
{q:"Puts much more expensive than calls (negative skew) signals…", o:["Demand for downside protection","Euphoria — traders expect prices to rise","No information","Low volatility"], a:0},
{q:"Why should beginners avoid selling uncovered options?", o:["Fees","Rare but huge (even unlimited) losses","They never pay out because the premium is too small","It's illegal"], a:1}]},

{ id:"macro", hook:{ q:"Interest rates rise and borrowing gets more expensive. What tends to happen to speculative assets like crypto?", o:["They tend to rise", "They tend to come under pressure", "Nothing, crypto has no link to interest rates at all", "They always crash"], a:1, why:"Higher rates make cash and bonds more attractive and borrowing dearer, which tends to weigh on speculative assets. A tendency, not a law." }, title:"Macro: rates, liquidity and the dollar",
body:`
<p>Crypto doesn't trade in a vacuum. Since 2020, global liquidity and risk appetite have driven much of its direction.</p>
<h3>The main drivers</h3>
<ul>
<li><b>Interest rates</b>: higher rates make cash and bonds attractive and borrowing expensive → bad for speculative assets. Rate cuts and expectations of cuts tend to support crypto.</li>
<li><b>Liquidity</b>: central bank balance sheets and money supply growth. Expanding liquidity has coincided with crypto bull runs (2020–21); tightening with bear markets (2022).</li>
<li><b>US dollar (DXY)</b>: a strong dollar tends to weigh on crypto; a weak dollar supports it (a tendency, not a law).</li>
<li><b>Risk-on / risk-off</b>: BTC often trades like a high-beta tech stock, correlated with the Nasdaq in stress periods.</li>
<li><b>ETF flows</b>: US spot Bitcoin ETFs (launched January 2024) and Ether ETFs (July 2024) brought daily flows that now matter for price.</li>
<li><b>Stablecoin supply</b>: growing stablecoin supply = more dry powder in crypto.</li>
</ul>
<h3>The key US data</h3>
<p>CPI (inflation), FOMC rate decisions and press conferences, jobs reports (NFP), and PCE. Surprises versus expectations move everything at once.</p>
<h3>How to use macro</h3>
<p>Macro sets the <b>tide</b>, not your entry. Use it to choose bias and size: swim with an expanding-liquidity tide, be more careful against a tightening one, and be flat or small into major releases.</p>
<div class="key">Takeaway: know the macro backdrop and the calendar; let charts handle timing.</div>`,
quiz:[
{q:"Rising interest rates are generally…", o:["Good for speculative assets","Bad for speculative assets","Irrelevant to crypto","Only good for altcoins"], a:1},
{q:"A rising US dollar index (DXY) tends to…", o:["Support crypto","Weigh on crypto","Have no relation","Pause trading"], a:1},
{q:"What moves markets on a CPI release?", o:["The number itself, whether it is high or low","The surprise versus expectations","The time of day","Funding"], a:1},
{q:"Best role for macro in your trading?", o:["Exact entries","Bias and position size","Stop placement","Choosing indicators"], a:1}]},

{ id:"cycles", hook:{ q:"The 'four-year cycle' says Bitcoin peaks 12–18 months after a halving. How many cycles is that pattern based on?", o:["Dozens", "Three or four", "Over a century of data", "Only one"], a:1, why:"Three or four data points is a tiny sample, and each cycle also lined up with changes in global liquidity. Use cycles as context, never as a calendar." }, title:"Crypto cycles: halvings, dominance, alt seasons",
body:`
<h3>The four-year pattern</h3>
<p>Bitcoin's supply issuance halves every 210,000 blocks (~4 years: 2012, 2016, 2020, 2024). Past cycles followed a rhythm: a bull peak roughly 12–18 months after the halving (late 2013, late 2017, late 2021), then a bear market with 75–85% drawdowns from the top.</p>
<p><b>Caution</b>: that is three or four data points. Each cycle also coincided with global liquidity changes, and the ETF era may change the pattern. Use cycles as context, never as a calendar.</p>
<h3>Rotation</h3>
<p>A common sequence in bull markets: BTC leads → ETH → large caps → small caps and memecoins ("alt season"). BTC dominance falling and ETH/BTC rising are signs money is rotating outward. Late-cycle signs: memecoin mania, extreme funding, mainstream hype.</p>
<h3>Bear markets</h3>
<p>Alts often fall 90%+ and many never recover. Liquidity dries up, rallies are sold. Capital preservation and short-side or no trading is the job.</p>
<h3>Narratives</h3>
<p>Within cycles, money chases stories (DeFi, NFTs, L2s, AI, memes, RWA). Narratives rotate quickly; being early matters, holding too long hurts.</p>
<div class="key">Takeaway: know which phase of the cycle you are probably in, and adjust aggression — but never bet the account on history repeating.</div>`,
quiz:[
{q:"How often does Bitcoin's block reward halve?", o:["Every year","About every 4 years (210,000 blocks)","Every 10 years, on a fixed calendar date","Randomly"], a:1},
{q:"Typical sequence of rotation in past bull markets?", o:["Small caps → BTC","BTC → ETH → large caps → small caps","Stablecoins → BTC only, never into altcoins","No pattern"], a:1},
{q:"Why not treat the 4-year cycle as a calendar?", o:["It's illegal","Very few data points and changing market structure","It always works","Exchanges ban trading strategies based on halving dates"], a:1}]},

{ id:"tokenomics", slot:{ after:1, w:"scen" }, title:"Tokenomics: supply, unlocks and valuation",
body:`
<p>For altcoins, supply mechanics can matter more than the chart. Selling pressure from new tokens is relentless.</p>
<h3>Supply terms</h3>
<ul>
<li><b>Circulating supply</b>: tokens tradeable now.</li>
<li><b>Total / max supply</b>: everything that exists or ever will.</li>
<li><b>FDV</b> (fully diluted valuation) = price × max supply.</li>
</ul>
<p>A coin with $500M market cap but $10B FDV has <b>95% of its supply still to come</b>. That supply goes to teams, investors and incentives who will sell.</p>
<h3>Unlocks and vesting</h3>
<ul>
<li>Team and VC tokens typically vest over years with a <b>cliff</b> (a large unlock at once).</li>
<li>Large unlocks (several % of circulating supply) often see selling into and after the date. Unlock calendars are public — check them.</li>
<li>"Low float, high FDV" launches are designed to look scarce; they have historically underperformed.</li>
</ul>
<h3>Demand side</h3>
<ul><li>Does the token have real use or revenue (fees, burns, buybacks, staking yield from real income)?</li>
<li>Inflation from staking rewards dilutes non-stakers.</li>
<li>Who holds it: concentrated whale/insider wallets are a risk.</li></ul>
<div class="key">Takeaway: before holding an alt for weeks, check FDV vs market cap and the unlock calendar. Supply you can see coming is supply that will hit the market.</div>`,
quiz:[
{q:"FDV is…", o:["Price × circulating supply","Price × maximum supply","Daily volume","Treasury balance"], a:1},
{q:"Market cap $500M, FDV $10B. What does this imply?", o:["Low future supply","Most supply is not yet circulating — dilution ahead","The coin is cheap because its market cap is far below its FDV","Nothing"], a:1},
{q:"A large cliff unlock (8% of circulating supply) is next week. Typical risk?", o:["Selling pressure","Guaranteed pump","None","Lower fees"], a:0}]},

{ id:"onchain", hook:{ q:"Coins are moving off exchanges into private wallets. How is that usually read?", o:["Holders getting ready to sell", "Usually accumulation", "A sign of a hack", "It means nothing"], a:1, why:"Coins sent to an exchange are often about to be sold; coins leaving for self-custody are usually being held. A reading, not a guarantee." }, title:"On-chain analysis basics",
body:`
<p>Public blockchains let you see what holders actually do. On-chain data is most useful for swing and position traders.</p>
<h3>Flows</h3>
<ul>
<li><b>Exchange inflows</b>: coins sent to exchanges, often to sell. Big inflows from whales can precede selling.</li>
<li><b>Exchange outflows / falling reserves</b>: coins moving to self-custody — usually read as accumulation.</li>
<li><b>Stablecoin inflows to exchanges</b>: buying power arriving.</li>
</ul>
<h3>Valuation metrics (Bitcoin)</h3>
<ul>
<li><b>Realised price</b>: average price at which all coins last moved — the market's cost basis.</li>
<li><b>MVRV</b>: market value ÷ realised value. Historically very high values marked tops and values below 1 marked bear-market bottoms.</li>
<li><b>SOPR</b>: whether coins moved are sold at profit (>1) or loss (<1).</li>
<li>Long-term vs short-term holder behaviour: long-term holders distributing into strength is a late-cycle sign.</li>
</ul>
<h3>Activity</h3>
<p>Active addresses, transaction counts and fees show usage; for smart-contract chains also TVL and protocol revenue.</p>
<h3>Caveats</h3>
<p>Exchange wallet labels are imperfect, internal exchange transfers create noise, and many metrics are slow. Providers include Glassnode, CryptoQuant and others; free tiers are enough to learn.</p>
<div class="key">Takeaway: on-chain data tells you about holders' behaviour and cycle position — a backdrop for bias, not a trigger for entries.</div>`,
quiz:[
{q:"Large BTC exchange inflows from whale wallets often suggest…", o:["Potential selling","Long-term accumulation","Nothing","Mining difficulty change"], a:0},
{q:"MVRV below 1 has historically coincided with…", o:["Cycle tops and euphoric peaks","Deep bear-market lows","Halvings","Nothing"], a:1},
{q:"Best use of on-chain data?", o:["Scalping entries on the 1-minute chart","Backdrop for swing/position bias","Setting leverage","Choosing fees"], a:1}]},

{ id:"events", slot:{ after:1, w:"scen" }, title:"News, events and sentiment",
body:`
<h3>The calendar</h3>
<ul>
<li><b>Macro</b>: CPI and jobs data (08:30 New York time), FOMC decisions (14:00 New York time, press conference 30 minutes later). In WIB these land late evening or night.</li>
<li><b>Crypto-specific</b>: token unlocks, exchange listings/delistings, network upgrades, options expiries, ETF decisions, regulatory rulings.</li>
</ul>
<h3>Trading around events</h3>
<ul>
<li>Spreads widen and stops slip in the first minutes. Many pros are flat or small into big releases.</li>
<li>"Buy the rumour, sell the news": anticipated good news is often priced in before it happens.</li>
<li>You are the last to hear news. Headlines hit algorithms first; chasing the first candle is usually buying from them.</li>
<li>Unexpected events — hacks, exchange failures, enforcement actions — cause gaps and cascades. That is why you always have a stop and never over-leverage.</li>
</ul>
<h3>Sentiment</h3>
<ul>
<li><b>Fear &amp; Greed index</b>, social media volume, Google Trends, funding and long/short ratios.</li>
<li>Extremes are <b>contrarian</b>: euphoria near tops, despair near bottoms — but sentiment can stay extreme for a long time.</li>
<li>Beware influencers: many are paid to promote coins.</li>
</ul>
<div class="key">Takeaway: know what's scheduled, reduce risk into big events, and treat crowd sentiment extremes as warnings.</div>`,
quiz:[
{q:"What does 'buy the rumour, sell the news' mean?", o:["Good news always pumps the price after it is announced","Expected news is often priced in before it happens","Never read news","Only trade on rumours"], a:1},
{q:"Sensible approach right before a major CPI release?", o:["Max leverage to catch the move","Flat or reduced size","Remove stops","Add to losers"], a:1},
{q:"Extreme greed readings are best treated as…", o:["A buy signal","A contrarian warning","Irrelevant","A guaranteed top"], a:1}]},

{ id:"styles", slot:{ after:1, w:"chart:trend" }, title:"Trading styles and timeframes",
body:`
<table><tr><th>Style</th><th>Holding time</th><th>Typical chart</th><th>Demands</th></tr>
<tr><td>Scalping</td><td>Seconds–minutes</td><td>1m–5m, order flow</td><td>Full attention, very low fees, fast execution</td></tr>
<tr><td>Day trading</td><td>Minutes–hours, flat by day end</td><td>5m–1H</td><td>Hours of screen time daily</td></tr>
<tr><td>Swing trading</td><td>Days–weeks</td><td>1H–1D</td><td>~30–60 min a day, patience</td></tr>
<tr><td>Position trading</td><td>Weeks–months</td><td>1D–1W</td><td>Conviction, wide stops, macro view</td></tr></table>
<h3>Trade-offs</h3>
<ul>
<li>Shorter timeframes: more trades (faster feedback) but more noise, fees are a bigger share of each trade, and stress is higher.</li>
<li>Longer timeframes: fewer, cleaner signals, but wider stops (so smaller size) and you must sit through larger swings and funding costs.</li>
</ul>
<h3>Choosing</h3>
<p>Pick the style that fits your <b>schedule</b> and <b>temperament</b>, not the one that looks exciting. With a job or study, swing trading on 4H/1D fits best — set orders, check alerts, review at night.</p>
<p>Stick to one style while learning. Mixing them leads to scalps that turn into "investments" when they go wrong.</p>
<div class="key">Takeaway: your style must fit your life; most part-time traders do best swing trading.</div>`,
quiz:[
{q:"Why are fees more damaging for scalpers?", o:["Higher fee rates","Small targets make fees a large share of each trade","They pay funding","They can't use limit orders, so they always pay taker fees"], a:1},
{q:"Usually the most practical style for someone with a full-time job?", o:["Scalping","Day trading","Swing trading","None"], a:2},
{q:"A scalp goes against you and you decide to 'hold it long term'. This is…", o:["Good flexibility","A style-mixing mistake","Professional practice","Required by exchanges"], a:1}]},

{ id:"trendfollow", slot:{ after:1, w:"chart:emafilter" }, title:"Trend-following strategies",
body:`
<p>Trend following is one of the best-documented strategies across markets, and crypto trends hard.</p>
<h3>Typical rules</h3>
<ul>
<li><b>Filter</b>: only long when price is above a rising long MA (e.g. 100–200 day), only short below a falling one.</li>
<li><b>Entry</b>: breakout of an N-day high (the "Turtle" rules used 20 and 55 days) or pullback to a shorter MA.</li>
<li><b>Exit</b>: trailing stop (e.g. N-day low, a moving average, or a multiple of ATR). No fixed target — let winners run. (The checklist's "target ≥ 2R" rule then reads as "room to run ≥ 2R before the next major level".)</li>
</ul>
<h3>What to expect</h3>
<ul>
<li><b>Low win rate</b> (often 30–40%) and many small losses in sideways markets (whipsaws).</li>
<li>A few huge winners pay for everything. Missing them (by exiting early) destroys the edge.</li>
<li>Long flat or losing periods are normal. This is psychologically hard.</li>
</ul>
<h3>Crypto specifics</h3>
<ul>
<li>Most coins trend together, so "diversifying" across alts gives less protection than in traditional markets.</li>
<li>Funding costs on long perps eat into long-held trend trades — consider spot for longs.</li>
</ul>
<div class="key">Takeaway: trend following = cut losers fast, never cap winners, and accept a low win rate.</div>`,
quiz:[
{q:"Typical win rate of trend-following systems?", o:["80–90%","30–40%","100%","5%"], a:1},
{q:"How does trend following usually exit winners?", o:["Fixed 1R target","Trailing stop","Never","Random"], a:1},
{q:"When does trend following struggle?", o:["Strong trends","Sideways, choppy markets","High volume after a breakout","Bull markets"], a:1}]},

{ id:"meanrev", slot:{ after:1, w:"chart:meanrev" }, title:"Mean reversion and range trading",
body:`
<p>Mean reversion bets that stretched prices snap back toward an average. It is the opposite personality to trend following.</p>
<h3>Typical approaches</h3>
<ul>
<li><b>Range trading</b>: buy support, sell resistance in a clear sideways market.</li>
<li><b>Band extremes</b>: fade closes outside Bollinger Bands or RSI extremes back toward the mean.</li>
<li><b>VWAP reversion</b>: intraday price stretched far from VWAP tends to return.</li>
<li><b>Failed breakouts</b>: price breaks out of a range then closes back inside — fade it toward the other side.</li>
</ul>
<h3>What to expect</h3>
<ul>
<li><b>High win rate, small wins.</b> Feels great — until a range turns into a trend.</li>
<li>The danger is the tail: one trade that keeps going against you can erase dozens of wins. A hard stop is non-negotiable.</li>
<li>Works best in ranges, on lower timeframes, and when volatility is falling.</li>
</ul>
<h3>Never "average down"</h3>
<p>Adding to a fading position as it moves further against you turns a mean-reversion trade into an account killer. Plan entries in advance with a total risk cap.</p>
<div class="key">Takeaway: mean reversion = high win rate with hidden tail risk. Know the regime, and keep a hard stop.</div>`,
quiz:[
{q:"Typical profile of mean-reversion strategies?", o:["Low win rate, big wins, and no tail risk","High win rate, small wins, tail risk","No losses","Random"], a:1},
{q:"Biggest risk to a mean-reversion trade?", o:["The range turns into a trend","Low fees making you trade too often","Too many wins","Weekends"], a:0},
{q:"Price breaks above a range and closes back inside. A mean-reversion trader may…", o:["Buy the breakout","Fade it toward the range low","Ignore it","Double leverage long"], a:1}]},

{ id:"regimes", slot:{ after:1, w:"scen" }, title:"Market regimes: matching strategy to conditions",
body:`
<p>No strategy works in every market. Professionals first ask "what regime are we in?", then pick tools.</p>
<h3>Two axes</h3>
<table><tr><th></th><th>Low volatility</th><th>High volatility</th></tr>
<tr><td><b>Trending</b></td><td>Steady trend: pullback entries, trend following</td><td>Explosive trend: smaller size, trailing stops</td></tr>
<tr><td><b>Ranging</b></td><td>Quiet range: mean reversion, wait for breakout</td><td>Choppy: hardest — trade less or not at all</td></tr></table>
<h3>Measuring the regime</h3>
<ul>
<li><b>Trend</b>: slope of the 50/200 MA, higher highs/lows, ADX above ~25 (ADX, the Average Directional Index, is a 0–100 line that measures trend <i>strength</i>, not direction).</li>
<li><b>Volatility</b>: ATR relative to its own average, Bollinger Band width, DVOL.</li>
<li><b>Higher-timeframe context</b>: the daily regime matters more than the 15m one.</li>
</ul>
<h3>Practical rules</h3>
<ul>
<li>Write which regimes each setup is for. Don't run range trades in a strong trend, or breakout trades in chop.</li>
<li>In unclear or choppy regimes, cut size or stop trading. Doing nothing is a strategy.</li>
<li>Journal results by regime — it often explains "my strategy stopped working".</li>
</ul>
<div class="key">Takeaway: the regime picks the strategy, not your mood.</div>`,
quiz:[
{q:"Which regime is usually hardest to trade?", o:["Steady trend","Quiet range","High-volatility chop","Explosive trend"], a:2},
{q:"ADX above ~25 suggests…", o:["A trending market","A range","Low volume","High funding"], a:0},
{q:"Your mean-reversion setup keeps losing during a strong trend. Likely cause?", o:["Bad luck only","Strategy–regime mismatch","Exchange error","Too few indicators"], a:1}]},

{ id:"marketneutral", slot:{ after:1, w:"calc:funding" }, title:"Market-neutral trades: funding, basis and arbitrage",
body:`
<p>Not all professional trading is directional. Market-neutral trades aim to earn a spread while hedging price risk.</p>
<h3>Funding arbitrage</h3>
<p>Buy spot and short the same amount on the perp. Price moves cancel out; you collect funding while it is positive. Annualised returns of 10–30% occur in bull markets.</p>
<h3>Cash-and-carry (basis trade)</h3>
<p>Buy spot, sell a dated future above spot, hold to expiry. The basis converges to zero at expiry, locking in the difference.</p>
<h3>Cross-exchange arbitrage</h3>
<p>Buy where cheaper, sell where dearer. Mostly captured by fast bots; transfer times and withdrawal fees kill it for humans.</p>
<h3>The risks (they are real)</h3>
<ul>
<li><b>Funding can flip negative</b> — you start paying.</li>
<li><b>Liquidation of the short leg</b> in a fast rally if it's under-collateralised, leaving you with naked spot.</li>
<li><b>Exchange risk</b>: capital sits on exchanges (remember FTX).</li>
<li>Execution, fees, and capital efficiency: returns are on the full capital, not on margin.</li>
</ul>
<div class="key">Takeaway: market-neutral isn't risk-free — it swaps price risk for funding, liquidation and exchange risk.</div>`,
quiz:[
{q:"Funding arbitrage position?", o:["Long perp + long spot","Long spot + short perp","Short spot + short perp","Long options only"], a:1},
{q:"Main risk if funding turns negative?", o:["You start paying instead of receiving","Price risk doubles on both legs of the trade","Nothing","Exchange closes"], a:0},
{q:"Why is a cash-and-carry profit 'locked in'?", o:["Futures converge to spot at expiry","Exchanges guarantee the spread to hedged traders","Funding is fixed","Spot can't move"], a:0}]},
];
