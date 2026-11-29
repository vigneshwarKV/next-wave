"""Builds preview.html: all round-3 concepts (plus rounds 1–2) on one page to compare and shortlist.

Based on the logo-designer skill's preview template (light/dark toggle, favicon size check) and the
logo-creator skill's interactive selection: star the ones you like, then copy the shortlist.
"""

import html
import json
import os

HERE = os.path.dirname(os.path.abspath(__file__))
concepts = json.load(open(os.path.join(HERE, "concepts.json")))
notes = json.load(open(os.path.join(HERE, "notes.json")))
files = {int(f[:3]): f for f in os.listdir(os.path.join(HERE, "svg")) if f.endswith(".svg") and f[:3].isdigit()}

EARLIER = [
    ("R1-A", "Swell", "../a-swell-color.svg"),
    ("R1-B", "Crest", "../b-crest-color.svg"),
    ("R1-C", "Wave N", "../c-wave-n-color.svg"),
    ("R1-D", "Wave w", "../d-wordmark-color.svg"),
    ("R2-E", "Tide Tile", "../r2/e-tile-color.svg"),
    ("R2-F", "Dot Swell", "../r2/f-dots-color.svg"),
    ("R2-G", "Talk Wave", "../r2/g-talk-color.svg"),
    ("R2-H", "Horizon", "../r2/h-horizon-color.svg"),
]


def card(key, num, name, idea, family, src, note=""):
    if not src:
        art = '<div class="missing">not drawn</div>'
        sizes = ""
    else:
        art = f'<img src="{src}" alt="">'
        sizes = "".join(f'<img src="{src}" width="{s}" height="{s}" alt="">' for s in (64, 32, 16))
    return f"""<article class="card" data-key="{key}" data-family="{html.escape(family)}">
  <button class="star" aria-pressed="false" title="Shortlist">☆</button>
  <div class="art">{art}</div>
  <div class="sizes">{sizes}</div>
  <div class="meta"><span class="num">{num}</span><strong>{html.escape(name)}</strong><p>{html.escape(idea)}</p>{f'<p class="note">{html.escape(note)}</p>' if note else ""}</div>
</article>"""


families = []
for c in concepts:
    if c["family"] not in families:
        families.append(c["family"])

cards = []
for c in concepts:
    f = files.get(c["id"])
    cards.append(card(str(c["id"]), f"{c['id']:03d}", c["name"], c["idea"], c["family"], f"svg/{f}" if f else None, notes.get(str(c["id"]), "")))
earlier = [card(k, k, n, "From an earlier round.", "Earlier rounds", src) for k, n, src in EARLIER]

chips = "".join(f'<button class="chip" data-f="{html.escape(f)}">{html.escape(f)}</button>' for f in ["All"] + families + ["Earlier rounds"])

