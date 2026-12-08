# Tradeticum

A self-paced site to learn crypto trading properly: risk first, charts second, proof before money.

- **Learn** — 55 lessons in 10 units (starting with the go-live path and its gates), from foundations to going professional. Each has a quiz, worked calculations, hands-on tasks, auto-checked chart exercises on real anonymised charts, personal notes and glossary tooltips.
- **Chart gym** — endless mixed chart exercises (structure, candles, indicators, divergence, risk/execution) with per-skill accuracy, a daily goal and a streak.
- **Review** — mixed review (missed questions come back first), "What would you do?" decision scenarios, and a 40-question final exam.
- **Risk drills** — endless generated questions on position size, break-even win rate, expectancy, liquidation, R-multiples.
- **Chart trainer** — real historical Binance charts with coin, date and price hidden; go long/short/skip, set stop and target on the chart, see what happened. Stats in R after fees. Limit or market entries, fixed / break-even / trailing stops (or no target), stop slippage and maker/taker fees, volume, an optional higher-timeframe view, graded skips and a coin-flip benchmark.
- **Calculator** — position size, margin, liquidation, fees, R:R, plus a Monte Carlo equity simulator.
- **Journal** — log real or paper trades with the pre-trade checklist; R after fees, stats by setup, CSV export.
- **Glossary** and a printable **cheat sheet**. Optional accounts sync all progress; Account page has backup/import. Installable and works offline (service worker).

React (Vite) front end, built into `site/` and committed, served by a small FastAPI app (`app.py`) that also runs the AI tutor and trade review via Groq. Progress is saved in the browser (localStorage); with an optional account (username + password) it syncs across devices via SQLite on the server (`accounts.py`).

## Run locally

    pip install -r requirements.txt
    GROQ_SECRET_KEY=... uvicorn app:app --port 8002     # serves site/ + /api
    cd frontend && npm install && npm run dev            # hot-reload UI on :5174, proxies /api
    cd frontend && npm run build                         # rebuild site/ before committing

## Test

`node tests/test_chart_exercises.mjs` checks every chart exercise can be generated from the bundled data.

    python tests/test_accounts.py

## Refresh chart data

    python fetch_data.py

## Deploy (VPS)

    git clone https://github.com/juanjosua/tradeticum.git /opt/tradeticum
    bash /opt/tradeticum/deploy/setup.sh

Serves on 127.0.0.1:8002; public via Cloudflare Tunnel (tradeticum.web.id → http://localhost:8002).

Not financial advice.
