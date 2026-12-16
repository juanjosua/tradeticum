// The curriculum. Order matters: survival (risk) comes before chart reading on purpose.
// CORE = the original lessons; A/B/C = later additions. Order and units are set in UNITS below.
import { A } from "./lessons-a.js";
import { B } from "./lessons-b.js";
import { C } from "./lessons-c.js";
import { WHY } from "./whys.js";

const CORE = [
{ id:"markets", slot:{ after:1, w:"calc:feeshare" }, unit:"1 · Foundations", title:"How crypto markets actually work",
body:`
<p>Before strategy, know the machine you are trading on. Every trade is you against an <b>order book</b> on an exchange.</p>
<h3>The order book</h3>
<p>Buyers post <b>bids</b>, sellers post <b>asks</b>. The gap between the best bid and best ask is the <b>spread</b>. Liquid coins (BTC, ETH) have tiny spreads; small coins can have huge ones, which is a hidden cost every time you enter and exit.</p>
<h3>Order types</h3>
<ul>
<li><b>Market order</b> — fills now at whatever price is available. You pay the spread and <b>taker</b> fee, and in thin markets you get <b>slippage</b> (a worse average price than you saw).</li>
<li><b>Limit order</b> — fills only at your price or better. Usually pays the cheaper <b>maker</b> fee, but may never fill.</li>
<li><b>Stop (stop-market)</b> — becomes a market order once price touches a trigger. This is how a stop-loss works. In a fast crash it can fill well past your stop.</li>
</ul>
<h3>Spot vs perpetual futures</h3>
<p><b>Spot</b>: you buy the actual coin. You can lose at most what you put in, and in the simple case you profit only when price goes up. (Shorting on spot needs borrowing — margin trading — covered in Derivatives.)</p>
<p><b>Perpetual futures (perps)</b>: a contract that tracks the price, with no expiry. You can go <b>long</b> or <b>short</b> and use <b>leverage</b>. To keep the perp near spot price, longs and shorts pay each other a <b>funding rate</b>, usually every 8 hours (some contracts every 1–4 hours). When everyone is long, longs pay shorts — holding a crowded position costs money.</p>
<h3>Fees are not small</h3>
<p>A typical taker fee is ~0.05% per side on perps, 0.1% on spot. Entering and exiting with market orders costs ~0.1% round trip. If your stop is 0.5% away, fees alone eat <b>a fifth of your risk</b> on every trade.</p>
<div class="key">Takeaway: every trade starts slightly negative (spread + fees + slippage). Your edge has to beat those costs before it makes a cent.</div>`,
quiz:[
{q:"You place a buy limit order below the current price. What happens?", o:["It fills immediately at the current market price, like a market order","It waits and only fills if price drops to your level or lower","It turns into a stop order","It is rejected"], a:1, why:"A limit order fills only at your price or better. Below market, it waits for price to come down."},
{q:"Which order type does a stop-loss usually use?", o:["Limit order","Stop-market order","Maker order","Funding order"], a:1, why:"A stop-market becomes a market order when triggered, so it exits even if price is moving fast (with possible slippage)."},
{q:"Funding is positive and high. Who pays whom?", o:["Shorts pay longs","Longs pay shorts","The exchange pays both","Nobody, it is just information"], a:1, why:"Positive funding means perps trade above spot because longs are crowded, so longs pay shorts."},
{q:"Round-trip fees are 0.1% and your stop is 0.4% away. Roughly what share of your risk is fees?", o:["2.5%","10%","25%","40%"], a:2, why:"0.1 / 0.4 = 25%. Tight stops make fees a big share of every loss and every win."},
{q:"Biggest hidden cost of trading a tiny, illiquid coin with market orders?", o:["Funding","Spread and slippage","Withdrawal fees","Taxes"], a:1, why:"Thin order books mean wide spreads and fills far from the price you saw."}]},

{ id:"survival", slot:{ after:1, w:"chart:noise" }, unit:"2 · Risk first", title:"Survival: risk a small, fixed % per trade",
body:`
<p>Professionals think about <b>how much they can lose</b> before how much they can make. The number one reason beginners blow up is not bad entries — it is betting too big.</p>
<h3>Drawdowns are asymmetric</h3>
<table><tr><th>Loss</th><th>Gain needed to get back</th></tr>
<tr><td>10%</td><td>11%</td></tr><tr><td>25%</td><td>33%</td></tr><tr><td>50%</td><td>100%</td></tr><tr><td>75%</td><td>300%</td></tr><tr><td>90%</td><td>900%</td></tr></table>
<p>Formula: <code>recovery = loss / (1 − loss)</code>. Deep holes are almost impossible to climb out of.</p>
<h3>The fixed-fractional rule</h3>
<p>Risk a fixed, small fraction of your account on each trade — commonly <b>0.5% to 1%</b>, never more than 2%. "Risk" means: <i>the amount you lose if your stop-loss is hit</i>. Not your position size, not your margin.</p>
<p>Even good traders hit losing streaks of 8–12 trades. At 1% risk, 10 losses in a row is about −10%. At 10% risk it is about −65%, and you are done.</p>
<h3>Daily and weekly limits</h3>
<p>Add a circuit breaker: stop trading for the day after e.g. −3%, or after 3 losses in a row. Losses make people trade worse (tilt), so the rule protects you from yourself.</p>
<div class="key">Takeaway: pick your risk % now (start at 0.5–1%) and never change it in the middle of a trade or a losing streak.</div>`,
quiz:[
{q:"You lose 50% of your account. What gain do you need to break even?", o:["50%","75%","100%","150%"], a:2, why:"0.5 / (1 − 0.5) = 1 → 100%."},
{q:"With a $2,000 account and 1% risk, how much may you lose if the stop is hit?", o:["$2","$20","$200","Depends on leverage"], a:1, why:"1% of $2,000 = $20. Leverage does not change how much you lose at the stop — position size does."},
{q:"'Risk' per trade means…", o:["Your position size","The margin you put up to open the position","What you lose if your stop is hit","Your leverage"], a:2, why:"Risk is the loss at the stop. Size is then calculated so that loss equals your chosen risk."},
{q:"Why stop after 3 losses in a row on a day?", o:["The market is closed","Losing streaks make decisions worse (tilt)","Exchanges limit trades","It improves win rate mathematically"], a:1, why:"It is a behavioural safety rule: tilted traders size up and break rules."},
{q:"Which risk per trade is reasonable for a learner?", o:["0.5–1%","5% (to grow faster)","10%","25%"], a:0}]},

{ id:"sizing", slot:{ after:1, w:"sandbox:sizing" }, tool:["/calc", "Set your account in the calculator →"], unit:"2 · Risk first", title:"Position sizing — the one formula you must know",
body:`
<p>You do not choose a position size by feel. You choose <b>where the trade is wrong</b> (the stop), then size so that being wrong costs exactly your risk.</p>
<div class="key"><b>Size (in coins) = Risk in $ ÷ |Entry − Stop|</b><br>Position value = Size × Entry</div>
<h3>Example</h3>
<p>Account $1,000, risk 1% = $10. Long BTC at $60,000, stop at $59,400 (distance $600).</p>
<p>Size = 10 ÷ 600 = <b>0.01667 BTC</b>, worth $1,000. If the stop is hit you lose 0.01667 × 600 = $10. ✔</p>
<p>Now a wider stop at $57,000 (distance $3,000): size = 10 ÷ 3,000 = 0.00333 BTC, worth $200. <b>Wider stop → smaller position, same dollar risk.</b></p>
<h3>Stop distance as a percent</h3>
<p>Often easier: <code>Position value = Risk $ ÷ stop%</code>. $10 risk with a 1% stop → $1,000 position. With a 0.25% stop → $4,000 position (now you need leverage to open it).</p>
<h3>Fees</h3>
<p>For precision, subtract expected fees from your risk first, or add them to the stop distance. On tight stops this matters a lot.</p>
<div class="key">Takeaway: stop first, size second. If the correct size feels too small to be "worth it", that is the trade telling you the stop is too wide for your account — skip it or find a better entry.</div>`,
quiz:[
{q:"Account $5,000, risk 1%, entry $100, stop $95. How many coins?", o:["10","50","100","500"], a:0, why:"Risk $50 ÷ $5 distance = 10 coins ($1,000 position)."},
{q:"You widen the stop but keep the same risk %. The position size should…", o:["Increase","Decrease","Stay the same","Double"], a:1, why:"Size = risk ÷ distance. Bigger distance → smaller size."},
{q:"Risk $20, stop 2% from entry. Position value?", o:["$40","$400","$1,000","$2,000"], a:2, why:"$20 ÷ 0.02 = $1,000."},
{q:"What should you decide FIRST when planning a trade?", o:["Leverage","Position size","Where the idea is invalidated (stop)","Profit target in dollars you want to make today"], a:2},
{q:"The correct size is tiny and feels pointless. Best response?", o:["Double the risk this once so the trade is worth it","Remove the stop","Skip it or find a tighter, valid entry","Use max leverage"], a:2}]},

{ id:"leverage", slot:{ after:1, w:"sandbox:leverage" }, hook:{ q:"Same trade, same stop. You raise leverage from 1× to 10×. What happens to your loss if the stop is hit?", o:["It's 10 times bigger", "It stays the same", "It's 10 times smaller", "It depends on the coin"], a:1, why:"Loss = position size × stop distance, and leverage changes neither. It only changes the margin the exchange locks up, until liquidation moves inside your stop." }, unit:"2 · Risk first", title:"Leverage and liquidation",
body:`
<p>Leverage is the most misunderstood tool in crypto. Here is the truth: <b>leverage does not change your risk — your position size and stop do.</b> Leverage only changes how much <b>margin</b> (collateral) the exchange locks up.</p>
<h3>Example</h3>
<p>You want a $1,000 position (from your sizing formula). At 1× you put up $1,000 margin, at 10× you put up $100. If the stop is hit, you lose the same $10 either way.</p>
<h3>Liquidation</h3>
<p>With <b>isolated margin</b>, if price moves against you far enough to eat almost all the margin, the exchange force-closes you. Approximate liquidation price:</p>
<ul><li>Long: <code>Entry × (1 − 1/Leverage + MMR)</code></li><li>Short: <code>Entry × (1 + 1/Leverage − MMR)</code></li></ul>
<p>MMR (maintenance margin rate) is often ~0.5% for majors. At 10× long from $100, liquidation ≈ 100 × (1 − 0.1 + 0.005) = <b>$90.50</b>. At 50× it is ≈ $98.50 — a normal wick.</p>
<p>This is a first-order approximation: exchanges add fees and tiered maintenance margin. If the maintenance margin is at or above 1/leverage (for example 100× on a coin with 1% maintenance margin), the formula puts liquidation at or beyond your entry, so the position is effectively liquidated as soon as it opens.</p>
<h3>Rules</h3>
<ul><li>Your stop must be hit <b>well before</b> liquidation. If liquidation is closer than your stop, the stop is fiction.</li>
<li>Use only the leverage needed to open the size your formula gives (and keep the rest of the account off the exchange or in reserve).</li>
<li>Cross margin uses your whole balance as collateral — one bad trade can drain everything. Prefer isolated while learning.</li></ul>
<div class="key">Takeaway: high leverage with correct sizing is fine; high leverage as a way to "make more" is how accounts die.</div>`,
quiz:[
{q:"Same position size and stop, 5× vs 20× leverage. Loss if the stop is hit?", o:["4× bigger at 20×","Same","4× smaller at 20×","Depends on funding"], a:1, why:"Loss at stop = size × distance. Leverage only changes margin locked."},
{q:"Approximate liquidation for a 10× long from $200 with MMR 0.5%?", o:["$180","$181","$190","$199"], a:1, why:"200 × (1 − 0.1 + 0.005) = 181."},
{q:"Your stop is at $95 but liquidation is at $96 (long from $100). What happens on a drop?", o:["Stop fills first, because stops always take priority","You are liquidated before your stop","Both fill","Nothing"], a:1, why:"Price hits $96 first. Lower the leverage so liquidation sits far beyond the stop."},
{q:"Safer margin mode while learning?", o:["Cross","Isolated","Portfolio","It makes no difference"], a:1},
{q:"What does leverage actually change?", o:["Your risk per trade (more leverage, more risk)","Your win rate","The margin required to open a position","The coin's volatility"], a:2}]},

{ id:"expectancy", slot:{ after:1, w:"chart:rr" }, hook:{ q:"You win 60% of your trades. Can you still lose money overall?", o:["No, winning 60% of the time always profits", "Yes, if wins are small", "Only when fees are very high", "No, anything above 50% is a winning system"], a:1, why:"Expectancy = win rate × average win − loss rate × average loss. Win 60% at +0.5R and lose 40% at −1R: 0.3 − 0.4 = −0.1R a trade." }, unit:"2 · Risk first", title:"R-multiples, win rate and expectancy",
body:`
<p>Measure trades in <b>R</b>, where <b>1R = the amount you risked</b>. A trade that wins twice what it risked is +2R; a stopped-out trade is −1R. R lets you compare trades regardless of account size.</p>
<h3>Reward-to-risk and break-even win rate</h3>
<p>If you target 2R and risk 1R, you only need to win more than 1 in 3 to profit. <code>Break-even win rate = 1 ÷ (1 + RR)</code></p>
<table><tr><th>Reward : risk</th><th>Break-even win rate</th></tr>
<tr><td>1 : 1</td><td>50%</td></tr><tr><td>1.5 : 1</td><td>40%</td></tr><tr><td>2 : 1</td><td>33.3%</td></tr><tr><td>3 : 1</td><td>25%</td></tr></table>
<p>But higher targets get hit less often. A 3R target with a 20% hit rate loses money. There is no free lunch — you need the right <i>combination</i>.</p>
<h3>Expectancy</h3>
<div class="key"><b>Expectancy (R per trade) = Win% × Avg win R − Loss% × Avg loss R</b></div>
<p>Example: 45% wins averaging +1.8R, 55% losses averaging −1R → 0.45×1.8 − 0.55×1 = <b>+0.26R per trade</b>. Over 100 trades at 1% risk ≈ +26%.</p>
<p>Expectancy only means something over a large sample. 10 trades tell you almost nothing; aim for 100+ before judging, and even then check the error band (lesson: Statistics).</p>
<div class="key">Takeaway: you do not need to be right most of the time. You need positive expectancy, measured honestly, after fees.</div>`,
quiz:[
{q:"You risked $25 and made $75. Result in R?", o:["+1R","+2R","+3R","+75R"], a:2},
{q:"Break-even win rate at 2:1 reward-to-risk?", o:["25%","33%","50%","66%"], a:1, why:"1 / (1 + 2) = 33.3%."},
{q:"Win rate 40%, average win +2R, average loss −1R. Expectancy?", o:["−0.2R","+0.2R","+0.4R","+0.8R"], a:1, why:"0.4×2 − 0.6×1 = 0.2R."},
{q:"A strategy wins 70% of trades. Is it profitable?", o:["Yes — a 70% win rate is always profitable over time","Not enough info — depends on win and loss sizes","No","Only on 1h"], a:1, why:"70% wins of +0.3R with 30% losses of −1R = −0.09R. Win rate alone means nothing."},
{q:"Minimum sample to start trusting your stats?", o:["5 trades","10 trades","100+ trades","1 month regardless"], a:2}]},

{ id:"candles", slot:{ after:1, w:"chart:wick" }, unit:"3 · Reading charts", title:"Candles and timeframes",
body:`
<p>A candle summarises a period: <b>open, high, low, close</b>. Body = open→close; wicks = extremes that were rejected. Green: close above open. Red: close below open.</p>
<h3>What candles say (and do not)</h3>
<ul><li>Long upper wick: buyers pushed up, sellers pushed back — rejection of higher prices.</li>
<li>Big body closing near the high: strong buying for that period.</li>
<li>Small bodies after a big move: momentum fading, indecision.</li></ul>
<p>Single-candle patterns (doji, hammer…) are weak on their own. They matter only <b>at a level</b> that already matters (support, resistance, prior high/low).</p>
<h3>Timeframes</h3>
<p>The same market looks different on 5m, 1h, 4h and 1D. Higher timeframes carry more weight: a 1D level matters more than a 5m level.</p>
<p><b>Top-down analysis</b>: decide the bias on a higher timeframe (1D/4H), find the setup on the middle one (4H/1H), and time the entry on a lower one (1H/15m). Don't let a 5m chart convince you to short a strong daily uptrend. (The next lesson covers this in depth.)</p>
<p>Lower timeframes = more noise, more trades, more fees, more stress. Beginners usually do better on 4H/1D.</p>
<div class="key">Takeaway: a candle is context-dependent. Read it with the level and the higher-timeframe trend, never alone.</div>`,
quiz:[
{q:"A long upper wick at resistance usually shows…", o:["Strong buying","Rejection of higher prices","Nothing","A guaranteed reversal"], a:1},
{q:"Which timeframe's level carries more weight?", o:["5m","15m","1D","They are equal"], a:2},
{q:"Daily trend is strongly up. On 5m you see a bearish candle. Sensible reading?", o:["Short immediately","Noise against the bigger trend — look for longs on pullbacks","Close all positions","The daily trend has now turned down, so switch to shorting rallies"], a:1},
{q:"Why do beginners often do better on higher timeframes?", o:["A higher win rate is guaranteed because the signals are slower","Less noise, fewer trades, fewer fees, more time to think","Exchanges charge less","Indicators work only there"], a:1}]},

{ id:"structure", slot:{ after:1, w:"chart:next" }, unit:"3 · Reading charts", title:"Market structure: trends and ranges",
body:`
<p>Price moves in swings. Label the swing highs and lows and the trend reveals itself.</p>
<ul><li><b>Uptrend</b>: higher highs (HH) and higher lows (HL).</li>
<li><b>Downtrend</b>: lower highs (LH) and lower lows (LL).</li>
<li><b>Range</b>: highs and lows roughly flat — price bouncing between two levels.</li></ul>
<h3>Break of structure</h3>
<p>In an uptrend, the trend is intact while price holds above the last higher low. Losing that low is the first warning the trend may be over. Many traders place long stops just below the last HL for that reason: if it breaks, the idea is wrong. Put it a buffer <i>beyond</i> the wick (e.g. 0.5–1 × ATR), not exactly on it — obvious lows attract stop sweeps (see Key levels).</p>
<h3>Trade with structure</h3>
<ul><li>In uptrends, look to buy pullbacks toward the last HL or support — not to short tops.</li>
<li>In downtrends, sell rallies.</li>
<li>In ranges, buy near the bottom, sell near the top, or wait for a break.</li>
<li>No clear structure? <b>No trade</b> is a position too.</li></ul>
<div class="key">Takeaway: before anything else ask "trend up, trend down, or range?" on the timeframe you trade and one above it.</div>`,
quiz:[
{q:"Higher highs and higher lows describe…", o:["Downtrend","Uptrend","Range","Crash"], a:1},
{q:"In an uptrend, which event is the first warning the trend may end?", o:["A red candle","Price breaking below the last higher low","RSI above 70, which shows the trend is overbought","A new high"], a:1},
{q:"Logical place for a stop on a long in an uptrend?", o:["Exactly at entry","Just below the last higher low","1% away from entry regardless of the chart","No stop needed"], a:1},
{q:"The chart has no clear swings. Best action?", o:["Trade more often to find out which way it goes","Use more leverage","Wait — no trade is a valid decision","Short it"], a:2}]},

{ id:"levels", slot:{ after:1, w:"chart:swinghigh" }, unit:"3 · Reading charts", title:"Support, resistance and liquidity",
body:`
<p><b>Support</b> is where buying has repeatedly stopped declines; <b>resistance</b> is where selling has stopped rallies. They are <b>zones</b>, not exact lines — price often pokes through by a little.</p>
<h3>Finding good levels</h3>
<ul><li>Prior swing highs/lows that caused strong reactions.</li><li>Areas price touched several times.</li><li>Round numbers (BTC 100k, ETH 3k) and higher-timeframe levels.</li></ul>
<h3>Role reversal</h3>
<p>Broken resistance often becomes support on a retest ("flip"). That retest is a classic entry with a clear invalidation just below.</p>
<h3>Liquidity and stop hunts</h3>
<p>Everyone puts stops just below obvious lows and just above obvious highs. Big players need that liquidity to fill orders, so price often <b>sweeps</b> an obvious level, triggers the stops, then reverses. Implications:</p>
<ul><li>Don't place your stop exactly at the obvious level — give it room (e.g. beyond the wick, or an ATR buffer).</li>
<li>A fast poke below support that closes back above can be a strong long signal (failed breakdown).</li></ul>
<div class="key">Takeaway: trade from levels, place stops where your idea is truly invalidated — not where everyone else's stop sits.</div>`,
quiz:[
{q:"Support and resistance are best treated as…", o:["Exact prices","Zones","Indicators","Random"], a:1},
{q:"Price breaks above resistance, then comes back to it. That old resistance often acts as…", o:["Support","More resistance","Nothing","Liquidation"], a:0},
{q:"Why do obvious lows often get swept before a bounce?", o:["Exchanges are broken","Many stops sit there, providing liquidity","Funding resets","Indicators like RSI force price down to those levels"], a:1},
{q:"Better stop placement for a long at support?", o:["Exactly at the support line","With a buffer beyond the zone/wick","Above entry","No stop"], a:1}]},

{ id:"indicators", slot:{ after:1, w:"chart:emafilter" }, unit:"3 · Reading charts", title:"Indicators: few, and for a reason",
body:`
<p>Indicators are calculations on past price. They <b>lag</b> and they never know something price does not. Use a couple, each with a job.</p>
<h3>Moving averages (trend filter)</h3>
<p>The 50 and 200 period MAs show direction. Price above a rising 200 MA: favour longs. Below a falling one: favour shorts. In ranges MAs whipsaw — don't trade crosses blindly.</p>
<h3>RSI (momentum)</h3>
<p>Measures speed of recent moves, 0–100. "Overbought" (&gt;70) in a strong uptrend can stay overbought for weeks — it is <b>not</b> a sell signal by itself. Useful for divergences at key levels and to avoid chasing extended moves.</p>
<h3>ATR (volatility) — the most useful one</h3>
<p>Average True Range = how far price typically moves per candle. Use it to size stops to current volatility: e.g. stop = 1.5 × ATR beyond the level. A stop smaller than ~1 ATR is usually inside normal noise.</p>
<h3>Volume</h3>
<p>Breakouts on rising volume are more trustworthy; breakouts on low volume often fail.</p>
<div class="key">Takeaway: structure and levels first; indicators only to filter (trend), confirm (volume) or measure (ATR). Five indicators on one chart = analysis paralysis.</div>`,
quiz:[
{q:"RSI is 78 during a strong uptrend. Correct reading?", o:["Guaranteed sell","Momentum is strong; overbought alone is not a reason to short","A bearish crash is coming: RSI above 70 always marks a major top","Indicator is broken"], a:1},
{q:"Main use of ATR?", o:["Picking coins","Measuring volatility to set stop distance","Predicting the direction of the next big move","Counting volume"], a:1},
{q:"ATR on 1h is $300. A $90 stop is…", o:["Very safe","Probably inside normal noise","Too wide","Required by exchanges"], a:1},
{q:"A breakout on very low volume is…", o:["More reliable","More likely to fail","Irrelevant","A guaranteed trend"], a:1}]},

{ id:"setups", slot:{ after:1, w:"chart:plan" }, unit:"4 · Trading", title:"Three setups worth learning",
body:`
<p>A <b>setup</b> is a repeatable situation with a defined entry, stop and target. Master one before adding another.</p>
<h3>1. Trend pullback</h3>
<p>Context: clear uptrend (HH/HL, above rising MA). Wait for a pullback into support / prior breakout level / the 20–50 MA. Entry: a bullish reaction there (e.g. strong close back up). Stop: below the pullback low (+ buffer). Target: the prior high or 2R+.</p>
<h3>2. Breakout and retest</h3>
<p>Context: price compresses under resistance. It breaks out with volume, then returns to retest the level from above. Entry: the hold on retest. Stop: back inside the range. Target: measured move (height of range) or 2R+. Chasing the breakout candle itself gives poor R:R.</p>
<h3>3. Range fade / failed breakdown</h3>
<p>Context: clear range. Price sweeps below range support then closes back inside. Entry: on the reclaim. Stop: below the sweep low. Target: middle or top of the range.</p>
<h3>What all good setups share</h3>
<ul><li>A higher-timeframe reason (trend or level).</li><li>A precise invalidation → tight-enough stop.</li><li>Room to a target of at least ~2R before the next obstacle.</li></ul>
<div class="key">Takeaway: if you cannot say in one sentence where you are wrong, there is no setup.</div>`,
quiz:[
{q:"Why is chasing the breakout candle usually worse than buying the retest?", o:["Fees are higher","Entry is far from invalidation → poor R:R","Exchanges forbid buying during a breakout candle","It never works"], a:1},
{q:"In a trend pullback long, the stop goes…", o:["Above the prior high, where the trend is strongest","Below the pullback low with a buffer","At entry","Nowhere"], a:1},
{q:"A setup with nearby resistance only 0.8R away is…", o:["Great","Poor — not enough room to target","Neutral","Better with leverage to make the small move worth it"], a:1},
{q:"Best approach as a beginner?", o:["Trade every setup you read about","Master one setup first","Use only indicators","Copy signals"], a:1}]},

{ id:"plan", slot:{ after:1, w:"scen" }, tool:["/chart", "Try it in the chart trainer →"], unit:"4 · Trading", title:"The trade plan and checklist",
body:`
<p>Decide everything <b>before</b> you click. In a live trade your brain is the worst analyst you have.</p>
<h3>Pre-trade checklist</h3>
<ol>
<li>Higher-timeframe bias? (trend up / down / range)</li>
<li>Which of my setups is this? (if none: no trade)</li>
<li>Entry price and order type?</li>
<li>Stop: where exactly is the idea wrong? Beyond noise (≥ ~1 ATR)?</li>
<li>Target: next level. Is it ≥ 2R away?</li>
<li>Size from the formula. Liquidation far beyond the stop?</li>
<li>Any news / funding / event risk in the next hours?</li>
<li>Am I calm? Not revenge-trading, not after hitting my daily limit?</li>
</ol>
<p>Write it down (journal) before entering. If you can't fill it in, you don't have a trade — you have a feeling.</p>
<h3>Set orders, then step back</h3>
<p>Place the stop-loss order immediately when you enter. Use a take-profit order if your plan is a fixed target. Watching every tick only invites impulsive changes.</p>
<div class="key">Takeaway: the plan is made calm and executed mechanically.</div>`,
quiz:[
{q:"When should the stop-loss order be placed?", o:["When the trade goes against you","Immediately on entry","Only if price drops 10%","Never, use mental stops"], a:1},
{q:"You can't name which setup a trade is. You should…", o:["Take it smaller","Skip it","Take it bigger","Ask a group chat"], a:1},
{q:"Target is 1.2R away from entry before a strong resistance. By your checklist…", o:["Take it","Skip or find a better entry","Double size","Remove the target and let it run instead"], a:1}]},

{ id:"manage", slot:{ after:1, w:"scen" }, unit:"4 · Trading", title:"Managing an open trade",
body:`
<h3>The one unbreakable rule: never widen your stop</h3>
<p>Moving a stop further away "to give it room" turns a planned −1R into −2R, −3R… That single habit destroys more accounts than anything else. Stops may only move in your favour.</p>
<h3>Moving to break-even</h3>
<p>Moving the stop to entry too early turns many winners into scratches, because normal pullbacks tag it. A reasonable rule: only after price has made a new structure (a new higher low for a long) or reached ~1–1.5R.</p>
<h3>Partial profits</h3>
<p>Taking e.g. half at 1.5–2R and trailing the rest under structure smooths your equity curve. It also lowers average win — do it by rule, not by fear.</p>
<h3>Time stop</h3>
<p>If a trade does nothing for much longer than your setups usually take, the idea is probably weak. Exiting at near break-even frees capital and attention.</p>
<h3>Don't add to losers</h3>
<p>Averaging down on a losing position increases your risk beyond the plan. Adding to <b>winners</b> (with the stop moved so total risk stays ≤ 1R) is the only acceptable form.</p>
<div class="key">Takeaway: the plan decides exits. Your mood during the trade does not.</div>`,
quiz:[
{q:"Price is near your stop. You think it will bounce. You should…", o:["Move the stop lower","Leave the stop where it is","Remove the stop","Add more"], a:1},
{q:"Risk of moving the stop to break-even too early?", o:["None","Normal pullbacks stop you out of trades that would have won","Higher fees, because break-even stops are always charged at taker","Liquidation"], a:1},
{q:"Averaging down on a loser…", o:["Lowers risk","Raises risk beyond the plan","Is a pro technique for improving your entry price","Guarantees profit"], a:1}]},

{ id:"psychology", unit:"5 · You", title:"Psychology: FOMO, revenge and tilt",
hook:{ q:"You follow your rules and lose 3 trades in a row. Your win rate is 40%. What's most likely?", o:["Your system stopped working","Normal bad luck","The market changed","You made a mistake"], a:1,
  why:"With a 40% win rate, any 3 trades in a row all lose 0.6 × 0.6 × 0.6 ≈ 22% of the time — about 1 stretch in 5. Streaks like this are normal; tilt is treating them as a signal." },
slot:{ after:1, w:"scen" },
body:`
<p>Most trading mistakes are not knowledge problems. You already know you shouldn't chase or revenge-trade — you do it anyway when emotional. So build systems that don't rely on willpower.</p>
<h3>The usual suspects</h3>
<ul>
<li><b>FOMO</b>: chasing a pump you missed. Fix: only trade setups from your list; a missed move is not a loss.</li>
<li><b>Revenge trading</b>: trying to win back a loss immediately, often bigger. Fix: daily loss limit and a cool-down after a loss.</li>
<li><b>Overtrading</b>: boredom trades. Fix: a max number of trades per day; no setup → no trade.</li>
<li><b>Moving stops / cutting winners early</b>: fear of being wrong / losing gains. Fix: orders placed at entry, plan decides exits.</li>
<li><b>Overconfidence after a streak</b>: sizing up after wins. Fix: risk % never changes mid-month.</li>
</ul>
<h3>Accept the loss before you enter</h3>
<p>If losing 1R would upset you, your size is too large. A loss on a valid setup is a cost of business, not a mistake.</p>
<div class="key">Takeaway: judge yourself on whether you followed the plan, not whether the trade won.</div>`,
quiz:[
{q:"You just lost two trades and feel angry. Best action?", o:["Take a bigger trade to recover","Stop for the day or take a break","Switch to a lower timeframe","Turn off stops"], a:1},
{q:"A coin pumped 30% without you. You should…", o:["Buy now before it goes higher","Let it go unless your setup appears","Short it","Use max leverage"], a:1},
{q:"A good trade is one that…", o:["Made money","Followed your plan","Was very large","Was fast"], a:1}]},

{ id:"journal", unit:"5 · You",
hook:{ q:"You've logged 20 trades with an average of +0.3R. How sure can you be that you have an edge?", o:["It's proven","Fairly sure","Too early to tell","Sure it's all just luck"], a:2,
  why:"20 trades is far too few: with typical spread, ±2 standard errors around +0.3R still reaches below zero. That's why the edge gate waits for 100 trades — the journal is how you get there." },
slot:{ after:1, w:"scen" }, title:"Journaling and review",
body:`
<p>Your journal is your data. Without it, you will remember the wins and forget the lessons.</p>
<h3>Log every trade</h3>
<ul><li>Date, coin, timeframe, setup name, long/short</li><li>Entry, stop, target, size, risk $</li><li>Screenshot of the chart at entry</li><li>Why you took it (1–2 sentences) and your emotional state</li><li>Result in R, fees, and whether you followed the plan (yes/no)</li></ul>
<h3>Weekly review</h3>
<ul><li>Expectancy by setup — keep what works, drop what doesn't.</li><li>How many rule breaks, and what they cost in R.</li><li>One thing to improve next week. Only one.</li></ul>
<p>Often the biggest improvement comes from simply removing your worst trade type.</p>
<div class="key">Takeaway: no journal, no improvement. The Chart trainer here keeps your practice stats; do the same for real trades.</div>`,
quiz:[
{q:"Most important field to analyse in your journal?", o:["Coin price","Result in R per setup and plan-followed yes/no","Time of day only, since that's when edges appear","Account balance"], a:1},
{q:"Your journal shows breakout trades are −0.3R expectancy over 60 trades. You should…", o:["Trade them more","Stop or rework that setup","Increase size on them","Ignore it"], a:1},
{q:"When should you record why you took a trade?", o:["Before or at entry, before knowing the outcome","After it closes, so you can describe the whole trade","Only for winners","Never"], a:0, why:"Writing it after the outcome lets hindsight rewrite your reasoning."}]},

{ id:"edge", hook:{ q:"Your new setup won 10 trades in a row. What does that prove?", o:["You've found a proven edge for life", "Little: it can be luck", "The setup works in every market", "Time to size up"], a:1, why:"Ten trades is a tiny sample: streaks like that happen by luck. That's why the gate asks for 100+ trades with the error band above zero." }, slot:{ after:1, w:"scen" }, unit:"6 · Going live", title:"Proving an edge before risking real money",
body:`
<p>Most retail traders lose money. That is not a scare line — fees, spread and emotional mistakes put the average trader below zero. Assume you have <b>no edge until data proves otherwise</b>.</p>
<h3>The path</h3>
<ol>
<li><b>Learn</b> the lessons here and pass the quizzes.</li>
<li><b>Drill</b> risk math until sizing is automatic.</li>
<li><b>Practice</b> in the Chart trainer: 100+ trades whose expectancy after fees stays above zero even after subtracting 2 standard errors (the trainer shows this).</li>
<li><b>Paper / demo trade</b> live markets for 1–2 months with full journaling. Live markets feel different from replays.</li>
<li><b>Go live small</b>: risk 0.25–0.5% with money you can afford to lose. Compare live results to paper. Scale up slowly only if they match.</li>
</ol>
<h3>Watch out for</h3>
<ul><li><b>Small samples</b>: 10 winning trades can be luck.</li><li><b>Hindsight</b>: setups look obvious on finished charts. That's why the trainer hides the future.</li><li><b>Curve fitting</b>: rules tweaked until the past looks perfect rarely work on new data.</li><li><b>Fees</b>: always include them.</li></ul>
<h3>Never</h3>
<ul><li>Trade money you need for rent, debt or emergencies.</li><li>Pay for "signal groups" or "guaranteed returns".</li><li>Share API keys with withdrawal permission.</li></ul>
<div class="key">Takeaway: trading is a skill built on risk control and honest statistics. Earn the right to go bigger with data.</div>`,
quiz:[
{q:"You won 8 of your first 10 practice trades. Conclusion?", o:["Proven edge, go big while the method is working","Too small a sample to conclude anything","Quit your job","Increase leverage"], a:1},
{q:"Recommended first live risk per trade?", o:["0.25–0.5%","2% (the classic rule)","5%","10%"], a:0},
{q:"Someone offers 'guaranteed 10% per week' signals. This is…", o:["A great deal","A red flag / likely scam","Normal","Low risk if the provider shows past results"], a:1},
{q:"Why can replays and backtests look better than live trading?", o:["Hindsight and no emotion or slippage","Live markets are fake and prices are manipulated","Exchanges cheat","They can't"], a:0}]},
];