page = f"""<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>NextWave logos</title>
<style>
:root {{ --bg:#f5f5f7; --card:#fff; --ink:#1d1d1f; --muted:#6e6e73; --line:rgba(0,0,0,.08); --accent:#a855f7; }}
body.dark {{ --bg:#111114; --card:#1c1c20; --ink:#f5f5f7; --muted:#a1a1a6; --line:rgba(255,255,255,.1); }}
* {{ box-sizing:border-box; }}
body {{ margin:0; font:15px/1.45 -apple-system, BlinkMacSystemFont, "SF Pro Text", Inter, sans-serif; background:var(--bg); color:var(--ink); }}
header {{ position:sticky; top:0; z-index:5; background:color-mix(in srgb, var(--bg) 86%, transparent); backdrop-filter:blur(16px); border-bottom:1px solid var(--line); padding:16px 24px; }}
.top {{ display:flex; gap:16px; align-items:center; justify-content:space-between; flex-wrap:wrap; }}
h1 {{ margin:0; font:600 24px/1.1 -apple-system, "SF Pro Display", Inter, sans-serif; letter-spacing:-.02em; }}
h1 span {{ background:linear-gradient(90deg,#3d7bf7,#a855f7 38%,#e0457b 72%,#e8481c); -webkit-background-clip:text; background-clip:text; color:transparent; }}
.tools {{ display:flex; gap:8px; flex-wrap:wrap; }}
.tools button, .chip {{ border:1px solid var(--line); background:var(--card); color:var(--ink); border-radius:999px; padding:7px 14px; font:inherit; font-size:13px; cursor:pointer; }}
.tools button[aria-pressed=true], .chip.on {{ background:var(--ink); color:var(--bg); border-color:var(--ink); }}
.chips {{ display:flex; gap:6px; flex-wrap:wrap; margin-top:12px; }}
main {{ padding:24px; }}
.grid {{ display:grid; grid-template-columns:repeat(auto-fill, minmax(220px, 1fr)); gap:16px; }}
.card {{ position:relative; background:var(--card); border:1px solid var(--line); border-radius:20px; overflow:hidden; display:flex; flex-direction:column; }}
.card.starred {{ box-shadow:0 0 0 2px var(--accent); }}
.art {{ aspect-ratio:1; display:grid; place-items:center; padding:28px; }}
.art img {{ width:100%; height:100%; object-fit:contain; }}
body.mono .art img, body.mono .sizes img {{ filter:grayscale(1) contrast(1.4) brightness(.6); }}
.sizes {{ display:flex; gap:14px; align-items:flex-end; padding:0 16px 10px; min-height:74px; }}
.meta {{ padding:12px 16px 16px; border-top:1px solid var(--line); }}
.meta .num {{ font:500 11px ui-monospace, "SF Mono", monospace; color:var(--muted); margin-right:8px; }}
.meta p {{ margin:6px 0 0; font-size:12.5px; color:var(--muted); }}
.star {{ position:absolute; top:10px; right:10px; z-index:2; width:34px; height:34px; border-radius:50%; border:1px solid var(--line); background:var(--card); color:var(--ink); font-size:17px; cursor:pointer; }}
.star[aria-pressed=true] {{ background:var(--accent); border-color:var(--accent); color:#fff; }}
.meta .note {{ color:#c2410c; }}
.missing {{ color:var(--muted); font-size:13px; }}
.hidden {{ display:none; }}
#shortlist {{ position:fixed; right:20px; bottom:20px; z-index:6; max-width:340px; background:var(--card); border:1px solid var(--line); border-radius:16px; padding:12px 14px; box-shadow:0 20px 50px rgba(0,0,0,.15); font-size:13px; }}
#shortlist code {{ display:block; margin:6px 0 8px; word-break:break-word; }}
</style></head>
<body class="light">
<header>
  <div class="top">
    <h1>NextWave · <span>{len(concepts)} logo concepts</span></h1>
    <div class="tools">
      <button id="mono" aria-pressed="false">Black &amp; white</button>
      <button id="dark" aria-pressed="false">Dark</button>
      <button id="onlyStarred" aria-pressed="false">Shortlist only</button>
    </div>
  </div>
  <div class="chips">{chips}</div>
</header>
<main><div class="grid">{''.join(cards)}{''.join(earlier)}</div></main>
<div id="shortlist"><strong>Shortlist</strong> <span id="count">0</span><code id="ids">Star the ones you like.</code><button id="copy">Copy</button></div>
<script>
const KEY = "nw-logo-shortlist";
let picked = new Set();
try {{ picked = new Set(JSON.parse(localStorage.getItem(KEY) || "[]")); }} catch {{}}
const cards = [...document.querySelectorAll(".card")];
let family = "All", onlyStarred = false;
function save() {{ try {{ localStorage.setItem(KEY, JSON.stringify([...picked])); }} catch {{}} }}
function render() {{
  cards.forEach(c => {{
    const on = picked.has(c.dataset.key);
    c.classList.toggle("starred", on);
    const b = c.querySelector(".star"); b.setAttribute("aria-pressed", on); b.textContent = on ? "★" : "☆";
    const show = (family === "All" || c.dataset.family === family) && (!onlyStarred || on);
    c.classList.toggle("hidden", !show);
  }});
  const ids = [...picked].sort((a, b) => (parseInt(a) || 999) - (parseInt(b) || 999));
  document.getElementById("count").textContent = ids.length;
  document.getElementById("ids").textContent = ids.length ? ids.join(", ") : "Star the ones you like.";
}}
cards.forEach(c => c.querySelector(".star").addEventListener("click", () => {{
  const k = c.dataset.key; picked.has(k) ? picked.delete(k) : picked.add(k); save(); render();
}}));
document.querySelectorAll(".chip").forEach(ch => ch.addEventListener("click", () => {{
  family = ch.dataset.f; document.querySelectorAll(".chip").forEach(x => x.classList.toggle("on", x === ch)); render();
}}));
document.querySelector('.chip[data-f="All"]').classList.add("on");
const tog = (id, fn) => document.getElementById(id).addEventListener("click", e => {{
  const on = e.currentTarget.getAttribute("aria-pressed") !== "true"; e.currentTarget.setAttribute("aria-pressed", on); fn(on);
}});
tog("mono", on => document.body.classList.toggle("mono", on));
tog("dark", on => {{ document.body.classList.toggle("dark", on); document.body.classList.toggle("light", !on); }});
tog("onlyStarred", on => {{ onlyStarred = on; render(); }});
document.getElementById("copy").addEventListener("click", () => navigator.clipboard?.writeText(document.getElementById("ids").textContent));
render();
</script>
</body></html>"""

open(os.path.join(HERE, "preview.html"), "w").write(page)
print(f"preview.html: {len(files)} of {len(concepts)} drawn")
