"""Refresh frontend/public/data/candles.json from Binance's public market-data mirror (no key).
Run locally: python fetch_data.py  (api.binance.com is blocked in Indonesia; data-api.binance.vision works)."""
import json, urllib.request

COINS = ["BTC", "ETH", "SOL", "BNB", "XRP", "DOGE", "ADA", "AVAX", "LINK", "LTC", "DOT", "NEAR"]
TFS = ["1h", "4h", "1d"]
out = {}
for c in COINS:
    for tf in TFS:
        url = f"https://data-api.binance.vision/api/v3/klines?symbol={c}USDT&interval={tf}&limit=1000"
        rows = json.load(urllib.request.urlopen(url, timeout=30))
        # [time s, open, high, low, close, volume] with prices trimmed to 6 significant digits
        out[f"{c}_{tf}"] = [[r[0] // 1000] + [float(f"{float(x):.6g}") for x in r[1:6]] for r in rows]
        print(c, tf, len(rows))
json.dump(out, open("frontend/public/data/candles.json", "w"), separators=(",", ":"))
