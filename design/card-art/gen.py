"""Luminous Notation: card art for NextWave's "What you gain" cards.

Writes one HTML page per piece (inline SVG + the canvas fonts), then screenshots each at 2x with headless
Chrome into ../../public/cards/. Deterministic: every piece uses a fixed seed.
"""

import math
import os
import random
import subprocess

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "..", "..", "public", "cards")
CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"

VERSION = 2
GROUND = "#F7F7F9"
# regular cards are cropped to their centre on narrow screens: keep labels and key forms inside this band
SAFE_L, SAFE_R = 132, 388
INK = "#1d1d1f"
STOPS = [(0.0, (61, 123, 247)), (0.36, (168, 85, 247)), (0.70, (224, 69, 123)), (1.0, (232, 72, 28))]


def spectrum(t):
    t = max(0.0, min(1.0, t))
    for (a, ca), (b, cb) in zip(STOPS, STOPS[1:]):
        if t <= b:
            u = (t - a) / (b - a)
            c = [round(x + (y - x) * u) for x, y in zip(ca, cb)]
            return "#%02x%02x%02x" % tuple(c)
    return "#%02x%02x%02x" % STOPS[-1][1]


def smooth(t):
    t = max(0.0, min(1.0, t))
    return t * t * (3 - 2 * t)


def f(n):
    return f"{n:.2f}".rstrip("0").rstrip(".")


def label(x, y, text, anchor="start", size=8.5, op=0.5, family="mono", spacing=0.6):
    fam = "GeistMono" if family == "mono" else "Jura"
    return (
        f'<text x="{f(x)}" y="{f(y)}" text-anchor="{anchor}" font-family="{fam}" font-size="{size}" '
        f'letter-spacing="{spacing}" fill="{INK}" fill-opacity="{op}">{text}</text>'
    )


def page(w, h, body):
    return f"""<!doctype html><html><head><meta charset="utf-8"><style>
@font-face {{ font-family: GeistMono; src: url("GeistMono-Regular.ttf"); }}
@font-face {{ font-family: Jura; src: url("Jura-Light.ttf"); font-weight: 300; }}
html, body {{ margin: 0; padding: 0; background: {GROUND}; }}
svg {{ display: block; }}
</style></head><body>
<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}">
<rect width="{w}" height="{h}" fill="{GROUND}"/>
{body}
</svg></body></html>"""


# Plates carry no text: the forms are drawn large and speak for themselves.

# ---------------------------------------------------------------- 01 · ideas, seen (wide)
def ideas():
    W, H = 740, 230
    out = []
    pitch = 13

    def crest(x):
        u = x / W
        return 192 - 128 * smooth(u) + 12 * math.sin(u * math.pi * 3.2)

    for gx in range(1, int(W / pitch)):
        for gy in range(1, int(H / pitch)):
            x, y = gx * pitch + 2, gy * pitch + 2
            d = abs(y - crest(x))
            band = 40
            if d < band:
                k = (1 - d / band) ** 2
                out.append(f'<circle cx="{x}" cy="{y}" r="{f(1.2 + 3.6 * k)}" fill="{spectrum(x / W)}" fill-opacity="{f(0.2 + 0.8 * k)}"/>')
            else:
                out.append(f'<circle cx="{x}" cy="{y}" r="1.1" fill="{INK}" fill-opacity=".12"/>')
    # a few ideas leave the field and are seen
    for x, lift in [(470, 10), (548, 4), (620, 14), (690, 6)]:
        cy = max(26, crest(x) - 44 - lift * 2)
        col = spectrum(x / W)
        out.append(f'<line x1="{x}" y1="{f(crest(x) - 16)}" x2="{x}" y2="{f(cy + 13)}" stroke="{col}" stroke-width="1.1" stroke-dasharray="2 4" stroke-linecap="round" stroke-opacity=".7"/>')
        out.append(f'<circle cx="{x}" cy="{f(cy)}" r="12" fill="none" stroke="{col}" stroke-width="1.1" stroke-opacity=".5"/>')
        out.append(f'<circle cx="{x}" cy="{f(cy)}" r="5.2" fill="{col}"/>')
    return W, H, "\n".join(out)


