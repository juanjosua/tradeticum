# Tradeticum

A self-paced site to learn crypto trading properly: risk first, charts second, proof before money.

- **Learn** — 15 lessons (markets, risk, sizing, leverage, expectancy, charts, setups, management, psychology, journaling, proving an edge), each with a quiz.
- **Risk drills** — endless generated questions on position size, break-even win rate, expectancy, liquidation, R-multiples.
- **Chart trainer** — real historical Binance charts with coin, date and price hidden; go long/short/skip, set stop and target on the chart, see what happened. Stats in R after fees.
- **Calculator** — position size, margin, liquidation, fees, R:R.

React (Vite) front end, built into `site/` and committed, served by a small FastAPI app (`app.py`) that also runs the AI tutor and trade review via Groq. Progress is saved in the browser (localStorage); with an optional account (username + password) it syncs across devices via SQLite on the server (`accounts.py`).

## Run locally

    pip install -r requirements.txt
    GROQ_SECRET_KEY=... uvicorn app:app --port 8002     # serves site/ + /api
    cd frontend && npm install && npm run dev            # hot-reload UI on :5174, proxies /api
    cd frontend && npm run build                         # rebuild site/ before committing

## Test

    python tests/test_accounts.py

## Refresh chart data

    python fetch_data.py

## Deploy (VPS)

    git clone https://github.com/juanjosua/tradeticum.git /opt/tradeticum
    bash /opt/tradeticum/deploy/setup.sh

Serves on 127.0.0.1:8002; public via Cloudflare Tunnel (tradeticum.web.id → http://localhost:8002).

Not financial advice.
