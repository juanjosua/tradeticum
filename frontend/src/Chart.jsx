import { useEffect, useRef, useState } from "react";
import { createChart } from "lightweight-charts";
import { useStore, fmt, pick, rnd, askAI, loadCandles, read, save, today } from "./util.js";
import { PageHero } from "./pages.jsx";

const SHOW = 150, MAXHOLD = 60, FEE = 0.0005; // taker fee per side
let CANDLES = null; // fetched once per visit

const ema = (rows, n) => { const k = 2 / (n + 1); let e = rows[0].close; return rows.map(r => ({ time: r.time, value: (e = r.close * k + e * (1 - k)) })); };
const atr = (rows, n = 14) => rows.slice(-n).reduce((a, r, i, s) => { const pc = i ? s[i - 1].close : r.open; return a + Math.max(r.high - r.low, Math.abs(r.high - pc), Math.abs(r.low - pc)); }, 0) / n;

function newGame() {
  const key = pick(Object.keys(CANDLES)), raw = CANDLES[key];
  const i0 = rnd(SHOW, raw.length - MAXHOLD - 1), k = 100 / raw[i0 - SHOW][4]; // rescale so price gives nothing away
  const rows = raw.slice(i0 - SHOW, i0 + MAXHOLD + 1).map(([t, o, h, l, c]) => ({ time: t, open: o * k, high: h * k, low: l * k, close: c * k }));
  const past = rows.slice(0, SHOW + 1);
  const [coin, tf] = key.split("_");
  return { rows, past, future: rows.slice(SHOW + 1), entry: past[SHOW].close, atr: atr(past), coin, tf, date: new Date(past[SHOW].time * 1000).toISOString().slice(0, 10) };
}