# ---------------------------------------------------------------- 02 · a frontier (AI)
def frontier():
    W, H = 520, 230
    out = []
    cx, cy = W / 2, H + 24
    R0 = 168
    for r in range(40, 340, 15):
        n = int(math.pi * r / 9)
        for i in range(n + 1):
            a = math.pi + math.pi * i / n
            x, y = cx + r * math.cos(a), cy + r * math.sin(a)
            if not (4 < x < W - 4 and 4 < y < H - 2):
                continue
            k = max(0.0, 1 - abs(r - R0) / 40) ** 2
            ln = 3.5 + 8 * k
            dx, dy = math.cos(a), math.sin(a)
            x1, y1, x2, y2 = x - dx * ln / 2, y - dy * ln / 2, x + dx * ln / 2, y + dy * ln / 2
            if k > 0.02:
                col = spectrum((x - 110) / (W - 220))
                out.append(f'<line x1="{f(x1)}" y1="{f(y1)}" x2="{f(x2)}" y2="{f(y2)}" stroke="{col}" stroke-opacity="{f(0.25 + 0.75 * k)}" stroke-width="{f(1.1 + 1.1 * k)}" stroke-linecap="round"/>')
            else:
                out.append(f'<line x1="{f(x1)}" y1="{f(y1)}" x2="{f(x2)}" y2="{f(y2)}" stroke="{INK}" stroke-opacity=".14" stroke-width="1" stroke-linecap="round"/>')
    for a_deg in (222, 246, 270, 294, 318):
        a = math.radians(a_deg)
        x, y = cx + R0 * math.cos(a), cy + R0 * math.sin(a)
        col = spectrum((x - 110) / (W - 220))
        out.append(f'<circle cx="{f(x)}" cy="{f(y)}" r="13" fill="{GROUND}" stroke="{col}" stroke-width="1.3"/>')
        out.append(f'<circle cx="{f(x)}" cy="{f(y)}" r="5" fill="{col}"/>')
    return W, H, "\n".join(out)


# ---------------------------------------------------------------- 03 · beyond your project (Chai)
def colonies():
    W, H = 520, 230
    rnd = random.Random(303)
    out = []
    for gx in range(0, W, 16):
        for gy in range(0, H, 16):
            out.append(f'<circle cx="{gx + 8}" cy="{gy + 8}" r=".8" fill="{INK}" fill-opacity=".08"/>')
    centres = [(172, 156, 8), (236, 74, 7), (304, 162, 9), (364, 86, 7)]
    members = []
    golden = math.pi * (3 - math.sqrt(5))
    for ci, (x0, y0, n) in enumerate(centres):
        pts = []
        for i in range(n):
            r = 10.5 * math.sqrt(i + 0.5)
            a = i * golden + ci
            pts.append((x0 + r * math.cos(a), y0 + r * math.sin(a)))
        out.append(f'<circle cx="{x0}" cy="{y0}" r="{f(10.5 * math.sqrt(n) + 12)}" fill="none" stroke="{INK}" stroke-opacity=".13" stroke-width="1" stroke-dasharray="1.5 4" stroke-linecap="round"/>')
        members.append(pts)
    pairs = [(0, 1), (0, 2), (1, 2), (1, 3), (2, 3), (0, 3), (0, 1), (2, 3), (1, 2)]
    for a, b in pairs:
        p = members[a][rnd.randrange(len(members[a]))]
        q = members[b][rnd.randrange(len(members[b]))]
        mx, my = (p[0] + q[0]) / 2, (p[1] + q[1]) / 2 - 34 + rnd.uniform(-14, 14)
        col = spectrum(((p[0] + q[0]) / 2 - 150) / 230)
        out.append(f'<path d="M{f(p[0])} {f(p[1])}Q{f(mx)} {f(my)} {f(q[0])} {f(q[1])}" fill="none" stroke="{col}" stroke-width="1.5" stroke-opacity=".8" stroke-linecap="round"/>')
    for pts in members:
        for x, y in pts:
            out.append(f'<circle cx="{f(x)}" cy="{f(y)}" r="4" fill="{GROUND}" stroke="{INK}" stroke-opacity=".75" stroke-width="1.3"/>')
    return W, H, "\n".join(out)


