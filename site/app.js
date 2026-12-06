// Tradeticum: hash-routed single page. All progress lives in localStorage (one learner, no accounts).
const $app = document.getElementById("app");
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem("tt_" + k)) ?? d; } catch { return d; } },
  set(k, v) { localStorage.setItem("tt_" + k, JSON.stringify(v)); },
};
const PASS = 0.8;
const fmt = (x, d = 2) => Number(x).toLocaleString("en-US", { maximumFractionDigits: d });
const pick = a => a[Math.floor(Math.random() * a.length)];
const rnd = (lo, hi, step = 1) => lo + step * Math.floor(Math.random() * ((hi - lo) / step + 1));
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

function lessonDone(id) { return (store.get("quiz", {})[id] ?? 0) >= PASS; }

// ---------- pages ----------
function home() {
  const done = LESSONS.filter(l => lessonDone(l.id)).length;
  const next = LESSONS.find(l => !lessonDone(l.id));
  const d = store.get("drill", { n: 0, ok: 0 });
  const t = store.get("trades", []);
  const totR = t.reduce((s, x) => s + x.r, 0);
  $app.innerHTML = `
  <h1>Learn to trade crypto properly</h1>
  <p class="muted">Risk first, charts second, proof before money. Work through the path: read, pass the quiz, drill the math, then practise decisions on real (hidden) charts.</p>
  <div class="grid">
    <div class="card stat"><span class="muted">Lessons passed</span><b>${done} / ${LESSONS.length}</b></div>
    <div class="card stat"><span class="muted">Risk drills correct</span><b>${d.ok} / ${d.n}</b></div>
    <div class="card stat"><span class="muted">Practice trades</span><b>${t.length}</b></div>
    <div class="card stat"><span class="muted">Practice expectancy</span><b class="${totR >= 0 ? "good" : "bad"}">${t.length ? fmt(totR / t.length) + "R" : "—"}</b></div>
  </div>
  <div class="card">
    ${next ? `<p>Next up: <b>${esc(next.title)}</b></p><a class="btn" href="#/lesson/${next.id}">Continue the path</a>`
           : `<p>All lessons passed. Keep drilling and aim for 100+ practice trades with positive expectancy after fees before any real money.</p><a class="btn" href="#/chart">Open chart trainer</a>`}
  </div>
  <h2>Milestones</h2>
  <ul class="lesson-list">
    ${milestone(done === LESSONS.length, "Pass every lesson quiz")}
    ${milestone(d.ok >= 50 && d.ok / d.n >= 0.9, "50 risk drills correct at 90%+ accuracy")}
    ${milestone(t.length >= 100, "100 practice trades in the chart trainer")}
    ${milestone(t.length >= 100 && totR > 0, "Positive expectancy over 100+ practice trades (fees included)")}
    <li>Then: 1–2 months of journaled paper trading on live markets, then live at 0.25–0.5% risk</li>
  </ul>`;
}
const milestone = (ok, text) => `<li class="${ok ? "done" : ""}">${text}</li>`;

function learn() {
  $app.innerHTML = `<h1>The path</h1><p class="muted">Pass each quiz with ${PASS * 100}% to tick the lesson.</p>
  <ul class="lesson-list">${LESSONS.map(l => `<li class="${lessonDone(l.id) ? "done" : ""}"><a href="#/lesson/${l.id}">${esc(l.title)}</a><span class="unit">${l.unit}</span></li>`).join("")}</ul>`;
}

function lesson(id) {
  const i = LESSONS.findIndex(l => l.id === id);
  if (i < 0) return learn();
  const l = LESSONS[i], next = LESSONS[i + 1];
  $app.innerHTML = `<p class="muted">${l.unit}</p><h1>${esc(l.title)}</h1><article class="lesson">${l.body}</article>
  <h2>Quiz</h2><div id="quiz"></div><div id="qres"></div>
  <p class="row">${i ? `<a href="#/lesson/${LESSONS[i - 1].id}">← Previous</a>` : ""} <span style="flex:1"></span> ${next ? `<a href="#/lesson/${next.id}">Next: ${esc(next.title)} →</a>` : `<a href="#/chart">Go practise →</a>`}</p>`;
  let answered = 0, right = 0;
  const box = document.getElementById("quiz");
  l.quiz.forEach((q, qi) => {
    const c = document.createElement("div");
    c.className = "card";
    c.innerHTML = `<p><b>${qi + 1}. ${q.q}</b></p>${q.o.map((o, oi) => `<button class="opt" data-i="${oi}">${o}</button>`).join("")}<p class="why muted"></p>`;
    c.querySelectorAll(".opt").forEach(b => b.onclick = () => {
      if (c.dataset.done) return;
      c.dataset.done = 1; answered++;
      const ok = +b.dataset.i === q.a; if (ok) right++;
      b.classList.add(ok ? "right" : "wrong");
      c.querySelectorAll(".opt")[q.a].classList.add("right");
      c.querySelector(".why").textContent = (ok ? "Correct. " : "Not quite. ") + (q.why || "");
      if (answered === l.quiz.length) {
        const score = right / l.quiz.length, best = store.get("quiz", {});
        best[l.id] = Math.max(best[l.id] ?? 0, score); store.set("quiz", best);
        document.getElementById("qres").innerHTML = `<div class="card"><b class="${score >= PASS ? "good" : "bad"}">${right} / ${l.quiz.length}</b> — ${score >= PASS ? "lesson passed." : "re-read and try again."} <button class="ghost" onclick="route()">Retry</button></div>`;
      }
    });
    box.appendChild(c);
  });
}

