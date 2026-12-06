"""Generate the decorative SVGs in frontend/public/brand (deterministic): python gen_art.py
bg-candles.svg  faint candlestick skyline fixed behind every page
hero.svg        home-page illustration: a long setup with entry, stop and target zones (the course's core idea)"""
import random

BLUE, BLUE2, GREEN, RED, GOLD = "#0e93fb", "#1d7bff", "#10b981", "#ef4444", "#f5b942"


def walk(n, seed, start=100.0, drift=0.0, vol=1.6):
    rnd, p, out = random.Random(seed), start, []
    for _ in range(n):
        o = p
        c = o + rnd.gauss(drift, vol)
        h, l = max(o, c) + abs(rnd.gauss(0, vol * 0.6)), min(o, c) - abs(rnd.gauss(0, vol * 0.6))
        out.append((o, h, l, c)); p = c
    return out


def candles(rows, x0, w, y_of, up, down, body_w=0.6, opacity=1.0):
    step, s = w / len(rows), []
    for i, (o, h, l, c) in enumerate(rows):
        x, col = x0 + i * step + step / 2, up if c >= o else down
        top, bot = y_of(max(o, c)), y_of(min(o, c))
        s.append(f'<line x1="{x:.1f}" y1="{y_of(h):.1f}" x2="{x:.1f}" y2="{y_of(l):.1f}" stroke="{col}" stroke-width="1.2" opacity="{opacity}"/>')
        s.append(f'<rect x="{x - step * body_w / 2:.1f}" y="{top:.1f}" width="{step * body_w:.1f}" height="{max(bot - top, 1):.1f}" rx="1" fill="{col}" opacity="{opacity}"/>')
    return s


def scale(rows, top, bottom):
    hi, lo = max(r[1] for r in rows), min(r[2] for r in rows)
    return lambda v: bottom - (v - lo) / (hi - lo) * (bottom - top)


def background():
    W, H = 1600, 420
    rows = walk(110, 7, drift=0.25, vol=2.2)
    y = scale(rows, 40, H - 10)
    ema, k, e, pts = [], 2 / 21, rows[0][3], []
    for i, r in enumerate(rows):
        e = r[3] * k + e * (1 - k); pts.append(f"{i * W / len(rows) + W / len(rows) / 2:.1f},{y(e):.1f}")
    body = candles(rows, 0, W, y, BLUE, "#3b5b9a")
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" preserveAspectRatio="xMidYMax slice">'
            f'<defs><linearGradient id="f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/>'
            f'<stop offset=".6" stop-color="#fff" stop-opacity="1"/></linearGradient><mask id="m"><rect width="{W}" height="{H}" fill="url(#f)"/></mask></defs>'
            f'<g mask="url(#m)" opacity=".16">{"".join(body)}'
            f'<polyline points="{" ".join(pts)}" fill="none" stroke="{GOLD}" stroke-width="2"/></g></svg>')


