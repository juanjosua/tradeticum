# Tradeticum

A self-paced site to learn crypto trading properly: risk first, charts second, proof before money.

- **Learn** — 15 lessons (markets, risk, sizing, leverage, expectancy, charts, setups, management, psychology, journaling, proving an edge), each with a quiz.
- **Risk drills** — endless generated questions on position size, break-even win rate, expectancy, liquidation, R-multiples.
- **Chart trainer** — real historical Binance charts with coin, date and price hidden; go long/short/skip, set stop and target on the chart, see what happened. Stats in R after fees.
- **Calculator** — position size, margin, liquidation, fees, R:R.

Plain static HTML/JS, progress saved in the browser (localStorage). No build step.

## Run locally

    python -m http.server 8002 --directory site

## Refresh chart data

    python fetch_data.py

## Deploy (VPS)

    git clone https://github.com/juanjosua/tradeticum.git /opt/tradeticum
    bash /opt/tradeticum/deploy/setup.sh

Serves on 127.0.0.1:8002; public via Cloudflare Tunnel (tradeticum.web.id → http://localhost:8002).

Not financial advice.