// ---------- risk drills: infinite generated questions ----------
const DRILLS = [
  () => { const acc = pick([500, 1000, 2000, 5000, 10000]), r = pick([0.5, 1, 2]), e = rnd(20, 400), s = +(e * (1 - rnd(2, 8) / 100)).toFixed(2);
    const ans = acc * r / 100 / (e - s);
    return { q: `Account $${fmt(acc)}, risk ${r}%. Long at $${e}, stop $${s}. Position size in coins?`, ans, unit: "coins", how: `Risk $${fmt(acc * r / 100)} ÷ distance $${fmt(e - s)} = ${fmt(ans, 4)} coins.` }; },
  () => { const risk = pick([10, 20, 25, 50, 100]), sp = pick([0.5, 1, 1.5, 2, 2.5, 4, 5]);
    const ans = risk / (sp / 100);
    return { q: `You risk $${risk}. Stop is ${sp}% from entry. Position value in $?`, ans, unit: "$", how: `$${risk} ÷ ${sp / 100} = $${fmt(ans)}.` }; },
  () => { const rr = pick([1, 1.5, 2, 2.5, 3, 4]); const ans = 100 / (1 + rr);
    return { q: `Reward-to-risk ${rr}:1. Break-even win rate in %?`, ans, unit: "%", how: `1 ÷ (1 + ${rr}) = ${fmt(ans, 1)}%.` }; },
  () => { const w = rnd(30, 65), aw = pick([1, 1.5, 2, 2.5, 3]); const ans = w / 100 * aw - (1 - w / 100);
    return { q: `Win rate ${w}%, average win +${aw}R, losses −1R. Expectancy in R per trade?`, ans, unit: "R", how: `${w / 100}×${aw} − ${fmt(1 - w / 100)}×1 = ${fmt(ans, 3)}R.` }; },
  () => { const L = pick([2, 3, 5, 10, 20, 25, 50]), e = rnd(50, 500), side = pick(["long", "short"]);
    const ans = side === "long" ? e * (1 - 1 / L + 0.005) : e * (1 + 1 / L - 0.005);
    return { q: `Isolated ${L}× ${side} from $${e}, maintenance margin 0.5%. Approx. liquidation price?`, ans, unit: "$", how: `${e} × (1 ${side === "long" ? "−" : "+"} 1/${L} ${side === "long" ? "+" : "−"} 0.005) = $${fmt(ans)}.` }; },
  () => { const loss = pick([10, 20, 25, 30, 40, 50, 60, 75]); const ans = loss / (100 - loss) * 100;
    return { q: `Your account is down ${loss}%. Gain in % needed to get back to even?`, ans, unit: "%", how: `${loss} ÷ (100 − ${loss}) = ${fmt(ans, 1)}%.` }; },
  () => { const e = rnd(50, 300), d = rnd(2, 10), side = pick(["long", "short"]), mult = pick([-1, 0.5, 1.5, 2, 3]);
    const s = side === "long" ? e - d : e + d, x = side === "long" ? e + mult * d : e - mult * d;
    return { q: `${side} at $${e}, stop $${s}. You exit at $${x}. Result in R?`, ans: mult, unit: "R", how: `Move ${fmt(side === "long" ? x - e : e - x)} ÷ risk ${d} = ${mult}R.` }; },
];