def hero():
    W, H = 560, 360
    pre = walk(31, 11, drift=0.05, vol=1.1)  # sideways drift into the entry
    entry_i = 30
    entry = pre[entry_i][3]; stop = min(r[2] for r in pre[22:]) - 0.6; target = entry + 2 * (entry - stop)
    # after entry: a shallow dip that respects the stop, then a climb that tags the target
    post, p = [], entry
    path = [-0.35, -0.25, 0.1, 0.25, 0.35, 0.5, 0.65, 0.8, 0.95, 1.05]
    rnd = random.Random(5)
    for f in path:
        c = entry + f * (target - entry); o = p
        post.append((o, max(o, c) + abs(rnd.gauss(0, 0.4)), min(o, c) - abs(rnd.gauss(0, 0.4)), c)); p = c
    rows = pre + post
    allv = rows + [(target, target + 1, stop - 1, target)]
    y = scale(allv, 40, H - 40)
    x0, cw = 30, W - 120
    step = cw / len(rows); ex = x0 + entry_i * step + step / 2
    s = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" role="img" aria-label="A long trade: entry, a stop below, a target at two times the risk">',
         '<defs><linearGradient id="card" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#15244a"/><stop offset="1" stop-color="#0f1b35"/></linearGradient>'
         f'<radialGradient id="glow" cx=".8" cy=".1" r=".9"><stop offset="0" stop-color="{BLUE}" stop-opacity=".35"/><stop offset="1" stop-color="{BLUE}" stop-opacity="0"/></radialGradient></defs>',
         f'<rect x="1" y="1" width="{W - 2}" height="{H - 2}" rx="18" fill="url(#card)" stroke="#253c6b"/>',
         f'<rect x="1" y="1" width="{W - 2}" height="{H - 2}" rx="18" fill="url(#glow)"/>']
    for gy in range(60, H - 20, 50):
        s.append(f'<line x1="20" x2="{W - 20}" y1="{gy}" y2="{gy}" stroke="#1a2b52"/>')
    # reward and risk zones from the entry candle onward
    s.append(f'<rect x="{ex:.1f}" y="{y(target):.1f}" width="{x0 + cw - ex + 10:.1f}" height="{y(entry) - y(target):.1f}" fill="{GREEN}" opacity=".14"/>')
    s.append(f'<rect x="{ex:.1f}" y="{y(entry):.1f}" width="{x0 + cw - ex + 10:.1f}" height="{y(stop) - y(entry):.1f}" fill="{RED}" opacity=".16"/>')
    for v, col, label in [(target, GREEN, "TARGET  +2R"), (entry, BLUE, "ENTRY"), (stop, RED, "STOP  −1R")]:
        s.append(f'<line x1="{ex:.1f}" x2="{x0 + cw + 10:.1f}" y1="{y(v):.1f}" y2="{y(v):.1f}" stroke="{col}" stroke-width="1.5" stroke-dasharray="5 4"/>')
        s.append(f'<text x="{x0 + cw + 16:.1f}" y="{y(v) + 4:.1f}" fill="{col}" font-family="system-ui,sans-serif" font-size="11" font-weight="700">{label.split("  ")[0]}</text>')
        if "  " in label:
            s.append(f'<text x="{x0 + cw + 16:.1f}" y="{y(v) + 17:.1f}" fill="{col}" font-family="system-ui,sans-serif" font-size="10" opacity=".8">{label.split("  ")[1]}</text>')
    s += candles(rows, x0, cw, y, GREEN, RED, body_w=0.62)
    e, k, pts = rows[0][3], 2 / 11, []
    for i, r in enumerate(rows):
        e = r[3] * k + e * (1 - k); pts.append(f"{x0 + i * step + step / 2:.1f},{y(e):.1f}")
    s.append(f'<polyline points="{" ".join(pts)}" fill="none" stroke="{GOLD}" stroke-width="2" opacity=".9"/>')
    s.append(f'<circle cx="{ex:.1f}" cy="{y(entry):.1f}" r="5" fill="{BLUE}" stroke="#fff" stroke-width="2"/>')
    s.append('</svg>')
    return "".join(s)


UW, UH = 360, 180
def _svg(body, label):
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {UW} {UH}" role="img" aria-label="{label}">{"".join(body)}</svg>'


def _text(x, y, t, col, size=10, anchor="start"):
    return f'<text x="{x}" y="{y}" fill="{col}" font-family="system-ui,sans-serif" font-size="{size}" font-weight="700" text-anchor="{anchor}">{t}</text>'


def unit_foundations():
    """Order book depth: bids left, asks right, spread in the middle."""
    rnd, b = random.Random(3), []
    for i in range(9):
        y = 22 + i * 16
        bw, aw = 30 + i * 13 + rnd.randint(0, 18), 30 + i * 12 + rnd.randint(0, 22)
        b.append(f'<rect x="{168 - bw}" y="{y}" width="{bw}" height="12" rx="3" fill="{GREEN}" opacity="{0.9 - i * 0.07:.2f}"/>')
        b.append(f'<rect x="192" y="{y}" width="{aw}" height="12" rx="3" fill="{RED}" opacity="{0.9 - i * 0.07:.2f}"/>')
    b.append(f'<line x1="180" x2="180" y1="14" y2="170" stroke="{BLUE}" stroke-width="2" stroke-dasharray="4 4"/>')
    b += [_text(40, 14, "BIDS", GREEN), _text(320, 14, "ASKS", RED, anchor="end"), _text(180, 178, "SPREAD", BLUE, 9, "middle")]
    return _svg(b, "Order book: bids, asks and the spread")