// Units run from the basics to professional practice. Each lesson id appears exactly once.
export const UNITS = [
  { name: "Foundations", art: "unit-1", ids: ["path", "landscape", "custody", "markets", "ordertypes", "derivatives"] },
  { name: "Risk first", art: "unit-2", ids: ["survival", "sizing", "leverage", "expectancy", "ruin", "volsizing"] },
  { name: "Reading charts", art: "unit-3", ids: ["charttypes", "candles", "mtf", "structure", "levels", "trendlines", "patterns", "volume", "indicators", "momentum", "fibonacci", "theories"] },
  { name: "Market internals", art: "unit-internals", ids: ["liquidity", "volatility", "derivdata", "orderflow", "options"] },
  { name: "Fundamentals & macro", art: "unit-macro", ids: ["macro", "cycles", "tokenomics", "onchain", "events"] },
  { name: "Strategies", art: "unit-strategies", ids: ["styles", "setups", "trendfollow", "meanrev", "regimes", "marketneutral"] },
  { name: "Execution", art: "unit-4", ids: ["plan", "execution", "manage"] },
  { name: "You", art: "unit-5", ids: ["psychology", "biases", "routine", "journal"] },
  { name: "Testing your edge", art: "unit-testing", ids: ["backtest", "metrics", "stats", "automation"] },
  { name: "Going professional", art: "unit-6", ids: ["scams", "taxes", "edge", "career"] },
];

const byId = Object.fromEntries([...CORE, ...A, ...B, ...C].map(l => [l.id, l]));
export const LESSONS = UNITS.flatMap((u, i) => u.ids.map(id => ({ ...byId[id], unit: `${i + 1} · ${u.name}`, art: u.art,
  quiz: byId[id].quiz.map((q, qi) => ({ ...q, why: q.why || WHY[`${id}:${qi}`] })) })));
if (LESSONS.some(l => l.quiz.some(q => !q.why))) throw new Error("curriculum: every quiz question needs a why (whys.js)");
if (LESSONS.length !== Object.keys(byId).length || LESSONS.some(l => !l.title)) throw new Error("curriculum: every lesson must be placed exactly once");