function drills() {
  const d = store.get("drill", { n: 0, ok: 0 });
  const p = pick(DRILLS)();
  $app.innerHTML = `<h1>Risk drills</h1><p class="muted">Endless generated questions. Answers within 2% count. Score: ${d.ok} / ${d.n}</p>
  <div class="card"><p><b>${p.q}</b></p>
  <form id="f" class="row"><input id="a" inputmode="decimal" autocomplete="off" style="max-width:220px" aria-label="Answer"><span class="muted">${p.unit}</span><button>Check</button></form>
  <p id="r"></p></div>`;
  const a = document.getElementById("a"); a.focus();
  document.getElementById("f").onsubmit = ev => {
    ev.preventDefault();
    const v = parseFloat(a.value.replace(/[$,%\s]/g, ""));
    if (isNaN(v)) return;
    const ok = Math.abs(v - p.ans) <= Math.max(Math.abs(p.ans) * 0.02, 0.01);
    d.n++; if (ok) d.ok++; store.set("drill", d);
    document.getElementById("r").innerHTML = `<span class="${ok ? "good" : "bad"}">${ok ? "Correct" : "Answer: " + fmt(p.ans, 4)}</span> — ${p.how}<br><br><button type="button" onclick="route()">Next question</button>`;
    a.disabled = true;
  };
}

// ---------- calculator ----------
function calc() {
  const v = store.get("calc", { acc: 1000, risk: 1, entry: 100, stop: 97, target: 106, lev: 5 });
  $app.innerHTML = `<h1>Position calculator</h1><p class="muted">Stop first, size second. Liquidation uses isolated margin with 0.5% maintenance margin (approximate).</p>
  <div class="card form" id="cf">${[["acc", "Account $"], ["risk", "Risk %"], ["entry", "Entry"], ["stop", "Stop"], ["target", "Target (optional)"], ["lev", "Leverage ×"]]
    .map(([k, t]) => `<div><label for="c_${k}">${t}</label><input id="c_${k}" inputmode="decimal" value="${v[k] ?? ""}"></div>`).join("")}</div>
  <div class="card" id="co"></div>`;
  const run = () => {
    for (const k in v) v[k] = parseFloat(document.getElementById("c_" + k).value);
    store.set("calc", v);
    const { acc, risk, entry, stop, target, lev } = v, out = document.getElementById("co");
    if (![acc, risk, entry, stop, lev].every(x => x > 0) || entry === stop) { out.textContent = "Fill in account, risk, entry, stop and leverage."; return; }
    const long = stop < entry, riskUsd = acc * risk / 100, size = riskUsd / Math.abs(entry - stop), value = size * entry, margin = value / lev;
    const liq = long ? entry * (1 - 1 / lev + 0.005) : entry * (1 + 1 / lev - 0.005);
    const liqFirst = long ? liq >= stop : liq <= stop;
    const fees = value * 0.001, rr = target > 0 ? (long ? target - entry : entry - target) / Math.abs(entry - stop) : null;
    out.innerHTML = `<p><span class="pill">${long ? "LONG" : "SHORT"}</span></p>
    <p>Risk: <b>$${fmt(riskUsd)}</b> · Size: <b>${fmt(size, 6)}</b> coins · Position value: <b>$${fmt(value)}</b></p>
    <p>Margin at ${lev}×: <b>$${fmt(margin)}</b> ${margin > acc ? `<span class="bad">— more than your account; raise leverage or skip</span>` : ""}</p>
    <p>Liquidation ≈ <b>$${fmt(liq, 4)}</b> ${liqFirst ? `<span class="bad">— hit BEFORE your stop. Lower the leverage.</span>` : `<span class="good">— beyond your stop ✓</span>`}</p>
    <p>Round-trip taker fees ≈ $${fmt(fees)} (${fmt(fees / riskUsd * 100, 1)}% of your risk)</p>
    ${rr !== null ? `<p>Reward : risk = <b class="${rr >= 2 ? "good" : "bad"}">${fmt(rr)} : 1</b> ${rr < 2 ? "— below 2R, check your setup" : ""}</p>` : ""}`;
  };
  document.getElementById("cf").oninput = run; run();
}

// ---------- chart trainer ----------
let CANDLES = null, chart = null;
const SHOW = 150, MAXHOLD = 60, FEE = 0.0005; // taker fee per side

function ema(rows, n) { const k = 2 / (n + 1); let e = rows[0].close; return rows.map(r => ({ time: r.time, value: (e = r.close * k + e * (1 - k)) })); }
function atr(rows, n = 14) { let a = 0; rows.slice(-n).forEach((r, i, s) => { const pc = i ? s[i - 1].close : r.open; a += Math.max(r.high - r.low, Math.abs(r.high - pc), Math.abs(r.low - pc)); }); return a / n; }

