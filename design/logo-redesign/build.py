"""Refined versions of the current NextWave mark (dark tile + spectrum bars), and a before/after sheet."""
import math, os
HERE = os.path.dirname(os.path.abspath(__file__))
SPEC = '<stop offset="0" stop-color="#3d7bf7"/><stop offset=".38" stop-color="#a855f7"/><stop offset=".72" stop-color="#e0457b"/><stop offset="1" stop-color="#e8481c"/>'

def grad(gid, x1=40, y1=216, x2=216, y2=40):
    return f'<linearGradient id="{gid}" x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" gradientUnits="userSpaceOnUse">{SPEC}</linearGradient>'

def tile(fill):
    return f'<rect width="256" height="256" rx="64" fill="{fill}"/>'

def svg(title, defs, body):
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256"><title>{title}</title><defs>{defs}</defs>{body}</svg>'

# today's mark, redrawn on the same 256 tile for a fair comparison
BARS = [(27, 10), (19, 26), (10, 44), (17, 30), (24, 16), (14, 36), (21, 22)]
s = 175 / 64
cur = ''.join(f'<rect x="{40.5 + (4 + i * 8) * s:.1f}" y="{40.5 + y * s:.1f}" width="{5 * s:.1f}" height="{h * s:.1f}" rx="{2.5 * s:.1f}"/>' for i, (y, h) in enumerate(BARS))
current = svg("Current", '<linearGradient id="gc" x1="40" y1="0" x2="216" y2="0" gradientUnits="userSpaceOnUse"><stop stop-color="#0A84FF"/><stop offset=".38" stop-color="#BF5AF2"/><stop offset=".7" stop-color="#FF375F"/><stop offset="1" stop-color="#FF9F0A"/></linearGradient>',
              tile("#111118") + f'<g fill="url(#gc)">{cur}</g>')

# A · Refined: five bars, thicker, on an 8-unit grid; one clean swell instead of a random rhythm
def swell(fill):
    hA = [56, 104, 144, 104, 72]
    w, gap = 20, 14
    x0 = (256 - (5 * w + 4 * gap)) / 2
    return f'<g fill="{fill}">' + ''.join(f'<rect x="{x0 + i * (w + gap):.0f}" y="{128 - h / 2:.0f}" width="{w}" height="{h}" rx="{w / 2:.0f}"/>' for i, h in enumerate(hA)) + '</g>'
A = svg("A Refined", grad("ga", 50, 0, 206, 0), tile("#1d1d1f") + swell("url(#ga)"))

# B · Wave of bars: seven equal bars riding one sine period, so the bars draw a wave
def wave_bars(fill):
    n, w, gap, L, amp = 6, 16, 11, 80, 26
    x0 = (256 - (n * w + (n - 1) * gap)) / 2
    out = []
    for i in range(n):
        dy = -amp * math.sin(2 * math.pi * (i + 0.5) / n)
        out.append(f'<rect x="{x0 + i * (w + gap):.0f}" y="{128 + dy - L / 2:.1f}" width="{w}" height="{L}" rx="{w / 2:.0f}"/>')
    return f'<g fill="{fill}">{"".join(out)}</g>'
B = svg("B Wave of bars", grad("gb", 52, 0, 204, 0), tile("#1d1d1f") + wave_bars("url(#gb)"))

# C · Spectrum tile: the same wave of bars, white on a spectrum tile (app-icon feel)
C = svg("C Spectrum tile", grad("gt", 0, 256, 256, 0), tile("url(#gt)") + swell("#ffffff"))

def thin_swell(fill):
    hs = [40, 72, 112, 144, 112, 80, 52]
    w, gap = 10, 12
    x0 = (256 - (7 * w + 6 * gap)) / 2
    return f'<g fill="{fill}">' + ''.join(f'<rect x="{x0 + i * (w + gap):.0f}" y="{128 - h / 2:.0f}" width="{w}" height="{h}" rx="{w / 2:.0f}"/>' for i, h in enumerate(hs)) + '</g>'
