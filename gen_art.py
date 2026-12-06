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


if __name__ == "__main__":
    open("frontend/public/brand/bg-candles.svg", "w", encoding="utf-8").write(background())
    open("frontend/public/brand/hero.svg", "w", encoding="utf-8").write(hero())
    print("ok")