async function chartPage() {
  $app.innerHTML = `<h1>Chart trainer</h1><p class="muted">A real historical chart, coin and date hidden, prices rescaled. Decide: long, short or skip. Click the chart to set stop, then target. Entry is the last close (market order, fees ${FEE * 100}% per side). Up to ${MAXHOLD} candles are revealed.</p>
  <div id="chart"></div><div class="card" id="panel">Loading data…</div><div id="tstats"></div>`;
  if (!window.LightweightCharts) { document.getElementById("panel").textContent = "Chart library failed to load (needs internet)."; return; }
  CANDLES ??= await (await fetch("data/candles.json")).json();
  newChart();
}

function newChart() {
  const key = pick(Object.keys(CANDLES)), raw = CANDLES[key];
  const i0 = rnd(SHOW, raw.length - MAXHOLD - 1), base = raw[i0 - SHOW][4], k = 100 / base;
  const rows = raw.slice(i0 - SHOW, i0 + MAXHOLD + 1).map(([t, o, h, l, c, v]) => ({ time: t, open: o * k, high: h * k, low: l * k, close: c * k, v }));
  const past = rows.slice(0, SHOW + 1), future = rows.slice(SHOW + 1), entry = past[SHOW].close, a = atr(past);
  chart?.remove();
  const el = document.getElementById("chart");
  chart = LightweightCharts.createChart(el, { autoSize: true, layout: { background: { color: "#0b0f14" }, textColor: "#8b9bab" },
    grid: { vertLines: { color: "#16202b" }, horzLines: { color: "#16202b" } },
    timeScale: { tickMarkFormatter: () => "", rightOffset: 20 }, localization: { timeFormatter: () => "" } });
  const s = chart.addCandlestickSeries({ upColor: "#10b981", downColor: "#ef4444", wickUpColor: "#10b981", wickDownColor: "#ef4444", borderVisible: false });
  s.setData(past);
  const e20 = chart.addLineSeries({ color: "#f5b942", lineWidth: 1, priceLineVisible: false, lastValueVisible: false });
  const e50 = chart.addLineSeries({ color: "#60a5fa", lineWidth: 1, priceLineVisible: false, lastValueVisible: false });
  const emas = rows => { e20.setData(ema(rows, 20)); e50.setData(ema(rows, 50)); };
  emas(past);
  const st = { side: null, stop: null, target: null, lines: [] };
  const panel = document.getElementById("panel");
  const draw = () => {
    st.lines.forEach(l => s.removePriceLine(l)); st.lines = [];
    if (st.stop) st.lines.push(s.createPriceLine({ price: st.stop, color: "#ef4444", title: "stop" }));
    if (st.target) st.lines.push(s.createPriceLine({ price: st.target, color: "#10b981", title: "target" }));
    const risk = st.stop && Math.abs(entry - st.stop), rr = risk && st.target && Math.abs(st.target - entry) / risk;
    panel.innerHTML = `<p>Entry <b>${fmt(entry, 3)}</b> · ATR(14) <b>${fmt(a, 3)}</b> · Timeframe hidden · <span class="muted">gold = EMA20, blue = EMA50</span></p>
    ${!st.side ? `<div class="row"><button onclick="tt.side('long')">Long</button><button class="red" onclick="tt.side('short')">Short</button><button class="ghost" onclick="tt.skip()">Skip (no trade)</button></div>`
      : `<p><span class="pill">${st.side.toUpperCase()}</span> ${!st.stop ? "Click the chart where your <b>stop</b> goes." : !st.target ? `Stop ${fmt(st.stop, 3)} (${fmt(risk / a, 1)} ATR). Now click your <b>target</b>.` :
        `Stop ${fmt(st.stop, 3)} (${fmt(risk / a, 1)} ATR) · Target ${fmt(st.target, 3)} · <b class="${rr >= 2 ? "good" : "bad"}">${fmt(rr)}R</b> · fees ≈ ${fmt(entry * FEE * 2 / risk, 2)}R`}</p>
        <div class="row">${st.target ? `<button onclick="tt.go()">Place trade</button>` : ""}<button class="ghost" onclick="tt.reset()">Reset</button></div>`}`;
  };
  chart.subscribeClick(p => {
    if (!st.side || st.done || !p.point) return;
    const price = s.coordinateToPrice(p.point.y); if (price == null) return;
    const below = price < entry;
    if (!st.stop) { if (below !== (st.side === "long")) return flash("Stop must be on the losing side of entry."); st.stop = price; }
    else if (!st.target) { if (below === (st.side === "long")) return flash("Target must be on the winning side of entry."); st.target = price; }
    draw();
  });
  const flash = m => { panel.querySelector("p:last-of-type")?.insertAdjacentHTML("beforeend", ` <span class="bad">${m}</span>`); };
  const reveal = (onDone) => {
    let j = 0, exit = null, why = "time";
    const tick = setInterval(() => {
      const c = future[j]; s.update(c); emas(rows.slice(0, SHOW + 2 + j));
      if (st.side) {
        const L = st.side === "long", hitS = L ? c.low <= st.stop : c.high >= st.stop, hitT = L ? c.high >= st.target : c.low <= st.target;
        if (hitS) { exit = st.stop; why = hitT ? "stop (both hit in one candle — counted as stop)" : "stop"; }
        else if (hitT) { exit = st.target; why = "target"; }
      }
      j++;
      if (exit !== null || j >= future.length) { clearInterval(tick); onDone(exit ?? future[j - 1].close, why); }
    }, 40);
  };
  const [coin, tf] = key.split("_");
  const truth = () => `<p class="muted">It was <b>${coin}/USDT ${tf}</b>, ${new Date(past[SHOW].time * 1000).toISOString().slice(0, 10)}.</p>`;
  window.tt = {
    side: x => { st.side = x; draw(); }, reset: () => { st.side = st.stop = st.target = null; draw(); },
    skip: () => { st.done = 1; panel.innerHTML = "Revealing…"; reveal(() => { panel.innerHTML = `<p>Skipped. Here is what happened next.</p>${truth()}<button onclick="newChart()">Next chart</button>`; }); },
    go: () => {
      st.done = 1; panel.innerHTML = "Revealing…";
      reveal((exit, why) => {
        const risk = Math.abs(entry - st.stop), move = st.side === "long" ? exit - entry : entry - exit;
        const r = move / risk - (entry + exit) * FEE / risk;
        const trades = store.get("trades", []);
        trades.push({ r: +r.toFixed(3), side: st.side, plannedRR: +(Math.abs(st.target - entry) / risk).toFixed(2), coin, tf, why }); store.set("trades", trades);
        panel.innerHTML = `<p>Exit: <b>${why}</b> at ${fmt(exit, 3)} → <b class="${r >= 0 ? "good" : "bad"}">${r >= 0 ? "+" : ""}${fmt(r)}R</b> (after fees)</p>${truth()}<button onclick="newChart()">Next chart</button>`;
        stats();
      });
    },
  };
  draw(); stats();
}