AT = svg("A Thin", grad("gat", 57, 0, 199, 0), tile("#1d1d1f") + thin_swell("url(#gat)"))
CT = svg("C Thin", grad("gct", 0, 256, 256, 0), tile("url(#gct)") + thin_swell("#ffffff"))
marks = {"current": current, "a-refined": A, "b-wave-of-bars": B, "c-spectrum-tile": C, "a-thin": AT, "c-thin": CT}
for k, v in marks.items():
    open(os.path.join(HERE, f"{k}.svg"), "w").write(v)

ROWS = [
    ("Today", "current", "cur"),
    ("A · Thin", "a-thin", "caps-thin"),
    ("C · Thin", "c-thin", "mixed-thin"),
    ("A · Refined (before)", "a-refined", "caps"),
]

def wordmark(kind, dark=False):
    ink = "#f5f5f7" if dark else "#1d1d1f"
    if kind == "cur":
        return f'<span style="font:600 18px/1 Unbounded;letter-spacing:.06em;color:{ink}">NEXT<b style="font-weight:600;background:linear-gradient(90deg,#0A84FF,#BF5AF2 38%,#FF375F 70%,#FF9F0A);-webkit-background-clip:text;color:transparent">WAVE</b></span>'
    if kind == "caps-thin":
        return f'<span style="font:400 17px/1 -apple-system,\'SF Pro Display\',sans-serif;letter-spacing:.14em;color:{ink}">NEXT<span style="opacity:.5">WAVE</span></span>'
    if kind == "mixed-thin":
        return f'<span style="font:400 22px/1 -apple-system,\'SF Pro Display\',sans-serif;letter-spacing:-.01em;color:{ink}">Next<span style="font-weight:600">Wave</span></span>'
    if kind == "caps":
        return f'<span style="font:600 17px/1 -apple-system,\'SF Pro Display\',sans-serif;letter-spacing:.08em;color:{ink}">NEXT<span style="opacity:.55">WAVE</span></span>'
    return f'<span style="font:600 21px/1 -apple-system,\'SF Pro Display\',sans-serif;letter-spacing:-.02em;color:{ink}">NextWave</span>'

def img(name, px):
    return f'<img src="{name}.svg" width="{px}" height="{px}" style="border-radius:{px * 0.25:.0f}px;{"box-shadow:0 8px 20px rgba(17,17,24,.22);" if px >= 30 else ""}">'

rows = ""
for label, name, kind in ROWS:
    rows += f'''<div class="row">
  <div class="lab">{label}</div>
  <div class="cell light"><div class="lock">{img(name, 38)}{wordmark(kind)}</div></div>
  <div class="cell dark"><div class="lock">{img(name, 38)}{wordmark(kind, True)}</div></div>
  <div class="cell light big">{img(name, 132)}</div>
  <div class="cell light sm">{img(name, 32)}{img(name, 16)}</div>
</div>'''

page = f'''<!doctype html><html><head><meta charset="utf-8">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Unbounded:wght@600&display=block">
<style>
body{{margin:0;padding:36px 40px;background:#f5f5f7;font:14px -apple-system,"SF Pro Text",sans-serif;color:#1d1d1f;width:1240px}}
h1{{font:600 28px -apple-system,"SF Pro Display",sans-serif;letter-spacing:-.02em;margin:0 0 4px}} p.sub{{margin:0 0 22px;color:#6e6e73}}
.head,.row{{display:grid;grid-template-columns:170px 300px 300px 200px 170px;gap:12px;align-items:stretch;margin-bottom:12px}}
.head div{{color:#86868b;font-size:12px;letter-spacing:.04em;text-transform:uppercase}}
.lab{{display:flex;align-items:center;font-weight:600}}
.cell{{border-radius:18px;display:flex;align-items:center;justify-content:center;gap:16px;height:170px}}
.light{{background:#fff}} .dark{{background:#1d1d1f}}
.lock{{display:flex;align-items:center;gap:12px}}
.sm{{align-items:center}}
</style></head><body>
<h1>NextWave mark: thin</h1><p class="sub">The same logo (dark tile, rounded bars, spectrum, NEXT + WAVE), made calmer and more precise. Each row at real header size, on dark, large, and as a 32 / 16 px favicon.</p>
<div class="head"><div></div><div>Header, light</div><div>Header, dark</div><div>Large</div><div>Favicon 32 / 16</div></div>
{rows}</body></html>'''
open(os.path.join(HERE, "compare.html"), "w").write(page)
print("ok")
