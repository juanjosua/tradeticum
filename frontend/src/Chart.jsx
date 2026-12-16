import { useEffect, useRef, useState } from "react";
import { createChart } from "lightweight-charts";
import { Link } from "react-router-dom";
import { useStore, fmt, pick, rnd, askAI, loadCandles, read, save, today, edgeStats, num, TOUCH, tapWords, SMOOTH, goTo, modeOf } from "./util.js";
import { PageHero, EdgeGate } from "./pages.jsx";
import { simulate, randomSide, goodSkip, skipSkill, archiveTrades, archiveSkips, quadrant, higherTF, htfTrend, coach, breakdown, biggestGap, regime, oneRegime, FEE, MAKER, FILLWAIT, SLIP } from "./trainer-sim.js";

const SHOW = 150, MAXHOLD = 60;
const MANAGE = { fixed: "Fixed stop", be: "Move stop to break-even at +1R", trail: "Trail the stop 2 × ATR behind price" };
let CANDLES = null; // fetched once per visit
let KEPT = null; // the chart and setup in progress, so switching tabs mid-trade doesn't deal a fresh chart (this visit only)

const ema = (rows, n) => { const k = 2 / (n + 1); let e = rows[0].close; return rows.map(r => ({ time: r.time, value: (e = r.close * k + e * (1 - k)) })); };
const atr = (rows, n = 14) => rows.slice(-n).reduce((a, r, i, s) => { const pc = i ? s[i - 1].close : r.open; return a + Math.max(r.high - r.low, Math.abs(r.high - pc), Math.abs(r.low - pc)); }, 0) / n;
const vol = r => ({ time: r.time, value: r.value, color: r.close >= r.open ? "#10b98155" : "#ef444455" });
// Money risk per trade from the position calculator, so practice is sized like a real account.
const moneyRisk = c => { const acc = num(c?.acc), pct = num(c?.risk), ok = acc > 0 && pct > 0 && pct <= 100;
  return ok ? { acc, pct, usd: acc * pct / 100 } : { acc: 1000, pct: 1, usd: 10 }; };
const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

function newGame() {
  const key = pick(Object.keys(CANDLES)), raw = CANDLES[key];
  const i0 = rnd(SHOW, raw.length - MAXHOLD - 1), k = 100 / raw[i0 - SHOW][4]; // rescale so price gives nothing away
  const rows = raw.slice(i0 - SHOW, i0 + MAXHOLD + 1).map(([t, o, h, l, c, v = 0]) => ({ time: t, open: o * k, high: h * k, low: l * k, close: c * k, value: v }));
  const past = rows.slice(0, SHOW + 1);
  const [coin, tf] = key.split("_");
  return { rows, past, future: rows.slice(SHOW + 1), entry: past[SHOW].close, atr: atr(past), coin, tf, htf: higherTF(raw, i0, tf, k),
    regime: regime(past), date: new Date(past[SHOW].time * 1000).toISOString().slice(0, 10) };
}

// Small read-only chart of the next timeframe up, ending at the entry candle.
function HigherTF({ htf }) {
  const box = useRef();
  useEffect(() => {
    if (!htf) return;
    const chart = createChart(box.current, { autoSize: true, layout: { background: { color: "#0f1b35" }, textColor: "#93a4c3" },
      grid: { vertLines: { color: "#1a2b52" }, horzLines: { color: "#1a2b52" } }, handleScroll: false, handleScale: false,
      timeScale: { tickMarkFormatter: () => "" }, localization: { timeFormatter: () => "" } });
    chart.addCandlestickSeries({ upColor: "#10b981", downColor: "#ef4444", wickUpColor: "#10b981", wickDownColor: "#ef4444", borderVisible: false }).setData(htf.rows);
    chart.addLineSeries({ color: "#60a5fa", lineWidth: 1, priceLineVisible: false, lastValueVisible: false }).setData(ema(htf.rows, 50));
    chart.timeScale().fitContent();
    return () => chart.remove();
  }, [htf]);
  return <div ref={box} className="htfchart" />;
}