def unit_risk():
    """Same trades, same scale: 1% risk shrugs off a losing streak, 10% risk is crippled by it."""
    seq = [2, -1, -1, 2, -1, 2, -1, -1, -1, -1, -1, -1, -1, -1, 2, -1, 2, -1, -1, 2, -1, 2, 2, -1, -1, 2, -1, 2]
    a = c = 100.0; pa, pc = [], []
    y = lambda v: 160 - (v - 30) * 1.15
    for i, r in enumerate([0] + seq):
        a *= 1 + 0.01 * r; c *= 1 + 0.10 * r
        low = min(low, c) if i else 100.0
        x = 14 + i * 332 / len(seq); pa.append(f"{x:.1f},{y(a):.1f}"); pc.append(f"{x:.1f},{y(c):.1f}")
    b = [f'<line x1="14" x2="346" y1="{y(100):.1f}" y2="{y(100):.1f}" stroke="#93a4c3" stroke-opacity=".4" stroke-dasharray="3 4"/>',
         _text(346, y(100) - 5, "START", "#93a4c3", 8, "end"),
         f'<polyline points="{" ".join(pc)}" fill="none" stroke="{RED}" stroke-width="2.5"/>',
         f'<polyline points="{" ".join(pa)}" fill="none" stroke="{BLUE}" stroke-width="3"/>',
         _text(14, 14, "RISK 1% / TRADE", BLUE), _text(14, 176, f"RISK 10% / TRADE: DOWN {100 - low:.0f}% AT WORST", RED)]
    return _svg(b, "Same trades: 1% risk barely dips in a losing streak, 10% risk loses over half the account")