export default function Chart() {
  const box = useRef(), g = useRef({}); // g: chart objects + current game, read inside chart callbacks
  const [game, setGame] = useState(null);
  const [st, setSt] = useState({ phase: "side" }); // side → stop → target → ready → reveal → done
  const [msg, setMsg] = useState("");
  const [trades, setTrades] = useStore("trades", []);
  const [review, setReview] = useState(null);
  const [err, setErr] = useState("");

  const start = () => {
    const gm = newGame(), c = g.current;
    c.series.setData(gm.past);
    c.e20.setData(ema(gm.past, 20)); c.e50.setData(ema(gm.past, 50));
    (c.lines || []).forEach(l => c.series.removePriceLine(l)); c.lines = [];
    c.chart.timeScale().fitContent();
    c.game = gm; c.st = { phase: "side" };
    setGame(gm); setSt(c.st); setMsg(""); setReview(null);
  };
  const update = s => {
    const c = g.current; c.st = s; setSt(s); setMsg("");
    c.lines.forEach(l => c.series.removePriceLine(l)); c.lines = [];
    if (s.stop) c.lines.push(c.series.createPriceLine({ price: s.stop, color: "#ef4444", title: "stop" }));
    if (s.target) c.lines.push(c.series.createPriceLine({ price: s.target, color: "#10b981", title: "target" }));
  };

  useEffect(() => {
    const chart = createChart(box.current, { autoSize: true, layout: { background: { color: "#0f1b35" }, textColor: "#93a4c3" },
      grid: { vertLines: { color: "#1a2b52" }, horzLines: { color: "#1a2b52" } },
      timeScale: { tickMarkFormatter: () => "", rightOffset: 20 }, localization: { timeFormatter: () => "" } });
    const series = chart.addCandlestickSeries({ upColor: "#10b981", downColor: "#ef4444", wickUpColor: "#10b981", wickDownColor: "#ef4444", borderVisible: false });
    const line = color => chart.addLineSeries({ color, lineWidth: 1, priceLineVisible: false, lastValueVisible: false });
    Object.assign(g.current, { chart, series, e20: line("#f5b942"), e50: line("#60a5fa"), lines: [] });
    chart.subscribeClick(p => {
      const { st: s, game: gm } = g.current;
      if (!p.point || !gm || !["stop", "target"].includes(s.phase)) return;
      const price = series.coordinateToPrice(p.point.y);
      if (price == null) return;
      const losingSide = (price < gm.entry) === (s.side === "long");
      if (s.phase === "stop") losingSide ? update({ ...s, phase: "target", stop: price }) : setMsg("Stop must be on the losing side of entry.");
      else !losingSide ? update({ ...s, phase: "ready", target: price }) : setMsg("Target must be on the winning side of entry.");
    });
    let alive = true;
    (async () => {
      try { CANDLES ??= await loadCandles(); if (alive) start(); }
      catch { setErr("Could not load chart data."); }
    })();
    return () => { alive = false; clearInterval(g.current.tick); chart.remove(); };
  }, []);

  const reveal = (s, onDone) => {
    const c = g.current, gm = c.game;
    let j = 0, exit = null, why = "time limit";
    update({ ...s, phase: "reveal" });
    c.tick = setInterval(() => {
      const k = gm.future[j];
      c.series.update(k);
      const sofar = gm.rows.slice(0, SHOW + 2 + j); c.e20.update(ema(sofar, 20).at(-1)); c.e50.update(ema(sofar, 50).at(-1));
      if (s.side) {
        const L = s.side === "long", hitS = L ? k.low <= s.stop : k.high >= s.stop, hitT = L ? k.high >= s.target : k.low <= s.target;
        if (hitS) { exit = s.stop; why = hitT ? "stop (both hit in one candle — counted as stop)" : "stop"; }
        else if (hitT) { exit = s.target; why = "target"; }
      }
      j++;
      if (exit !== null || j >= gm.future.length) { clearInterval(c.tick); onDone(exit ?? gm.future[j - 1].close, why, j); }
    }, 40);
  };

  const place = () => reveal(st, (exit, why, bars) => {
    const risk = Math.abs(game.entry - st.stop), move = st.side === "long" ? exit - game.entry : game.entry - exit;
    const r = move / risk - (game.entry + exit) * FEE / risk;
    const t = { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), r: +r.toFixed(3), side: st.side, plannedRR: +(Math.abs(st.target - game.entry) / risk).toFixed(2), coin: game.coin, tf: game.tf, why };
    setTrades([...trades, t]);
    update({ ...st, phase: "done", exit, why, bars, r });
  });
  // copy the finished practice trade into the journal, so practice and real trades are reviewed the same way
  const toJournal = () => {
    const r2 = x => +x.toFixed(4);
    const j = { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), date: today(), coin: `${game.coin} (practice)`, side: st.side, setup: "Chart trainer", tf: game.tf,
      entry: String(r2(game.entry)), stop: String(r2(st.stop)), target: String(r2(st.target)), size: "1", exit: String(r2(st.exit)), fees: String(r2((game.entry + st.exit) * FEE)), // size 1 so the journal's R includes the same fees
      emotion: 3, followed: true,
      notes: `Chart trainer, ${game.date}. Exit: ${st.why}. Trainer result after fees: ${fmt(st.r)}R.`, checks: [] };
    save("journal", [j, ...read("journal", [])]);
    update({ ...st, logged: true });
  };
  const skip = () => reveal({ phase: "reveal" }, () => update({ phase: "done", skipped: true }));

  const askReview = async () => {
    setReview("Thinking…");
    const s = g.current.st, gm = game, risk = Math.abs(gm.entry - s.stop);
    const r2 = x => +x.toFixed(2);
    const last20 = gm.past.slice(-20), e20 = ema(gm.past, 20).at(-1).value, e50 = ema(gm.past, 50).at(-1).value;
    const hi = Math.max(...last20.map(x => x.high)), lo = Math.min(...last20.map(x => x.low));
    try {
      setReview(await askAI("review", {
        side: s.side, entry: r2(gm.entry), stop: r2(s.stop), target: r2(s.target),
        stop_distance_in_atr: r2(risk / gm.atr), planned_reward_to_risk: r2(Math.abs(s.target - gm.entry) / risk),
        fees_in_r: r2(gm.entry * FEE * 2 / risk), atr14: r2(gm.atr), ema20: r2(e20), ema50: r2(e50),
        entry_vs_ema50: gm.entry > e50 ? "above" : "below", ema20_vs_ema50: e20 > e50 ? "above" : "below",
        last_20_candles_high: r2(hi), last_20_candles_low: r2(lo),
        last_40_candles_ohlc: gm.past.slice(-40).map(x => [r2(x.open), r2(x.high), r2(x.low), r2(x.close)]),
        outcome: { exit_reason: s.why, result_r_after_fees: r2(s.r), candles_held: s.bars },
      }));
    } catch (e) { setReview(e.message); }
  };

  const t = trades, risk = st.stop && game && Math.abs(game.entry - st.stop), rr = risk && st.target && Math.abs(st.target - game.entry) / risk;
  return <>
    <PageHero kicker="Practice" title="Chart trainer" img="/brand/page-chart.svg">
      <p className="muted">A real historical chart, coin and date hidden, prices rescaled. Decide: long, short or skip. Click the chart to set stop, then target. Entry is the last close (market order, fees {FEE * 100}% per side). Up to {MAXHOLD} candles are revealed.</p>
    </PageHero>
    <div id="chart" ref={box} />
    <div className="card">
      {err ? <p className="bad">{err}</p> : !game ? "Loading data…" : <>
        <p>Entry <b>{fmt(game.entry, 3)}</b> · ATR(14) <b>{fmt(game.atr, 3)}</b> · <span className="muted">gold = EMA20, blue = EMA50</span></p>
        {st.phase === "side" && <div className="row"><button onClick={() => update({ phase: "stop", side: "long" })}>Long</button><button className="red" onClick={() => update({ phase: "stop", side: "short" })}>Short</button><button className="ghost" onClick={skip}>Skip (no trade)</button></div>}
        {["stop", "target", "ready"].includes(st.phase) && <>
          <p><span className="pill">{st.side.toUpperCase()}</span>{" "}
            {st.phase === "stop" ? <>Click the chart where your <b>stop</b> goes.</>
              : <>Stop {fmt(st.stop, 3)} ({fmt(risk / game.atr, 1)} ATR) · {st.phase === "target" ? <>Now click your <b>target</b>.</>
                : <>Target {fmt(st.target, 3)} · <b className={rr >= 2 ? "good" : "bad"}>{fmt(rr)}R</b> · fees ≈ {fmt(game.entry * FEE * 2 / risk)}R</>}</>}
            {msg && <span className="bad"> {msg}</span>}</p>
          <div className="row">{st.phase === "ready" && <button onClick={place}>Place trade</button>}<button className="ghost" onClick={() => update({ phase: "side" })}>Reset</button></div>
        </>}
        {st.phase === "reveal" && <p>Revealing…</p>}
        {st.phase === "done" && <>
          {st.skipped ? <p>Skipped. Here is what happened next.</p>
            : <p>Exit: <b>{st.why}</b> at {fmt(st.exit, 3)} → <b className={st.r >= 0 ? "good" : "bad"}>{st.r >= 0 ? "+" : ""}{fmt(st.r)}R</b> (after fees)</p>}
          <p className="muted">It was <b>{game.coin}/USDT {game.tf}</b>, {game.date}.</p>
          <div className="row"><button onClick={start}>Next chart</button>{!st.skipped && !review && <button className="ghost" onClick={askReview}>AI review of my decision</button>}
            {!st.skipped && <button className="ghost" onClick={toJournal} disabled={st.logged}>{st.logged ? "In your journal ✓" : "Log to journal"}</button>}</div>
          {review && <div className="msg assistant" style={{ marginTop: "1rem" }}>{review}</div>}
        </>}
      </>}
    </div>
    <Stats t={t} reset={() => confirm("Delete all practice trades?") && setTrades([])} />
  </>;
}