function stats() {
  const t = store.get("trades", []), el = document.getElementById("tstats");
  if (!t.length) { el.innerHTML = ""; return; }
  const wins = t.filter(x => x.r > 0), tot = t.reduce((s, x) => s + x.r, 0);
  let peak = 0, eq = 0, dd = 0; t.forEach(x => { eq += x.r; peak = Math.max(peak, eq); dd = Math.max(dd, peak - eq); });
  el.innerHTML = `<h2>Your practice stats</h2><div class="grid">
  <div class="card stat"><span class="muted">Trades</span><b>${t.length}</b></div>
  <div class="card stat"><span class="muted">Win rate</span><b>${fmt(wins.length / t.length * 100, 1)}%</b></div>
  <div class="card stat"><span class="muted">Expectancy</span><b class="${tot >= 0 ? "good" : "bad"}">${fmt(tot / t.length)}R</b></div>
  <div class="card stat"><span class="muted">Total</span><b>${fmt(tot)}R</b></div>
  <div class="card stat"><span class="muted">Max drawdown</span><b>${fmt(dd)}R</b></div>
  <div class="card stat"><span class="muted">Avg planned R:R</span><b>${fmt(t.reduce((s, x) => s + x.plannedRR, 0) / t.length)}</b></div></div>
  <p class="muted">${t.length < 50 ? "Under 50 trades: these numbers are still mostly noise." : "Compare: are your losses from setups, or from stops too tight for ATR?"}
  <button class="ghost" onclick="if(confirm('Delete all practice trades?')){localStorage.removeItem('tt_trades');stats()}">Reset stats</button></p>`;
}

// ---------- router ----------
function route() {
  const [, page, arg] = location.hash.split("/");
  if (chart) { chart.remove(); chart = null; }
  document.querySelectorAll(".top nav a").forEach(a => a.classList.toggle("on", a.getAttribute("href") === "#/" + (page || "")));
  ({ learn, lesson: () => lesson(arg), drills, calc, chart: chartPage }[page] || home)();
  window.scrollTo(0, 0);
}
addEventListener("hashchange", route);
route();
