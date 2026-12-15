// New lessons for units 7–10 (execution, you, testing, going professional).
export const C = [
{ id:"execution", slot:{ after:1, w:"scen" }, title:"Execution quality: entries, fees and mistakes",
body:`
<p>Two traders with the same strategy can get very different results from execution alone.</p>
<h3>Entries</h3>
<ul>
<li><b>Limit entries</b> at your level save the spread and taker fee, but some trades won't fill — and the ones that run away without you are often the best ones. Decide in advance which matters more for each setup.</li>
<li><b>Market entries</b> on a trigger (e.g. candle close) guarantee the fill. Budget for slippage.</li>
<li>Avoid entering in the first seconds after news or during a spike — spreads are widest then.</li>
</ul>
<h3>Fees add up</h3>
<p>At 0.05% taker per side, 100 round trips cost 10% of one position's size (0.05% × 2 sides × 100). Reduce with maker orders, exchange fee tiers, and fee-discount programs. Track fees in your journal as their own line.</p>
<h3>Avoiding costly mistakes</h3>
<ul>
<li>Check side, size, leverage and margin mode <b>before</b> confirming. Fat-finger errors happen to everyone.</li>
<li>Place the stop immediately and confirm it shows as an open order.</li>
<li>Use reduce-only on exits so a mistake can't open a reverse position.</li>
<li>Know what happens if the exchange or your internet goes down — stops on the exchange protect you, mental stops don't.</li>
</ul>
<h3>Measure it</h3>
<p>Log planned vs actual entry and exit. The difference ("slippage in R") shows how much execution costs you.</p>
<div class="key">Takeaway: execution is a cost you can measure and reduce — fees, slippage and errors are all part of your results.</div>`,
quiz:[
{q:"0.05% taker fee per side, 100 round trips. Total fees as % of notional traded?", o:["0.05%","5%","10%","50%"], a:2, why:"0.1% per round trip × 100 = 10%."},
{q:"Why use reduce-only on exit orders?", o:["Lower fees on exits marked as reduce-only","A mistake can't open a reverse position","Faster fills","Higher leverage"], a:1},
{q:"Your internet drops mid-trade. What protects you?", o:["A mental stop you watch from your phone","A stop order already on the exchange","Nothing","The chart"], a:1}]},

{ id:"biases", slot:{ after:1, w:"scen" }, title:"Cognitive biases that cost traders money",
body:`
<p>Behavioural finance shows that human brains make predictable mistakes with risk. Name them to catch them.</p>
<ul>
<li><b>Loss aversion</b>: losses hurt about twice as much as equal gains feel good. Leads to holding losers ("it'll come back") and the <b>disposition effect</b> — selling winners too early.</li>
<li><b>Confirmation bias</b>: seeking information that supports your position, ignoring what doesn't. Fix: write the bear case for every long.</li>
<li><b>Recency bias</b>: overweighting the last few trades or days. Three losses don't make a strategy bad; three wins don't make you a genius.</li>
<li><b>Gambler's fallacy</b>: "after 5 losses I'm due a win". Each trade is independent of the last.</li>
<li><b>Anchoring</b>: fixating on a past price ("it was $5 last month, so $2 is cheap").</li>
<li><b>Sunk cost</b>: staying in because of what you've already lost.</li>
<li><b>Overconfidence</b>: sizing up after a streak.</li>
<li><b>Herding</b>: buying because everyone in the group chat is.</li>
<li><b>Hindsight bias</b>: "it was obvious" — it wasn't. That's why the chart trainer hides the future.</li>
<li><b>Outcome bias</b>: judging decisions by results instead of process.</li>
</ul>
<h3>Countermeasures</h3>
<p>Written rules, pre-placed orders, checklists, journals that record reasoning <b>before</b> the outcome, and fixed risk per trade. Systems beat willpower.</p>
<div class="key">Takeaway: you can't delete biases, but you can build a process they can't override.</div>`,
quiz:[
{q:"Selling winners early and holding losers is called…", o:["Recency bias (overweighting the latest trades)","The disposition effect","Anchoring","Herding"], a:1},
{q:"'I've lost 5 in a row, so the next one must win.' This is…", o:["Correct statistics","The gambler's fallacy","Confirmation bias","Good risk management"], a:1},
{q:"Best defence against biases?", o:["Willpower and staying focused during the session","Written rules, pre-placed orders, journaling","More indicators","Trading faster"], a:1}]},

{ id:"routine", slot:{ after:1, w:"scen" }, title:"Building a trading routine",
body:`
<p>Professionals treat trading as a job with a routine. Consistency in process creates consistency in results.</p>
<h3>Before trading (15–30 min)</h3>
<ul>
<li>Check the economic and crypto calendar for the day.</li>
<li>Review BTC's higher-timeframe structure and the overall regime.</li>
<li>Update a short <b>watchlist</b> with levels and the setup you're waiting for on each.</li>
<li>Set price alerts — then step away instead of staring at charts.</li>
</ul>
<h3>During</h3>
<ul>
<li>Only act on alerts that match a planned setup.</li>
<li>Respect limits: max trades per day, daily loss limit, stop after 3 losses.</li>
<li>Journal each trade when you enter, not later.</li>
</ul>
<h3>After</h3>
<ul>
<li>Daily: 5-minute review — rules followed? anything to fix?</li>
<li>Weekly: expectancy by setup, rule breaks and their cost, one improvement for next week.</li>
<li>Monthly: equity curve, drawdown, compare to plan.</li>
</ul>
<h3>The body matters</h3>
<p>Sleep, exercise and not trading when tired, sick, angry or drunk measurably improve decisions. Late-night US data releases in WIB time are a trap if you trade them exhausted.</p>
<div class="key">Takeaway: plan the day, trade the plan with alerts, review every day and week.</div>`,
quiz:[
{q:"Best use of price alerts?", o:["Replace stops","Let you step away until price reaches a planned level","Signal random entries whenever price moves fast enough","Nothing"], a:1},
{q:"When should a trade be journaled?", o:["At month end","When you enter it","Only if it wins","Never"], a:1},
{q:"It's 2 a.m. WIB, you're exhausted, and the FOMC rate decision just dropped. Best action?", o:["Trade it big — the news move is the opportunity","Skip it — fatigue hurts decisions","Remove stops","Double leverage"], a:1}]},

{ id:"backtest", slot:{ after:2, w:"luck" }, title:"Backtesting properly",
body:`
<p>Backtesting = testing rules on past data. Done badly, it produces beautiful results that vanish live.</p>
<h3>Manual vs automated</h3>
<p>Manual: scroll back through charts and record every setup by your rules (the chart trainer here is a blind version of this). Automated: code the rules and run them across years of data.</p>
<h3>The deadly biases</h3>
<ul>
<li><b>Look-ahead bias</b>: using information not available at the time (e.g. the candle's close to decide an entry made at its open).</li>
<li><b>Survivorship bias</b>: testing only coins that exist today ignores the hundreds that went to zero and got delisted.</li>
<li><b>Overfitting</b>: tuning parameters until the past looks perfect. A strategy with 12 tuned parameters fits noise.</li>
<li><b>Unrealistic costs</b>: ignoring fees, slippage and funding.</li>
</ul>
<h3>Doing it right</h3>
<ul>
<li>Write rules <b>before</b> testing.</li>
<li>Split data: develop on one period (<b>in-sample</b>), confirm on unseen data (<b>out-of-sample</b>). Walk-forward testing repeats this through time.</li>
<li>Prefer parameters on a <b>plateau</b> (nearby values also work) over a sharp peak.</li>
<li>Include costs, test across several coins and regimes, and get 100+ trades.</li>
<li>Then forward-test (paper) before going live.</li>
</ul>
<div class="key">Takeaway: a backtest is a hypothesis test, not proof. Assume live results will be worse.</div>`,
quiz:[
{q:"Testing only on coins listed today creates…", o:["Look-ahead bias","Survivorship bias","Recency bias","No bias"], a:1},
{q:"A strategy only works with an EMA of exactly 37 and fails at 35 or 40. This suggests…", o:["A robust edge","Overfitting","Perfect parameters","Low fees"], a:1},
{q:"What is out-of-sample testing?", o:["Testing on data not used to build the strategy","Testing without fees first to see the raw strategy edge","Testing on one coin","Live trading only"], a:0},
{q:"Deciding to enter at a candle's open based on its close is…", o:["Look-ahead bias","Fine","Survivorship bias","Slippage"], a:0}]},

{ id:"metrics", slot:{ after:1, w:"luck" }, title:"Performance metrics professionals use",
body:`
<table><tr><th>Metric</th><th>What it means</th></tr>
<tr><td>Win rate</td><td>% of trades that win. Meaningless alone.</td></tr>
<tr><td>Average win / loss (R)</td><td>Size of typical wins and losses.</td></tr>
<tr><td>Expectancy</td><td>Average R per trade — the core number.</td></tr>
<tr><td>Profit factor</td><td>Gross profit ÷ gross loss. Above 1 = profitable; 1.5–2 is good.</td></tr>
<tr><td>Max drawdown</td><td>Largest peak-to-trough fall in equity. Can you survive it twice?</td></tr>
<tr><td>Sharpe ratio</td><td>Average return ÷ volatility of returns (annualised). Return per unit of risk.</td></tr>
<tr><td>Sortino ratio</td><td>Like Sharpe, but only counts downside volatility.</td></tr>
<tr><td>Calmar / MAR</td><td>Annual return ÷ max drawdown.</td></tr>
<tr><td>Recovery time</td><td>How long drawdowns take to recover.</td></tr></table>
<h3>Reading them together</h3>
<ul>
<li>High return with a 60% max drawdown is not good — most people quit or blow up before recovery.</li>
<li>A Sharpe above ~1 sustained over years is solid; claims of 5+ deserve suspicion.</li>
<li>Compare against simply holding BTC: if a strategy can't beat buy-and-hold risk-adjusted, why trade it?</li>
</ul>
<div class="key">Takeaway: judge performance by expectancy, drawdown and risk-adjusted return — never by win rate or a single great month.</div>`,
quiz:[
{q:"Gross profit $3,000, gross loss $2,000. Profit factor?", o:["0.67","1.5","1,000","5"], a:1},
{q:"What does max drawdown measure?", o:["Worst single trade in the whole history","Largest peak-to-trough fall in equity","Average loss","Fees paid"], a:1},
{q:"Sharpe ratio measures…", o:["Win rate","Return per unit of volatility","Total profit divided by the number of trades","Number of trades"], a:1},
{q:"Strategy A: +80%/year with 70% max drawdown. B: +30% with 10% drawdown. Which is better risk-adjusted?", o:["A","B","Equal","Can't compare"], a:1}]},

{ id:"stats", slot:{ after:2, w:"luck" },
hook:{ q:"Four traders take 50 trades each. One has a real edge (+0.15R a trade). How often is the one with the best results the skilled one?", o:["Nearly always (9 in 10)","About half the time","Almost never"], a:1,
  why:"In simulation, about 47% of the time at 50 trades, and still only 84% at 400. Short records mostly measure luck; the rest of this lesson puts numbers on that." }, title:"Statistics for traders: luck vs skill",
body:`
<p>Trading results are noisy. Statistics tell you how much of your results could be luck.</p>
<h3>Standard error of expectancy</h3>
<p><code>Standard error ≈ standard deviation of trade results ÷ √(number of trades)</code></p>
<p>If your trades have a standard deviation of 1.5R and you've taken 100 trades, the standard error is 1.5 ÷ 10 = <b>0.15R</b>. A rough 95% range is ±2 standard errors = ±0.3R. So a measured expectancy of +0.2R over 100 trades is <b>not yet proof</b> — the true value could be below zero. At 400 trades the range halves.</p>
<h3>Variance in practice</h3>
<ul>
<li>A genuinely profitable strategy can lose for weeks or months.</li>
<li>A losing strategy can win for weeks by luck.</li>
<li>That is why sample size matters more than how a month felt.</li>
</ul>
<h3>Monte Carlo simulation</h3>
<p>Shuffle the order of your past trades thousands of times and see the range of equity curves and drawdowns. Your actual history is just one ordering; the simulation shows what the next sequence might look like — usually a worse drawdown than you have seen so far.</p>
<h3>Base rates</h3>
<p>Most retail traders lose. A small edge after costs is already good. Be sceptical of any result that looks too good — including your own.</p>
<div class="key">Takeaway: judge your edge with sample size and uncertainty, not with excitement.</div>`,
quiz:[
{q:"Trade standard deviation 2R, 100 trades. Standard error of expectancy?", o:["0.02R","0.2R","2R","20R"], a:1, why:"2 ÷ √100 = 0.2R."},
{q:"Measured +0.2R over 100 trades with standard error 0.15R. Conclusion?", o:["Proven edge, since the average is above zero","Promising but not statistically proven","Definitely losing","Stop trading"], a:1},
{q:"What does Monte Carlo reshuffling of your trades show?", o:["Future prices, based on how your trades behaved before","Range of possible equity curves and drawdowns","Exact next trade","Fees"], a:1}]},

{ id:"automation", hook:{ q:"A grid bot buys and sells at fixed steps inside a price range. When does it lose big?", o:["In a quiet sideways market", "When price trends out of the range", "Never, a grid always rebalances itself back to profit", "When volume is low"], a:1, why:"Grids profit while price chops inside the range. When price trends out of it, the bot keeps buying into a fall (or sells out of a rise) and the losses pile up." }, title:"Systematic and automated trading",
body:`
<p>Systematic trading turns rules into code. It removes emotions from execution — but adds new risks.</p>
<h3>Levels of automation</h3>
<ol>
<li><b>Alerts</b>: code or platform alerts when your setup appears; you decide.</li>
<li><b>Semi-automatic</b>: you approve, a script sizes and places entry, stop and target.</li>
<li><b>Fully automatic bots</b>: the system trades on its own.</li>
</ol>
<h3>Common bot types</h3>
<ul>
<li><b>Grid bots</b>: buy and sell at fixed intervals in a range — profit in sideways markets, big losses when price trends out of the range.</li>
<li><b>DCA bots</b>: buy on a schedule — accumulation, not trading.</li>
<li><b>Signal/strategy bots</b>: execute a backtested rule set.</li>
</ul>
<h3>Risks</h3>
<ul>
<li>Bugs: a sign error or a loop can empty an account in minutes. Test on paper/testnet first, start tiny.</li>
<li>API key security: trade-only, no withdrawals, IP-restricted.</li>
<li>Exchange outages, rate limits, partial fills, disconnected websockets.</li>
<li>Overfitted strategies — a bot runs a bad strategy perfectly.</li>
<li>Need monitoring, logs, alerts and a <b>kill switch</b>.</li>
</ul>
<p>Bots don't create an edge. An edge proven by testing can be automated; no edge automated is just faster losing.</p>
<div class="key">Takeaway: automate execution of a proven edge, start with alerts, and always have a kill switch.</div>`,
quiz:[
{q:"When does a grid bot lose most?", o:["In a range","When price trends strongly out of the range","At low volatility, when price barely moves at all","Never"], a:1},
{q:"Does automating a strategy create an edge?", o:["Yes","No — it only executes rules; the edge must already exist","Only on weekends, when human traders are less active and slower","Only with AI"], a:1},
{q:"First step before a live bot?", o:["Max size","Paper or testnet trading with tiny size and monitoring","Giving it withdrawal rights so it can rebalance across exchanges","Skipping logs"], a:1}]},

{ id:"scams", hook:{ q:"A group promises 5% a day. Compounded for a year, what would $1,000 become?", o:["About $2,800", "About $18,250", "$54 billion", "About $365,000"], a:2, why:"1.05 to the power 365 is about 54 million times. No real business can pay that, so the promise itself is the tell." }, slot:{ after:1, w:"scen" }, title:"Scams and market manipulation",
body:`
<p>Crypto has more fraud than almost any market. Spotting it protects your capital as much as any stop-loss.</p>
<h3>Market manipulation</h3>
<ul>
<li><b>Pump and dump</b>: groups buy a thin coin, hype it, and sell to latecomers.</li>
<li><b>Wash trading</b>: fake volume to look popular.</li>
<li><b>Spoofing</b>: fake order walls to push price.</li>
<li><b>Stop hunts</b> in thin markets.</li>
</ul>
<h3>Token scams</h3>
<ul>
<li><b>Rug pulls</b>: developers drain liquidity and disappear.</li>
<li><b>Honeypots</b>: tokens you can buy but the contract won't let you sell.</li>
<li>Fake copies of real tokens with the same name — check the contract address.</li>
</ul>
<h3>People scams</h3>
<ul>
<li>"Guaranteed" returns, account managers, copy-trading groups selling signals.</li>
<li>Impersonated exchange support, fake apps, phishing airdrops.</li>
<li><b>Pig-butchering</b>: a friendly contact builds trust, then steers you to a fake platform showing fake profits. Withdrawals require "taxes" or "fees" — the money is gone.</li>
<li>"Recovery" services promising to get scammed funds back — a second scam.</li>
</ul>
<h3>Rules</h3>
<p>If it guarantees returns, it's a scam. If someone you met online introduces a platform, it's a scam. Never share seed phrases. Verify everything on official sources.</p>
<div class="key">Takeaway: no legitimate trader guarantees returns. Protect your capital from people as well as from markets.</div>`,
quiz:[
{q:"A token lets you buy but blocks selling. This is a…", o:["Rug pull","Honeypot","Wash trade","Airdrop"], a:1},
{q:"A new online friend shows you a platform with big profits, but withdrawal needs a 'tax' first. This is…", o:["Normal","A pig-butchering scam","Exchange KYC checks before a payout","Funding fee"], a:1},
{q:"A service promises to recover your scammed crypto for an upfront fee. This is likely…", o:["Legit","Another scam","Government help","Insurance"], a:1}]},

{ id:"taxes", slot:{ after:1, w:"scen" }, title:"Records, taxes and the business side",
body:`
<h3>Keep records from day one</h3>
<ul>
<li>Every trade: date/time, pair, side, size, price, fees, funding paid/received.</li>
<li>Deposits, withdrawals and transfers between your own wallets.</li>
<li>Export exchange statements regularly — exchanges close, delist pairs or limit history.</li>
</ul>
<h3>Taxes</h3>
<p>Tax rules for crypto differ by country and change often. In Indonesia, crypto transactions on registered exchanges are taxed at source, and the rules and rates have been revised over time — check the current rules from the tax authority (DJP) or a tax adviser rather than relying on old articles. Foreign exchanges may be treated differently. Not knowing the rules doesn't exempt you.</p>
<h3>Run it like a business</h3>
<ul>
<li>Separate trading capital from living money. Never trade money for rent, debt or emergencies.</li>
<li>Track returns after all costs: fees, funding, data subscriptions, taxes.</li>
<li>Set a maximum capital you're willing to lose while learning, and treat it as tuition.</li>
<li>Withdraw some profits regularly; money on an exchange is still at risk.</li>
</ul>
<div class="key">Takeaway: good records make taxes easy and your statistics honest. Trading is a business — run it like one.</div>`,
quiz:[
{q:"Why export exchange statements regularly?", o:["They expire legally after one year and can't be used","Exchanges can close or limit history","Required to trade","Lower fees"], a:1},
{q:"Where should you check current crypto tax rules?", o:["Old blog posts","The tax authority or a tax adviser","Influencers who trade crypto full-time","Exchange chat"], a:1},
{q:"Trading capital should be…", o:["Money needed for rent, so you trade carefully","Separate money you can afford to lose","Borrowed money","All savings"], a:1}]},

{ id:"career", hook:{ q:"You've been profitable at 0.25% risk per trade. What's a good next step?", o:["Jump straight to 2% to make it worth the time", "Step up gradually, e.g. to 0.5%", "Stay at 0.25% forever", "Go all-in on the best setup"], a:1, why:"Scale in steps after a defined milestone, and step back down if results slip. Bigger size feels different, so each step tests your execution again." }, title:"Scaling up and trading professionally",
body:`
<h3>Scaling with rules</h3>
<ul>
<li>Increase risk per trade only after a defined milestone — e.g. 100 live trades with positive expectancy and drawdown within plan.</li>
<li>Step up gradually (e.g. 0.25% → 0.5% → 0.75% → 1%) and step back down if results deteriorate.</li>
<li>Bigger size feels different; expect your execution and emotions to wobble at each step.</li>
<li>Watch liquidity: larger orders move thin markets and slip more.</li>
</ul>
<h3>Prop firms</h3>
<p>Prop firms offer "funded accounts" after an evaluation with rules (profit target, daily loss limit, max drawdown). Many make most of their money from evaluation fees, payout terms vary, and some have failed or refused payouts. If you use one, read the rules carefully, check the firm's track record, and treat fees as a cost.</p>
<h3>Realistic expectations</h3>
<ul>
<li>Consistent professionals often target returns that beat buy-and-hold on a risk-adjusted basis, not 10% a week.</li>
<li>Many people find their real edge is in a related skill — research, risk, building tools — rather than discretionary trading. That's a valid outcome.</li>
<li>Burnout is real. Breaks, other income and a life outside charts make you a better trader.</li>
</ul>
<div class="key">Takeaway: scale slowly by rule, be sceptical of shortcuts, and judge success over years, not weeks.</div>`,
quiz:[
{q:"When should you increase risk per trade?", o:["After a big win","After meeting a defined milestone over many trades","When bored","After a loss, to recover faster while you still have the setup"], a:1},
{q:"A common prop firm business-model risk?", o:["They pay too much","Much revenue comes from evaluation fees; payout terms vary","They're illegal in most countries, so payouts can be seized","No rules"], a:1},
{q:"Sensible step-up of risk per trade?", o:["0.25% → 5%","Gradual, e.g. 0.25% → 0.5% → 0.75%","Double every week until you reach your target","Max from day one"], a:1}]},
];