function Stats({ t, reset }) {
  if (!t.length) return null;
  const wins = t.filter(x => x.r > 0).length, tot = t.reduce((s, x) => s + x.r, 0);
  let peak = 0, eq = 0, dd = 0; t.forEach(x => { eq += x.r; peak = Math.max(peak, eq); dd = Math.max(dd, peak - eq); });
  const S = ({ l, v, c }) => <div className="card stat"><span className="muted">{l}</span><b className={c}>{v}</b></div>;
  return <>
    <h2>Your practice stats</h2>
    <div className="grid">
      <S l="Trades" v={t.length} /><S l="Win rate" v={fmt(wins / t.length * 100, 1) + "%"} />
      <S l="Expectancy" v={fmt(tot / t.length) + "R"} c={tot >= 0 ? "good" : "bad"} /><S l="Total" v={fmt(tot) + "R"} />
      <S l="Max drawdown" v={fmt(dd) + "R"} /><S l="Avg planned R:R" v={fmt(t.reduce((s, x) => s + x.plannedRR, 0) / t.length)} />
    </div>
    <p className="muted">{t.length < 50 ? "Under 50 trades: these numbers are still mostly noise." : "Compare: are your losses from setups, or from stops too tight for ATR?"} <button className="ghost" onClick={reset}>Reset stats</button></p>
  </>;
}