def unit_charts():
    """Candles bouncing between support and resistance."""
    rnd, rows, p = random.Random(8), [], 50.0
    for i in range(30):
        o = p; target = 70 if (i // 7) % 2 == 0 else 32
        c = o + (target - o) * 0.28 + rnd.gauss(0, 2.2); c = min(max(c, 30), 72)
        rows.append((o, max(o, c) + abs(rnd.gauss(0, 1.5)), min(o, c) - abs(rnd.gauss(0, 1.5)), c)); p = c
    y = lambda v: 170 - (v - 24) * 2.8
    b = [f'<rect x="10" y="{y(74):.1f}" width="340" height="{y(68) - y(74):.1f}" fill="{RED}" opacity=".18"/>',
         f'<rect x="10" y="{y(34):.1f}" width="340" height="{y(28) - y(34):.1f}" fill="{GREEN}" opacity=".18"/>']
    b += candles(rows, 10, 340, y, GREEN, RED)
    b += [_text(346, y(74) - 4, "RESISTANCE", RED, 9, "end"), _text(346, y(28) + 12, "SUPPORT", GREEN, 9, "end")]
    return _svg(b, "Price ranging between support and resistance zones")


def unit_trading():
    """Pre-trade checklist with ticks."""
    items = ["Higher-timeframe bias", "Setup named", "Stop beyond noise", "Target 2R or more", "Size from formula"]
    b = []
    for i, t in enumerate(items):
        y = 22 + i * 31
        b.append(f'<rect x="40" y="{y}" width="280" height="24" rx="7" fill="#15244a" stroke="#253c6b"/>')
        b.append(f'<circle cx="58" cy="{y + 12}" r="8" fill="{GREEN if i < 4 else BLUE}"/>')
        b.append(f'<path d="M54 {y + 12} l3 3 l6 -6" stroke="#fff" stroke-width="2" fill="none"/>' if i < 4 else
                 f'<circle cx="58" cy="{y + 12}" r="3" fill="#fff"/>')
        b.append(f'<text x="76" y="{y + 16}" fill="#eef3fb" font-family="system-ui,sans-serif" font-size="12">{t}</text>')
    return _svg(b, "Pre-trade checklist")


def unit_you():
    """Calm, planned trading vs tilt: a steady line and a jagged one."""
    rnd, calm, tilt = random.Random(4), [], []
    for i in range(60):
        x = 10 + i * 5.7
        calm.append(f"{x:.1f},{70 - i * 0.5 + rnd.gauss(0, 2):.1f}")
        tilt.append(f"{x:.1f},{130 + rnd.gauss(0, 4 + i * 0.35) + i * 0.4:.1f}")
    b = [f'<polyline points="{" ".join(tilt)}" fill="none" stroke="{RED}" stroke-width="2" opacity=".85"/>',
         f'<polyline points="{" ".join(calm)}" fill="none" stroke="{BLUE}" stroke-width="3"/>',
         _text(14, 22, "FOLLOWS THE PLAN", BLUE), _text(14, 176, "REVENGE + FOMO", RED)]
    return _svg(b, "A steady equity line from following the plan, a jagged falling one from emotional trading")


def unit_live():
    """The path: learn, drill, practise, paper, live small."""
    steps = ["Learn", "Drill", "Practise", "Paper", "Live small"]
    b = [f'<path d="M30 150 C 110 150, 120 40, 330 30" fill="none" stroke="#253c6b" stroke-width="4"/>']
    pts = [(30, 150), (95, 132), (160, 88), (240, 52), (330, 30)]
    for i, ((x, y), t) in enumerate(zip(pts, steps)):
        b.append(f'<circle cx="{x}" cy="{y}" r="{9 if i < 4 else 12}" fill="{BLUE if i < 4 else GREEN}" stroke="#0f1b35" stroke-width="3"/>')
        b.append(_text(x, y + (26 if i < 2 else -18), t.upper(), "#eef3fb" if i < 4 else GREEN, 9, "middle"))
    return _svg(b, "The path from learning to trading live with small risk")


def page_drills():
    """Flash cards of risk math, the front one answered."""
    b = []
    cards = [("Break-even at 2:1?", "33%"), ("Down 50%, gain to recover?", "100%"), ("$20 risk, 2% stop: size?", "$1,000")]
    for i, (q, a) in enumerate(cards):
        x, y, rot = 78 + i * 28, 28 + i * 16, (-8, -3, 2)[i]
        front = i == 2
        b.append(f'<g transform="rotate({rot} {x + 105} {y + 52})"><rect x="{x}" y="{y}" width="210" height="104" rx="12" '
                 f'fill="{"#1b2e5c" if front else "#15244a"}" stroke="{BLUE if front else "#253c6b"}" stroke-width="{2 if front else 1}"/>')
        b.append(f'<text x="{x + 16}" y="{y + 34}" fill="#eef3fb" font-family="system-ui,sans-serif" font-size="13" opacity="{1 if front else .5}">{q}</text>')
        if front:
            b.append(f'<text x="{x + 16}" y="{y + 80}" fill="{GREEN}" font-family="system-ui,sans-serif" font-size="30" font-weight="800">{a}</text>')
            b.append(f'<circle cx="{x + 184}" cy="{y + 70}" r="13" fill="{GREEN}"/><path d="M{x + 178} {y + 70} l4 4 l8 -8" stroke="#fff" stroke-width="2.5" fill="none"/>')
        b.append('</g>')
    return _svg(b, "Risk math flash cards")


def page_calc():
    """Same dollar risk, two stops: a tight stop allows a big position, a wide stop a small one."""
    b = []
    for i, (label, dist, size) in enumerate([("TIGHT STOP", 22, 250), ("WIDE STOP", 66, 84)]):
        x0, y0 = 22 + i * 172, 30
        b.append(_text(x0, y0 - 10, label, "#93a4c3", 9))
        b.append(f'<line x1="{x0}" x2="{x0 + 118}" y1="{y0 + 30}" y2="{y0 + 30}" stroke="{BLUE}" stroke-width="2"/>')
        b.append(f'<rect x="{x0}" y="{y0 + 30}" width="118" height="{dist}" fill="{RED}" opacity=".18"/>')
        b.append(f'<line x1="{x0}" x2="{x0 + 118}" y1="{y0 + 30 + dist}" y2="{y0 + 30 + dist}" stroke="{RED}" stroke-width="2" stroke-dasharray="4 3"/>')
        b.append(_text(x0 + 122, y0 + 34, "ENTRY", BLUE, 8))
        b.append(_text(x0 + 122, y0 + 34 + dist, "STOP", RED, 8))
        b.append(f'<rect x="{x0}" y="150" width="{size * 118 / 250:.0f}" height="14" rx="4" fill="url(#g{i})"/>')
        b.append(_text(x0, 145, f"SIZE {'BIG' if i == 0 else 'SMALL'}", "#eef3fb", 9))
        b.append(f'<defs><linearGradient id="g{i}"><stop offset="0" stop-color="{BLUE}"/><stop offset="1" stop-color="{BLUE2}"/></linearGradient></defs>')
    b.append(_text(180, 178, "SAME $ RISK", GOLD, 9, "middle"))
    return _svg(b, "Position size: same dollar risk, tight stop means bigger size, wide stop means smaller size")


def page_chart():
    """Blind chart: the past is visible, the future is hidden behind a question mark."""
    rows = walk(26, 31, drift=0.15, vol=1.3)
    y = scale(rows, 30, 160)
    b = candles(rows, 10, 230, y, GREEN, RED)
    b.append(f'<rect x="246" y="18" width="104" height="150" rx="10" fill="#0b1530" stroke="{BLUE}" stroke-dasharray="5 4"/>')
    b.append(f'<text x="298" y="108" fill="{BLUE}" font-family="system-ui,sans-serif" font-size="56" font-weight="800" text-anchor="middle">?</text>')
    b.append(_text(298, 158, "HIDDEN", "#93a4c3", 9, "middle"))
    last = y(rows[-1][3])
    b.append(f'<line x1="10" x2="246" y1="{last:.1f}" y2="{last:.1f}" stroke="{BLUE}" stroke-width="1.2" stroke-dasharray="3 3"/>')
    return _svg(b, "A chart with the future hidden behind a question mark")


def page_learn():
    """The ten units as stops on a winding road."""
    n = 10
    pts = [(24 + i * 34.5, 135 if i % 2 == 0 else 60) for i in range(n)]
    d = "M" + " ".join(f"{x:.1f},{y}" for x, y in pts)
    b = [f'<path d="{d}" fill="none" stroke="#253c6b" stroke-width="5" stroke-linejoin="round"/>',
         f'<path d="{d}" fill="none" stroke="{BLUE}" stroke-width="2" stroke-dasharray="2 6" stroke-linecap="round"/>']
    for i, (x, y) in enumerate(pts):
        col = GREEN if i == n - 1 else BLUE
        b.append(f'<circle cx="{x:.1f}" cy="{y}" r="12" fill="{col}" stroke="#0f1b35" stroke-width="3"/>')
        b.append(f'<text x="{x:.1f}" y="{y + 4}" fill="#fff" font-family="system-ui,sans-serif" font-size="10" font-weight="800" text-anchor="middle">{i + 1}</text>')
    b += [_text(24, 165, "BASICS", "#eef3fb", 8.5, "middle"), _text(334.5, 36, "PRO", GREEN, 8.5, "middle")]
    return _svg(b, "Ten units from basics to professional practice")


def unit_internals():
    """Open interest bars rising under price, with funding dots turning hot."""
    rnd, b = random.Random(9), []
    price, oi = [], []
    for i in range(28):
        price.append(60 + i * 2.2 + rnd.gauss(0, 3)); oi.append(20 + i * 2.6 + rnd.gauss(0, 4))
    for i, v in enumerate(oi):
        x = 14 + i * 12
        b.append(f'<rect x="{x}" y="{170 - v:.1f}" width="8" height="{v:.1f}" rx="2" fill="{BLUE}" opacity="{0.25 + i * 0.022:.2f}"/>')
    pts = " ".join(f"{18 + i * 12},{150 - v:.1f}" for i, v in enumerate(price))
    b.append(f'<polyline points="{pts}" fill="none" stroke="#eef3fb" stroke-width="2.5"/>')
    for i in range(0, 28, 3):
        heat = i / 27
        col = GREEN if heat < .5 else (GOLD if heat < .8 else RED)
        b.append(f'<circle cx="{18 + i * 12}" cy="16" r="5" fill="{col}"/>')
    b += [_text(14, 36, "FUNDING", "#93a4c3", 8), _text(346, 176, "OPEN INTEREST", BLUE, 8, "end")]
    return _svg(b, "Price and open interest rising together while funding heats up")


def unit_macro():
    """Four-year cycle waves with halving markers."""
    b, pts = [], []
    import math
    for i in range(181):
        x = 10 + i * 340 / 180
        t = i / 180 * 3
        y = 120 - 70 * max(0, math.sin(math.pi * (t % 1) * 1.15)) ** 1.6 - t * 10
        pts.append(f"{x:.1f},{y:.1f}")
    b.append(f'<polyline points="{" ".join(pts)}" fill="none" stroke="{BLUE}" stroke-width="3"/>')
    for k in range(3):
        x = 10 + k * 340 / 3
        b.append(f'<line x1="{x:.1f}" x2="{x:.1f}" y1="20" y2="170" stroke="{GOLD}" stroke-dasharray="3 4" opacity=".7"/>')
        b.append(_text(x + 4, 168, "HALVING", GOLD, 8))
    return _svg(b, "Repeating market cycles with halving markers")


def unit_strategies():
    """Trend following and mean reversion side by side."""
    rnd, b = random.Random(13), []
    up = " ".join(f"{14 + i * 5.4:.1f},{150 - i * 3.4 + rnd.gauss(0, 4):.1f}" for i in range(30))
    rng = " ".join(f"{194 + i * 5.4:.1f},{95 + 40 * __import__('math').sin(i / 2.2) + rnd.gauss(0, 3):.1f}" for i in range(30))
    b.append(f'<polyline points="{up}" fill="none" stroke="{GREEN}" stroke-width="2.5"/>')
    b.append(f'<line x1="194" x2="350" y1="50" y2="50" stroke="{RED}" stroke-dasharray="4 3"/><line x1="194" x2="350" y1="140" y2="140" stroke="{GREEN}" stroke-dasharray="4 3"/>')
    b.append(f'<polyline points="{rng}" fill="none" stroke="{BLUE}" stroke-width="2.5"/>')
    b += [_text(14, 176, "TREND", GREEN, 9), _text(194, 176, "RANGE", BLUE, 9)]
    return _svg(b, "A trending market next to a ranging market")


def unit_testing():
    """Monte Carlo fan of equity curves around a highlighted one."""
    b = []
    for k in range(24):
        rnd, e, pts = random.Random(100 + k), 100.0, []
        for i in range(60):
            e += 1.2 if rnd.random() < 0.42 else -0.8
            pts.append(f"{14 + i * 5.6:.1f},{100 - (e - 100) * 6:.1f}")
        b.append(f'<polyline points="{" ".join(pts)}" fill="none" stroke="{BLUE if k else GREEN}" stroke-width="{1 if k else 3}" opacity="{.28 if k else 1}"/>')
    b.append(_text(14, 16, "SAME TRADES, DIFFERENT ORDER", "#93a4c3", 8))
    return _svg(b, "Monte Carlo simulation: many possible equity curves from the same trades")


UNITS = [unit_foundations, unit_risk, unit_charts, unit_trading, unit_you, unit_live]


if __name__ == "__main__":
    open("frontend/public/brand/bg-candles.svg", "w", encoding="utf-8").write(background())
    open("frontend/public/brand/hero.svg", "w", encoding="utf-8").write(hero())
    for i, f in enumerate(UNITS, 1):
        open(f"frontend/public/brand/unit-{i}.svg", "w", encoding="utf-8").write(f())
    open("frontend/public/brand/page-drills.svg", "w", encoding="utf-8").write(page_drills())
    open("frontend/public/brand/page-calc.svg", "w", encoding="utf-8").write(page_calc())
    open("frontend/public/brand/page-chart.svg", "w", encoding="utf-8").write(page_chart())
    open("frontend/public/brand/page-learn.svg", "w", encoding="utf-8").write(page_learn())
    for name, f in [("unit-internals", unit_internals), ("unit-macro", unit_macro), ("unit-strategies", unit_strategies), ("unit-testing", unit_testing)]:
        open(f"frontend/public/brand/{name}.svg", "w", encoding="utf-8").write(f())
    print("ok")