# ---------------------------------------------------------------- 04 · hours, not weeks (Sessions)
def practice():
    W, H = 520, 230
    rnd = random.Random(404)
    out = []
    x0, x1, base = 140, 380, 206
    cols = 16
    for c in range(cols):
        t = c / (cols - 1)
        x = x0 + (x1 - x0) * t
        top = base - 20 - 158 * (1 - math.exp(-3.4 * t))
        jit = 10 * (1 - t) ** 2
        n = int((base - top) / 11)
        lit = t > 0.4
        for i in range(n):
            y = base - 8 - i * 11 + rnd.uniform(-jit, jit) * 0.5
            ang = rnd.uniform(-1, 1) * 42 * (1 - t) ** 2
            L = 11
            dx, dy = L / 2 * math.cos(math.radians(ang)), L / 2 * math.sin(math.radians(ang))
            xx = x + rnd.uniform(-jit, jit) * 0.35
            if lit:
                col, op, sw = spectrum((t - 0.4) / 0.6), 0.35 + 0.65 * (i / max(1, n - 1)) ** 0.5, 2.2
            else:
                col, op, sw = INK, 0.24 + 0.16 * t, 1.6
            out.append(f'<line x1="{f(xx - dx)}" y1="{f(y - dy)}" x2="{f(xx + dx)}" y2="{f(y + dy)}" stroke="{col}" stroke-opacity="{f(op)}" stroke-width="{sw}" stroke-linecap="round"/>')
    pts = [f"{f(x0 + (x1 - x0) * s / 100)} {f(base - 20 - 158 * (1 - math.exp(-3.4 * s / 100)) - 10)}" for s in range(101)]
    out.append(f'<path d="M{" L".join(pts)}" fill="none" stroke="{INK}" stroke-opacity=".3" stroke-width="1" stroke-dasharray="2 5" stroke-linecap="round"/>')
    return W, H, "\n".join(out)