export default function Chart() {
  const box = useRef(), g = useRef({}); // g: chart objects + current game, read inside chart callbacks
  const [game, setGame] = useState(null);
  const [st, setSt] = useState({ phase: "side" });
  const result = useRef();
  useEffect(() => { if (TOUCH && st.phase === "done") result.current?.scrollIntoView({ behavior: SMOOTH, block: "nearest" }); }, [st.phase]); // side → order → (entry) → stop → target → ready → reveal → done
  const [msg, setMsg] = useState("");
  const [trades, setTrades] = useStore("trades", []);
  const [skips, setSkips] = useStore("skips", []);
  const [showHtf, setShowHtf] = useState(() => localStorage.getItem("tt_htf") === "1");
  const [review, setReview] = useState(null);
  const [err, setErr] = useState("");
  const [pend, setPend] = useState(null); // touch: the tapped price, waiting for Confirm

  const start = (gm = newGame(), s = { phase: "side" }) => {
    const c = g.current;
    c.series.setData(gm.past); c.vol.setData(gm.past.map(vol));
    c.e20.setData(ema(gm.past, 20)); c.e50.setData(ema(gm.past, 50));
    (c.lines || []).forEach(l => c.series.removePriceLine(l)); c.lines = [];
    c.chart.timeScale().fitContent();
    c.game = gm; c.st = s;
    setGame(gm); setSt(s); setMsg(""); setReview(null); setPend(null); lines(s);
  };
  const lines = (s, stop = s.stop) => {
    const c = g.current;
    c.lines.forEach(l => c.series.removePriceLine(l)); c.lines = [];
    if (s.type === "limit" && s.entry) c.lines.push(c.series.createPriceLine({ price: s.entry, color: "#60a5fa", title: "limit" }));
    if (stop) c.lines.push(c.series.createPriceLine({ price: stop, color: "#ef4444", title: stop !== s.stop ? "moved stop" : "stop" }));
    if (s.target) c.lines.push(c.series.createPriceLine({ price: s.target, color: "#10b981", title: "target" }));
  };
  const update = s => { g.current.st = s; setSt(s); setMsg(""); setPend(null); lines(s); };
  // a chosen price becomes the limit, stop or target, if it is on the right side of entry
  const choosePrice = price => {
    const { st: s, game: gm } = g.current, below = e => price < e, L = s.side === "long";
    if (s.phase === "entry") below(gm.entry) === L ? update({ ...s, phase: "stop", entry: price }) : setMsg(`A ${L ? "buy" : "sell"} limit must be ${L ? "below" : "above"} the last close (otherwise it is just a market order).`);
    else if (s.phase === "stop") below(s.entry) === L ? update({ ...s, phase: "target", stop: price }) : setMsg("Stop must be on the losing side of entry.");
    else below(s.entry) !== L ? update({ ...s, phase: "ready", target: price }) : setMsg("Target must be on the winning side of entry.");
  };
  // one level back: ready > target > stop > limit price > order type
  const back = () => update(st.phase === "ready" ? { ...st, phase: "target", target: undefined, manage: "fixed" }
    : st.phase === "target" ? { ...st, phase: "stop", stop: undefined }
    : st.phase === "stop" && st.type === "limit" ? { ...st, phase: "entry", entry: undefined } : { phase: "order", side: st.side });
  useEffect(() => { // dashed preview line for a tapped, unconfirmed price
    const c = g.current; if (!c.series) return;
    if (c.prev) { c.series.removePriceLine(c.prev); c.prev = null; }
    if (pend != null) c.prev = c.series.createPriceLine({ price: pend, color: "#e2e8f0", lineStyle: 2, title: "confirm?" });
  }, [pend]);

  useEffect(() => {
    const chart = createChart(box.current, { autoSize: true, layout: { background: { color: "#0f1b35" }, textColor: "#93a4c3" },
      grid: { vertLines: { color: "#1a2b52" }, horzLines: { color: "#1a2b52" } },
      timeScale: { tickMarkFormatter: () => "", rightOffset: 20 }, localization: { timeFormatter: () => "" },
      handleScroll: !TOUCH, handleScale: !TOUCH }); // on touch a swipe scrolls the page and can't shift the price scale under the next tap
    const series = chart.addCandlestickSeries({ upColor: "#10b981", downColor: "#ef4444", wickUpColor: "#10b981", wickDownColor: "#ef4444", borderVisible: false });
    series.priceScale().applyOptions({ scaleMargins: { top: 0.06, bottom: 0.22 } });
    const v = chart.addHistogramSeries({ priceScaleId: "vol", priceFormat: { type: "volume" }, priceLineVisible: false, lastValueVisible: false });
    chart.priceScale("vol").applyOptions({ scaleMargins: { top: 0.82, bottom: 0 } });
    const line = color => chart.addLineSeries({ color, lineWidth: 1, priceLineVisible: false, lastValueVisible: false });
    Object.assign(g.current, { chart, series, vol: v, e20: line("#f5b942"), e50: line("#60a5fa"), lines: [] });
    chart.subscribeClick(p => {
      const { st: s, game: gm } = g.current;
      if (!p.point || !gm || !["entry", "stop", "target"].includes(s.phase)) return;
      const price = series.coordinateToPrice(p.point.y);
      if (price == null) return;
      if (TOUCH) { setPend(price); setMsg(""); } else g.current.choosePrice(price); // a finger is imprecise: show it, let it be nudged, then confirm
    });
    let alive = true;
    (async () => {
      try { CANDLES ??= await loadCandles(); if (alive) KEPT && !["reveal", "done"].includes(KEPT.st.phase) ? start(KEPT.game, KEPT.st) : start(); }
      catch { setErr("Could not load chart data."); }
    })();
    return () => { alive = false; clearInterval(g.current.tick); chart.remove(); KEPT = g.current.game ? { game: g.current.game, st: g.current.st } : null; };
  }, []);

  // animate the future candles; path (optional) is the stop in force after each candle
  const reveal = (s, bars, path, onDone) => {
    const c = g.current, gm = c.game;
    let j = 0;
    update({ ...s, phase: "reveal" });
    c.tick = setInterval(() => {
      const k = gm.future[j];
      c.series.update(k); c.vol.update(vol(k));
      const sofar = gm.rows.slice(0, SHOW + 2 + j); c.e20.update(ema(sofar, 20).at(-1)); c.e50.update(ema(sofar, 50).at(-1));
      if (path?.[j] != null && path[j] !== path[j - 1]) lines(s, path[j]);
      j++;
      if (j >= bars) { clearInterval(c.tick); onDone(); }
    }, 40);
  };

  g.current.choosePrice = choosePrice;
  const place = () => {
    const gm = game, s = st, res = simulate(gm.future, gm.atr, s);
    if (TOUCH) scrollTo({ top: box.current.getBoundingClientRect().top + scrollY - (h => (getComputedStyle(h).position === "sticky" ? h.offsetHeight : 0))(document.querySelector("header.top")) - 8, behavior: SMOOTH }); // watch the candles play out
    if (res.unfilled) return reveal(s, gm.future.length, null, () => update({ ...s, phase: "done", unfilled: true }));
    const risk = Math.abs(s.entry - s.stop), trend = htfTrend(gm.htf?.rows);
    // recorded now, not after the animation: leaving while a loser plays out can't keep it out of your stats
    const t = { id: newId(), r: +res.r.toFixed(3), side: s.side, type: s.type, manage: s.manage, plannedRR: s.target == null ? null : +(Math.abs(s.target - s.entry) / risk).toFixed(2),
        rand: +randomSide(gm.future, gm.atr, gm.entry, s).toFixed(3), coin: gm.coin, tf: gm.tf, regime: gm.regime, why: res.why,
        stopAtr: +(risk / gm.atr).toFixed(2), withHtf: trend && (trend === "up") === (s.side === "long"), riskUsd: +money.usd.toFixed(2),
        gs: goodSkip(gm.future, gm.atr, gm.entry) }; // same no-trade test as a skip, so skips have a base rate
    setTrades(cur => [...cur, t]);
    reveal({ ...s, hide: t.id }, res.bars, res.path, () => { // hide: keep the new result out of the stats until the candles have played
      const notes = coach({ ...t, feeR: s.entry * FEE * 2 / risk, htfName: gm.htf?.name });
      update({ ...s, phase: "done", exit: res.exit, why: res.why, bars: res.bars, r: res.r, rand: t.rand, notes, riskUsd: t.riskUsd, plannedRR: t.plannedRR });
    });
  };
  const skip = () => {
    const gm = game, good = goodSkip(gm.future, gm.atr, gm.entry);
    setSkips(cur => [...cur, { id: newId(), good, coin: gm.coin, tf: gm.tf }]);
    reveal({ phase: "reveal" }, gm.future.length, null, () => {
      update({ phase: "done", skipped: true, good });
    });
  };
  // copy the finished practice trade into the journal, so practice and real trades are reviewed the same way
  const toJournal = () => {
    const r2 = x => +x.toFixed(4), size = st.riskUsd ? st.riskUsd / Math.abs(st.entry - st.stop) : 1; // the size your calculator risk gives
    const fees = size * (st.entry * (st.type === "limit" ? MAKER : FEE) + st.exit * (st.why === "target" ? MAKER : FEE));
    const j = { id: newId(), date: today(), coin: `${game.coin} (practice)`, side: st.side, setup: "Chart trainer", tf: game.tf, mode: "practice",
      entry: String(r2(st.entry)), stop: String(r2(st.stop)), target: st.target == null ? "" : String(r2(st.target)), size: String(+size.toPrecision(6)), exit: String(r2(st.exit)), fees: String(r2(fees)), // fees for that size, so the journal's R matches the trainer's
      emotion: 3, followed: true, checks: [],
      notes: `Chart trainer, ${game.date}. ${st.type === "limit" ? "Limit" : "Market"} entry, ${MANAGE[st.manage][0].toLowerCase() + MANAGE[st.manage].slice(1)}. Exit: ${st.why}. Trainer result after fees: ${fmt(st.r)}R.` };
    const firstLog = !read("journal", []).some(x => modeOf(x) === "practice");
    save("journal", [j, ...read("journal", [])]);
    update({ ...st, logged: true, firstLog });
  };

  const askReview = async () => {
    setReview("Thinking…");
    const s = g.current.st, gm = game, risk = Math.abs(s.entry - s.stop);
    const r2 = x => +x.toFixed(2);
    const last20 = gm.past.slice(-20), e20 = ema(gm.past, 20).at(-1).value, e50 = ema(gm.past, 50).at(-1).value;
    const hi = Math.max(...last20.map(x => x.high)), lo = Math.min(...last20.map(x => x.low));
    try {
      setReview(await askAI("review", {
        side: s.side, order_type: s.type, last_close: r2(gm.entry), entry: r2(s.entry), stop: r2(s.stop), target: s.target == null ? "none (trailing stop)" : r2(s.target),
        stop_management: MANAGE[s.manage], stop_distance_in_atr: r2(risk / gm.atr), planned_reward_to_risk: s.target == null ? null : r2(Math.abs(s.target - s.entry) / risk),
        fees_in_r: r2(s.entry * FEE * 2 / risk), atr14: r2(gm.atr), ema20: r2(e20), ema50: r2(e50),
        entry_vs_ema50: s.entry > e50 ? "above" : "below", ema20_vs_ema50: e20 > e50 ? "above" : "below",
        last_20_candles_high: r2(hi), last_20_candles_low: r2(lo),
        last_40_candles_ohlc: gm.past.slice(-40).map(x => [r2(x.open), r2(x.high), r2(x.low), r2(x.close)]),
        outcome: { exit_reason: s.why, result_r_after_fees: r2(s.r), candles_held: s.bars, random_direction_benchmark_r: r2(s.rand) },
      }));
    } catch (e) { setReview(e.message); }
  };

  const money = moneyRisk(read("calc", null)), coins = st.stop && st.entry ? money.usd / Math.abs(st.entry - st.stop) : 0;
  const risk = st.stop && st.entry && Math.abs(st.entry - st.stop), rr = risk && st.target && Math.abs(st.target - st.entry) / risk;
  const toggleHtf = () => { localStorage.setItem("tt_htf", showHtf ? "0" : "1"); setShowHtf(!showHtf); };
  return <>
    <PageHero kicker="Practice" title="Chart trainer" img="/brand/page-chart.svg">
      <details className="tintro" open={!TOUCH || (!trades.length && !skips.length)}><summary>How it works</summary><p className="muted">A real historical chart, coin and date hidden, prices rescaled. Decide: long, short or skip. Enter at market (the last close) or with a limit order at a better price; then {tapWords("click")} your stop and target, and choose how to manage the stop. Fees {FEE * 100}% taker / {MAKER * 100}% maker per side; stops fill {SLIP} ATR worse (slippage). Up to {MAXHOLD} candles are revealed.</p></details>
    </PageHero>
    <div className="trainer">{/* phones: the step controls come right after the chart, the higher-timeframe chart after them */}
    <div id="chart" ref={box} />
    {pend != null && ["entry", "stop", "target"].includes(st.phase) && <p className="row pend">
            <span>{st.phase === "entry" ? "Limit" : st.phase === "stop" ? "Stop" : "Target"} at <b>{fmt(pend, 3)}</b>{st.phase !== "entry" && st.entry && <span className="muted"> ({fmt(Math.abs(pend - st.entry) / game.atr, 1)} ATR from entry)</span>}</span>
            <button className="ghost" aria-label="Nudge up" onClick={() => setPend(p => p + game.atr / 10)}>▲</button>
            <button className="ghost" aria-label="Nudge down" onClick={() => setPend(p => p - game.atr / 10)}>▼</button>
            <button onClick={() => choosePrice(pend)}>Confirm</button>{msg && <span className="bad">{msg}</span>}</p>}
    {game?.htf && <p className="row htfrow" style={{ margin: ".5rem 0" }}><button className="ghost" onClick={toggleHtf}>{showHtf ? "Hide" : "Show"} higher timeframe ({game.htf.name})</button>
      {showHtf && <span className="muted">Same moment on the {game.htf.name} chart, blue = EMA50. Its last candle is still forming.</span>}</p>}
    {game?.htf && showHtf && <div className="htfwrap"><HigherTF htf={game.htf} /></div>}
    <div className="card tcontrols">
      {err ? <p className="bad">{err}</p> : !game ? "Loading data…" : <>
        <details className="tinfo" open={!TOUCH}><summary>Last close {fmt(game.entry, 3)} · ATR {fmt(game.atr, 3)} · risk ${fmt(money.usd)}</summary><p>Last close <b>{fmt(game.entry, 3)}</b> · ATR(14) <b>{fmt(game.atr, 3)}</b> · <span className="muted">gold = EMA20, blue = EMA50, bars = volume</span><br />
          <span className="muted">Account ${fmt(money.acc)}, risk {money.pct}% = <b>${fmt(money.usd)}</b> per trade (from your <Link to="/calc">calculator</Link>)</span></p></details>
        {st.phase === "side" && <div className="row"><button onClick={() => update({ phase: "order", side: "long" })}>Long</button><button className="red" onClick={() => update({ phase: "order", side: "short" })}>Short</button><button className="ghost" onClick={skip}>Skip (no trade)</button></div>}
        {st.phase === "order" && <><p><span className="pill">{st.side.toUpperCase()}</span> How do you enter?</p>
          <div className="row"><button onClick={() => update({ ...st, phase: "stop", type: "market", entry: game.entry, manage: "fixed" })}>Market — now at {fmt(game.entry, 3)}</button>
            <button className="ghost" onClick={() => update({ ...st, phase: "entry", type: "limit", manage: "fixed" })}>Limit — at a better price</button>
            <button className="ghost" onClick={() => update({ phase: "side" })}>Back</button></div></>}
        {["entry", "stop", "target", "ready"].includes(st.phase) && <>
          <p><span className="pill">{st.side.toUpperCase()} · {st.type}</span>{" "}
            {st.phase === "entry" ? <>{tapWords("Click")} the chart where your <b>limit {st.side === "long" ? "buy" : "sell"}</b> goes. It must fill within {FILLWAIT} candles or there is no trade.</>
              : st.phase === "stop" ? <>{st.type === "limit" && <>Limit {fmt(st.entry, 3)} · </>}{tapWords("Click")} the chart where your <b>stop</b> goes.</>
              : <>{st.type === "limit" && <>Limit {fmt(st.entry, 3)} · </>}Stop {fmt(st.stop, 3)} ({fmt(risk / game.atr, 1)} ATR) · {st.phase === "target" ? <>Now {tapWords("click")} your <b>target</b>.</>
                : <>{st.target == null ? "No target" : <>Target {fmt(st.target, 3)} · <b className={rr >= 2 ? "good" : "bad"}>{fmt(rr)}R{rr < 2 && " (under 2R)"}</b></>} · fees ≈ {fmt(st.entry * FEE * 2 / risk)}R<br />Size for ${fmt(money.usd)} risk: <b>{fmt(coins, 4)}</b> units = <b>${fmt(coins * st.entry)}</b> position{coins * st.entry > money.acc && <span className="bad"> — bigger than your account: this needs leverage. A wider stop or a smaller risk keeps it spot.</span>}</>}</>}
            {msg && <span className="bad"> {msg}</span>}</p>
          {st.phase === "target" && <p><button className="ghost" onClick={() => update({ ...st, phase: "ready", target: null, manage: "trail" })}>No target — exit only by trailing stop</button></p>}
          {st.phase === "ready" && <p><label htmlFor="mg" style={{ display: "inline", margin: 0 }}>Stop management </label>
            <select id="mg" value={st.manage} onChange={e => update({ ...st, manage: e.target.value })} style={{ maxWidth: 320, display: "inline-block" }}>
              {Object.entries(MANAGE).filter(([k]) => st.target != null || k === "trail").map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></p>}
          <div className="row">{st.phase === "ready" && <button onClick={place}>Place trade</button>}{st.phase !== "entry" || st.type === "limit" ? <button className="ghost" onClick={back}>Back one step</button> : null}<button className="ghost" onClick={() => (st.stop == null || confirm("Clear this setup and start the trade again?")) && update({ phase: "side" })}>Reset</button></div>
        </>}
        <div aria-live="polite">{st.phase === "reveal" && <p>Revealing…</p>}</div>
        {st.phase === "done" && <div ref={result} style={{ scrollMarginBottom: "5rem" }}>
          {st.skipped ? <p>Skipped. {st.good ? <span className="good">Good skip — a standard 2R trade either way would not have worked.</span> : <span className="muted">A standard 2R trade (1.5 ATR stop) would have worked one way here. Skipping is still fine if it wasn't your setup.</span>}</p>
            : st.unfilled ? <p>Your limit was not filled within {FILLWAIT} candles — no trade, no loss. Missed trades are the price of better entries; that's fine.</p>
            : <p>Exit: <b>{st.why}</b> at {fmt(st.exit, 3)} → <b className={st.r >= 0 ? "good" : "bad"}>{st.r >= 0 ? "+" : ""}{fmt(st.r)}R</b> (after fees){st.riskUsd != null && <> = <b className={st.r >= 0 ? "good" : "bad"}>{st.r >= 0 ? "+" : "−"}${fmt(Math.abs(st.r * st.riskUsd))}</b></>} <span className="muted">· coin-flip direction with your stops: {fmt(st.rand)}R</span></p>}
          {st.notes && <div className="coach">{st.notes.length ? <>{st.notes.map(c => <p key={c.lesson}>{c.msg} <Link to={`/lesson/${c.lesson}`}>{c.title} →</Link></p>)}<p>{quadrant(st.r, st.notes, st.plannedRR)}</p></>
            : <p>Decision checks passed: stop beyond normal noise, room to the target, not against the bigger trend. {quadrant(st.r, st.notes, st.plannedRR)}</p>}</div>}
          <p className="muted">It was <b>{game.coin}/USDT {game.tf}</b>, {game.date}.</p>
          <div className="row"><button onClick={() => { start(); if (TOUCH) goTo(box.current); }}>Next chart</button>{!st.skipped && !st.unfilled && !review && <button className="ghost" onClick={askReview}>Ask the AI for more</button>}
            {!st.skipped && !st.unfilled && <button className="ghost" onClick={toJournal} disabled={st.logged}>{st.logged ? "In your journal ✓" : "Log to journal"}</button>}{st.logged && <Link to="/journal">Open the journal →</Link>}</div>
          {st.firstLog && <p className="muted">Saved as a practice entry; your paper and real stats stay separate.</p>}
          {review && <div className="msg assistant" style={{ marginTop: "1rem" }}>{review}</div>}
        </div>}
      </>}
    </div>
    </div>
    <Stats all={st.hide ? trades.filter(x => x.id !== st.hide) : trades} skips={skips.filter(x => !x.arch)} reset={() => {
      if (!confirm("Start a new sample? Your current trades are archived, not deleted, and stay visible as an earlier sample.")) return;
      setTrades(archiveTrades); setSkips(archiveSkips);
    }} />
  </>;
}

function Stats({ all, skips, reset }) {
  const t = all.filter(x => !x.arch), old = all.filter(x => x.arch);
  if (!all.length && !skips.length) return null;
  const S = ({ l, v, c }) => <div className="card stat"><span className="muted">{l}</span><b className={c}>{v}</b></div>;
  const e = edgeStats(t.map(x => x.r)), b = t.filter(x => x.rand != null), planned = t.filter(x => x.plannedRR != null);
  const vs = edgeStats(b.map(x => x.r - x.rand)); // paired: your R minus the coin flip's on the same chart
  const best3 = t.length >= 10 ? [...t].sort((x, y) => y.r - x.r).slice(3) : null, without = best3 && best3.reduce((s, x) => s + x.r, 0) / best3.length;
  const samples = new Set(old.map(x => x.arch)).size, oldMean = old.length ? old.reduce((s, x) => s + x.r, 0) / old.length : 0;
  const groups = breakdown(t), gap = biggestGap(groups), only = oneRegime(groups);
  const usd = t.filter(x => x.riskUsd != null), usdSum = usd.reduce((s, x) => s + x.r * x.riskUsd, 0);
  const good = skips.filter(x => x.good).length, sk = skipSkill(skips, t);
  return <>
    <h2>Your practice stats</h2>
    {!t.length && <p className="muted">New sample started — play a trade to begin.</p>}
    {t.length > 0 && <><div className="grid">
      <S l="Trades" v={t.length} /><S l="Win rate" v={fmt(t.filter(x => x.r > 0).length / t.length * 100, 1) + "%"} />
      <S l="Expectancy" v={fmt(e.mean) + "R"} c={e.mean >= 0 ? "good" : "bad"} /><S l="Total" v={fmt(e.mean * e.n) + "R"} />{usd.length > 0 && <S l="Total in $" v={(usdSum < 0 ? "−$" : "$") + fmt(Math.abs(usdSum))} c={usdSum >= 0 ? "good" : "bad"} />}
      <S l="Max drawdown" v={fmt(e.maxDD) + "R"} /><S l="Avg planned R:R" v={planned.length ? fmt(planned.reduce((s, x) => s + x.plannedRR, 0) / planned.length) : "—"} />
    </div>
    <EdgeGate e={e} />
    {vs && <p>Vs a coin flip <span className="muted">(random direction, your stops and targets, same charts)</span>: <b className={vs.mean > 0 ? "good" : "bad"}>{vs.mean > 0 ? "+" : ""}{fmt(vs.mean)}R</b> per trade{vs.n > 1 && <> ± {fmt(2 * vs.se)}R</>} over {vs.n} trades —{" "}
      {vs.n < 2 ? <span className="muted">too few trades to judge.</span>
        : vs.low > 0 ? <span className="good">your direction calls beat a coin flip on this sample.</span>
        : vs.mean + 2 * vs.se < 0 ? <span className="bad">worse than a coin flip: your direction calls cost you.</span>
        : <span className="muted">not proven yet: the band still includes 0, so your results may come from risk management or luck.</span>}</p>}
    {best3 && e.mean > 0 && without <= 0 && <p className="bad">Without your best 3 trades: {fmt(without)}R per trade. Your result depends on a few big winners — more trades will show whether they repeat.</p>}
    {only && e.mean > 0 && <p className="bad">All your profit comes from <b>{only.hi.label.toLowerCase()}</b> charts ({fmt(only.hi.exp)}R per trade, {only.hi.n} trades); in {only.lo.map(r => `${r.label.toLowerCase()} (${fmt(r.exp)}R, ${r.n})`).join(", ")} you lose. That may be the market, not your skill: check the condition before you trade, or practise until the others stop losing.</p>}
    <details className="breakdown"><summary>Where your R comes from <span className="muted">(hints, not proof)</span></summary>
      {groups.length ? <>
        {gap && <p>Biggest difference — {gap.dim.toLowerCase()}: <b>{gap.hi.label}</b> {fmt(gap.hi.exp)}R ({gap.hi.n}) vs <b>{gap.lo.label}</b> {fmt(gap.lo.exp)}R ({gap.lo.n}).</p>}
        <table className="jtable"><thead><tr><th>Group</th><th>Trades</th><th>Win</th><th>Expectancy</th><th>Total</th></tr></thead>
          <tbody>{groups.flatMap(g => [<tr key={g.dim}><th colSpan="5" style={{ textAlign: "left" }}>{g.dim}</th></tr>,
            ...g.rows.map(r => <tr key={g.dim + r.label} className={r.n < 30 ? "muted" : ""}><td>{r.label}</td><td>{r.n}</td><td>{fmt(r.win * 100, 0)}%</td><td className={r.n < 30 ? "" : r.exp > 0 ? "good" : "bad"}>{fmt(r.exp)}R</td><td>{fmt(r.total, 1)}R</td></tr>)])}</tbody></table>
        <p className="muted">Groups under 10 trades are hidden; greyed groups (under 30) are mostly noise. Stop size and trend are recorded from this version on; regime (trend or range, volatility vs the visible chart) from December 2026.</p>
      </> : <p className="muted">Play 10+ trades of one kind (for example 10 longs) to see a breakdown.</p>}
    </details></>}
    {sk ? <p>Charts you skipped were no-trade charts <b>{fmt(sk.skip * 100, 0)}%</b> of the time; charts you traded, <b>{fmt(sk.traded * 100, 0)}%</b>.{" "}
      {sk.clear ? (sk.diff > 0 ? "Skipped charts were dull more often than traded ones. " : "Traded charts were dull more often than skipped ones. ") : ""}
      <span className="muted">{sk.clear ? "" : "Not proven yet. "}(This sample: {sk.ns} skips, {sk.nt} trades; difference {fmt(sk.diff * 100, 0)} ± {fmt(sk.band * 100, 0)} points. A no-trade chart is one where a standard 1.5 ATR stop / 2R trade failed both ways.)</span></p>
    : skips.length > 0 && <p>Skipped <b>{skips.length}</b> {skips.length === 1 ? "chart" : "charts"} · <b>{fmt(good / skips.length * 100, 0)}%</b> good skips <span className="muted">(a standard 1.5 ATR stop / 2R trade would have failed both ways)</span>.</p>}
    {samples > 0 && <p className="muted">Earlier samples: {samples} · {old.length} trades · {fmt(oldMean)}R per trade. A good run that starts after a reset can still be luck — your whole history counts.</p>}
    <p className="muted">{t.length < 100 ? "Under 100 trades: these numbers are still mostly noise." : "Compare: are your losses from setups, or from stops too tight for ATR?"} {t.length > 0 && <button className="ghost" onClick={reset}>Start a new sample</button>}</p>
  </>;
}