# ---------------------------------------------------------------- 05 · how systems are built (Table Talks)
def table():
    W, H = 520, 230
    out = []
    cx, cy = 260, 115
    for r in range(34, 104, 10):
        out.append(f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="none" stroke="{INK}" stroke-opacity=".06" stroke-width="1"/>')
    out.append(f'<circle cx="{cx}" cy="{cy}" r="106" fill="none" stroke="{INK}" stroke-opacity=".16" stroke-width="1.1"/>')
    seats = 8
    for i in range(seats):
        a = -math.pi / 2 + 2 * math.pi * (i + 0.5) / seats
        sx, sy = cx + 88 * math.cos(a), cy + 88 * math.sin(a)
        col = spectrum(i / (seats - 1))
        ex, ey = cx + 44 * math.cos(a), cy + 44 * math.sin(a)
        out.append(f'<line x1="{f(sx)}" y1="{f(sy)}" x2="{f(ex)}" y2="{f(ey)}" stroke="{col}" stroke-opacity=".65" stroke-width="1.3" stroke-dasharray="2 4" stroke-linecap="round"/>')
        out.append(f'<circle cx="{f(sx)}" cy="{f(sy)}" r="9.5" fill="{GROUND}" stroke="{col}" stroke-width="1.4"/>')
        out.append(f'<circle cx="{f(sx)}" cy="{f(sy)}" r="3.6" fill="{col}"/>')
    layers = [(-22, 56), (0, 76), (22, 42)]
    for j, (dy, w) in enumerate(layers):
        col = spectrum(0.12 + 0.38 * j)
        out.append(f'<rect x="{f(cx - w / 2)}" y="{f(cy + dy - 7)}" width="{w}" height="14" rx="4" fill="{GROUND}" stroke="{col}" stroke-width="1.4"/>')
        k = int((w - 12) / 12) + 1
        for m in range(k):
            out.append(f'<circle cx="{f(cx - (k - 1) * 6 + m * 12)}" cy="{f(cy + dy)}" r="1.9" fill="{col}"/>')
    for y1, y2 in ((cy - 15, cy - 7), (cy + 7, cy + 15)):
        out.append(f'<line x1="{cx}" y1="{y1}" x2="{cx}" y2="{y2}" stroke="{INK}" stroke-opacity=".45" stroke-width="1.1"/>')
    return W, H, "\n".join(out)


# ---------------------------------------------------------------- 06 · something that's yours (Build)
def assembly():
    W, H = 640, 420
    rnd = random.Random(606)
    out = []

    def shape(kind, x, y, s, stroke, fill, op=1, sw=1.2):
        st = f'stroke="{stroke}" stroke-width="{sw}" stroke-opacity="{f(op)}" stroke-linejoin="round" fill="{fill}"'
        if kind == 0:
            return f'<circle cx="{f(x)}" cy="{f(y)}" r="{f(s / 2)}" {st}/>'
        if kind == 1:
            return f'<rect x="{f(x - s / 2)}" y="{f(y - s / 2)}" width="{f(s)}" height="{f(s)}" rx="2.5" {st}/>'
        if kind == 2:
            return f'<path d="M{f(x)} {f(y - s / 2)}L{f(x + s / 2)} {f(y + s / 2)}H{f(x - s / 2)}Z" {st}/>'
        if kind == 3:
            return f'<rect x="{f(x - s / 2)}" y="{f(y - s / 5)}" width="{f(s)}" height="{f(s * 0.4)}" rx="{f(s * 0.2)}" {st}/>'
        return f'<path d="M{f(x)} {f(y - s / 2)}L{f(x + s / 2)} {f(y)}L{f(x)} {f(y + s / 2)}L{f(x - s / 2)} {f(y)}Z" {st}/>'

    for gx in range(0, W, 18):
        for gy in range(0, H, 18):
            out.append(f'<circle cx="{gx + 9}" cy="{gy + 9}" r=".8" fill="{INK}" fill-opacity=".07"/>')
    loose = []
    for i in range(80):
        x = 50 + rnd.random() * 230
        y = 50 + rnd.random() * 320
        if any((x - a) ** 2 + (y - b) ** 2 < 36 ** 2 for a, b, _ in loose):
            continue
        loose.append((x, y, len(loose) % 5))
    cell, cols, rows = 36, 6, 7
    gx0, gy0 = 374, (H - rows * cell) / 2
    by_y = sorted(loose, key=lambda p: p[1])
    for i, (x, y, kind) in enumerate(by_y):
        row = min(rows - 1, i * rows // len(by_y))
        tx, ty = gx0 - 14, gy0 + row * cell + cell / 2
        mx = x + (tx - x) * 0.55
        out.append(f'<path d="M{f(x + 12)} {f(y)}C{f(mx)} {f(y)} {f(mx)} {f(ty)} {f(tx)} {f(ty)}" fill="none" stroke="{INK}" stroke-opacity=".12" stroke-width="1"/>')
    for x, y, kind in loose:
        out.append(shape(kind, x, y, 17, INK, GROUND, op=0.6, sw=1.3))
    for i in range(rows * cols):
        r, c = divmod(i, cols)
        col = spectrum(c / (cols - 1))
        kind = (i * 3 + r) % 5
        out.append(shape(kind, gx0 + c * cell + cell / 2, gy0 + r * cell + cell / 2, 17, col, col, sw=1))
    out.append(f'<rect x="{f(gx0 - 12)}" y="{f(gy0 - 12)}" width="{cols * cell + 24}" height="{rows * cell + 24}" rx="16" fill="none" stroke="{INK}" stroke-opacity=".3" stroke-width="1.1"/>')
    return W, H, "\n".join(out)


# ---------------------------------------------------------------- Why NextWave: Learn / Share / Build
# Smaller plates for the three "Why NextWave" cards; each keeps to its own stretch of the spectrum.
def band(t, lo, hi):
    return spectrum(lo + (hi - lo) * max(0.0, min(1.0, t)))


def learn():
    """Knowledge spreading: rings of dots radiate from one bright point, lighting up as they go."""
    W, H = 360, 150
    out = []
    cx, cy = 118, 75
    for gx in range(0, W, 12):
        for gy in range(0, H, 12):
            out.append(f'<circle cx="{gx + 6}" cy="{gy + 6}" r=".7" fill="{INK}" fill-opacity=".07"/>')
    for k, r in enumerate(range(18, 230, 15)):
        n = max(8, int(2 * math.pi * r / 11))
        fade = max(0.0, 1 - r / 230)
        for i in range(n):
            a = 2 * math.pi * i / n + k * 0.17
            x, y = cx + r * math.cos(a), cy + r * math.sin(a)
            if not (6 < x < W - 6 and 6 < y < H - 6):
                continue
            lit = (math.cos(a) * 0.5 + 0.5) * fade  # brighter towards the right: where it travels
            rad = 1 + 2.6 * lit
            out.append(f'<circle cx="{f(x)}" cy="{f(y)}" r="{f(rad)}" fill="{band(r / 230, 0.0, 0.4)}" fill-opacity="{f(0.15 + 0.85 * lit)}"/>')
    out.append(f'<circle cx="{cx}" cy="{cy}" r="11" fill="{GROUND}" stroke="{spectrum(0.05)}" stroke-width="1.3"/>')
    out.append(f'<circle cx="{cx}" cy="{cy}" r="5" fill="{spectrum(0.05)}"/>')
    return W, H, "\n".join(out)


def share():
    """One finding reaching many: a node fans out along curves to a column of others, dots travelling on each."""
    W, H = 360, 150
    rnd = random.Random(707)
    out = []
    for gx in range(0, W, 12):
        for gy in range(0, H, 12):
            out.append(f'<circle cx="{gx + 6}" cy="{gy + 6}" r=".7" fill="{INK}" fill-opacity=".07"/>')
    sx, sy = 96, 75
    targets = [(262 + (i % 2) * 22, 22 + i * 15.2) for i in range(8)]
    for i, (tx, ty) in enumerate(targets):
        col = band(i / 7, 0.3, 0.68)
        mx = (sx + tx) / 2
        out.append(f'<path d="M{sx} {sy}C{f(mx)} {sy} {f(mx)} {f(ty)} {f(tx)} {f(ty)}" fill="none" stroke="{col}" stroke-width="1.2" stroke-opacity=".55"/>')
        for u in (0.3 + rnd.random() * 0.15, 0.62 + rnd.random() * 0.12):
            # a point on the cubic, so the dots sit exactly on the curve
            x = (1 - u) ** 3 * sx + 3 * (1 - u) ** 2 * u * mx + 3 * (1 - u) * u * u * mx + u ** 3 * tx
            y = (1 - u) ** 3 * sy + 3 * (1 - u) ** 2 * u * sy + 3 * (1 - u) * u * u * ty + u ** 3 * ty
            out.append(f'<circle cx="{f(x)}" cy="{f(y)}" r="2.4" fill="{col}"/>')
        out.append(f'<circle cx="{f(tx)}" cy="{f(ty)}" r="5" fill="{GROUND}" stroke="{col}" stroke-width="1.3"/>')
    out.append(f'<circle cx="{sx}" cy="{sy}" r="13" fill="{GROUND}" stroke="{spectrum(0.36)}" stroke-width="1.4"/>')
    out.append(f'<circle cx="{sx}" cy="{sy}" r="5.5" fill="{spectrum(0.36)}"/>')
    return W, H, "\n".join(out)


def build():
    """Pieces becoming one thing: a loose scatter of blocks on the left settles into a solid stack on the right."""
    W, H = 360, 150
    out = []
    for gx in range(0, W, 12):
        for gy in range(0, H, 12):
            out.append(f'<circle cx="{gx + 6}" cy="{gy + 6}" r=".7" fill="{INK}" fill-opacity=".07"/>')
    cell, cols, rows = 14, 16, 7
    x0, y0 = 68, 28
    for c in range(cols):
        t = c / (cols - 1)
        height = int(1 + (rows - 1) * smooth(t))  # the stack rises left to right
        for r in range(rows):
            x, y = x0 + c * cell, y0 + (rows - 1 - r) * cell
            if r < height:
                col = band(t, 0.6, 1.0)
                op = 0.35 + 0.65 * t
                out.append(f'<rect x="{x + 2}" y="{y + 2}" width="{cell - 4}" height="{cell - 4}" rx="2" fill="{col}" fill-opacity="{f(op)}"/>')
            elif r == height and t < 0.85:
                out.append(f'<rect x="{x + 2.5}" y="{y + 2.5}" width="{cell - 5}" height="{cell - 5}" rx="2" fill="none" stroke="{INK}" stroke-opacity=".28" stroke-width="1"/>')
    out.append(f'<line x1="{x0}" y1="{y0 + rows * cell + 6}" x2="{x0 + cols * cell}" y2="{y0 + rows * cell + 6}" stroke="{INK}" stroke-opacity=".18" stroke-width="1"/>')
    return W, H, "\n".join(out)


PIECES = {"learn": learn, "share": share, "build": build, "ideas": ideas, "frontier": frontier, "colonies": colonies, "practice": practice, "table": table, "assembly": assembly}

if __name__ == "__main__":
    import sys

    os.makedirs(OUT, exist_ok=True)
    names = sys.argv[1:] or list(PIECES)
    for name in names:
        w, h, body = PIECES[name]()
        html = os.path.join(HERE, f"{name}.html")
        with open(html, "w") as fh:
            fh.write(page(w, h, body))
        png = os.path.join(OUT, f"{name}-{VERSION}.png")  # versioned names, so the image cache never serves an old plate
        subprocess.run(
            [CHROME, "--headless=new", "--disable-gpu", "--hide-scrollbars", "--force-device-scale-factor=2",
             f"--window-size={w},{h}", f"--screenshot={png}", "file://" + html],
            check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, timeout=60,
        )
        print("wrote", os.path.relpath(png, HERE), os.path.getsize(png) // 1024, "KB")
