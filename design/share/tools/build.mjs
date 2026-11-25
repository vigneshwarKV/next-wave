// Builds one self-contained, shareable HTML file from the captured pages: every stylesheet, font and image
// inlined; the pages switched with a tiny hash router; account/join buttons answered with a preview note.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";

const BASE = "http://localhost:3000";
const DIR = new URL("./pages/", import.meta.url).pathname;
const PROJECT = new URL("../../../", import.meta.url).pathname.replace(/\/$/, "");
const OUT_DIR = `${PROJECT}/design/share`;
const PAGES = [
  { file: "home", route: "/" },
  { file: "people", route: "/people" },
  { file: "people__karthik.raman", route: "/people/karthik.raman" },
  { file: "people__ananya.krishnan", route: "/people/ananya.krishnan" },
  { file: "people__anupam", route: "/people/anupam" },
  { file: "signin", route: "/signin" },
];
const TEST_EMAIL = "divya.suresh@keyvalue.systems";

const cache = new Map();
async function dataUri(url) {
  if (cache.has(url)) return cache.get(url);
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  const type = (res.headers.get("content-type") || "application/octet-stream").split(";")[0];
  const uri = `data:${type};base64,${Buffer.from(await res.arrayBuffer()).toString("base64")}`;
  cache.set(url, uri);
  return uri;
}
const decode = (s) => s.replace(/&amp;/g, "&");

// ---- styles: every stylesheet the pages use, with fonts and images inlined
const cssHrefs = [];
const pages = PAGES.map((p) => ({ ...p, html: readFileSync(`${DIR}${p.file}.html`, "utf8") }));
for (const p of pages) {
  for (const m of p.html.matchAll(/<link[^>]*rel="stylesheet"[^>]*href="([^"]+)"/g)) if (!cssHrefs.includes(m[1])) cssHrefs.push(m[1]);
}
let css = "";
for (const href of cssHrefs) {
  const cssUrl = new URL(decode(href), BASE).href;
  let text = await (await fetch(cssUrl)).text();
  const urls = [...new Set([...text.matchAll(/url\((["']?)([^)"']+)\1\)/g)].map((m) => m[2]).filter((u) => !u.startsWith("data:") && !u.startsWith("#")))];
  for (const u of urls) {
    try {
      text = text.split(u).join(await dataUri(new URL(u, cssUrl).href));
    } catch (e) {
      console.warn("css asset skipped", u, e.message);
    }
  }
  css += `\n/* ${decodeURIComponent(href)} */\n${text}`;
}

// ---- pages
const htmlClass = pages[0].html.match(/<html[^>]*class="([^"]*)"/)[1];
const out = [];
for (const [n, p] of pages.entries()) {
  const title = (p.html.match(/<title>([^<]*)<\/title>/) || [, "NextWave"])[1];
  let body = p.html.match(/<body[^>]*>([\s\S]*)<\/body>/)[1];
  body = body
    .replace(/<script\b[\s\S]*?<\/script>/g, "")
    .replace(/<nextjs-portal\b[\s\S]*?<\/nextjs-portal>/g, "")
    .replace(/<next-route-announcer\b[\s\S]*?<\/next-route-announcer>/g, "")
    .replace(/<link\b[^>]*>/g, "")
    // the dev-only magic-link box on the sign-in page
    .replace(/<form style="display:flex;flex-direction:column;gap:10px;padding:16px;border-radius:var\(--r-md\);border:1px dashed #C4B5FD[\s\S]*?<\/form>/, "")
    // no personal emails in a shared file
    .replace(/\s(title|aria-label)="[^"]*@[^"]*"/g, "")
    .split(TEST_EMAIL).join("")
    .replace(/\s(srcset|sizes)="[^"]*"/g, "")
    .replace(/\sloading="lazy"/g, "");

  // images → data URIs (next/image URLs resolve to the original file)
  for (const m of [...body.matchAll(/<img\b[^>]*\ssrc="([^"]+)"/g)]) {
    const src = decode(m[1]);
    let url = src;
    const opt = src.match(/^\/_next\/image\?url=([^&]+)/);
    if (opt) url = new URL(decodeURIComponent(opt[1]), BASE).href;
    else if (src.startsWith("/")) url = new URL(src, BASE).href;
    if (src.startsWith("data:")) continue;
    try {
      body = body.split(`src="${m[1]}"`).join(`src="${await dataUri(url)}"`);
    } catch (e) {
      console.warn("image skipped", src, e.message);
    }
  }
  // inline style url(/...) (e.g. backgrounds)
  for (const m of [...body.matchAll(/url\((?:&quot;|["'])?(\/[^)"'&]+)(?:&quot;|["'])?\)/g)]) {
    try { body = body.split(m[1]).join(await dataUri(new URL(m[1], BASE).href)); } catch {}
  }
  // SVG ids are per page; prefix them so pages don't clash in one document
  const ids = new Set([...body.matchAll(/url\(#([^)]+)\)/g)].map((m) => m[1]));
  for (const id of ids) {
    const nid = `p${n}-${id}`;
    body = body.split(`id="${id}"`).join(`id="${nid}"`).split(`url(#${id})`).join(`url(#${nid})`).split(`href="#${id}"`).join(`href="#${nid}"`);
  }
  // internal links → hash routes
  body = body.replace(/href="(\/[^"]*)"/g, (_, h) => {
    const [path, frag] = h.split("#");
    const known = PAGES.some((x) => x.route === (path || "/"));
    const route = known ? path || "/" : "/";
    return `href="#${route}${frag ? `?to=${frag}` : ""}"`;
  });
  body = body.replace(/<a\b([^>]*href="https?:[^"]*")/g, '<a target="_blank" rel="noopener"$1');
  out.push(`<div class="nw-page" data-route="${p.route}" data-title="${title}"${n ? " hidden" : ""}>${body}</div>`);
}

const icon = readFileSync(`${PROJECT}/src/app/icon.svg`, "utf8");
const html = `<!doctype html>
<html lang="en" class="${htmlClass}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>NextWave</title>
<meta name="description" content="A shareable preview of NextWave, the KeyValue community site.">
<link rel="icon" type="image/svg+xml" href="data:image/svg+xml;base64,${Buffer.from(icon).toString("base64")}">
<style>${css}
.nw-page[hidden] { display: none !important; }
.nw-toast { position: fixed; left: 50%; bottom: 28px; z-index: 2000; transform: translate(-50%, 20px); opacity: 0; max-width: min(560px, calc(100vw - 32px)); padding: 14px 18px; border-radius: 16px; background: #1d1d1f; color: #f5f5f7; font: 500 14px/1.45 -apple-system, BlinkMacSystemFont, "SF Pro Text", Inter, sans-serif; box-shadow: 0 18px 40px rgba(0,0,0,.25); transition: opacity .3s, transform .3s; pointer-events: none; }
.nw-toast.on { opacity: 1; transform: translate(-50%, 0); }
</style>
</head>
<body>
${out.join("\n")}
<div class="nw-toast" role="status" aria-live="polite"></div>
<script>
/* A shareable preview of NextWave: pages switch by hash; anything that needs an account explains itself. */
(function () {
  var pages = [].slice.call(document.querySelectorAll(".nw-page"));
  var toast = document.querySelector(".nw-toast"), timer;
  function say(text) {
    toast.textContent = text; toast.classList.add("on");
    clearTimeout(timer); timer = setTimeout(function () { toast.classList.remove("on"); }, 3600);
  }
  function show() {
    var h = (location.hash || "#/").slice(1), parts = h.split("?"), path = parts[0] || "/";
    var page = pages.filter(function (p) { return p.dataset.route === path; })[0] || pages[0];
    pages.forEach(function (p) { p.hidden = p !== page; });
    document.title = page.dataset.title;
    var to = new URLSearchParams(parts[1] || "").get("to");
    var el = to && page.querySelector("#" + CSS.escape(to));
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" }); else window.scrollTo(0, 0);
  }
  window.addEventListener("hashchange", show);
  show();
  document.addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (!b) return;
    e.preventDefault();
    if (/continue with google/i.test(b.textContent)) { location.hash = "#/"; return; }
    if (b.getAttribute("aria-label") === "Account") { location.hash = "#/signin"; return; }
    say("This is a preview of NextWave. Joining, contributing and accounts work on the live site.");
  }, true);
  document.addEventListener("submit", function (e) { e.preventDefault(); }, true);
})();
</script>
</body>
</html>`;

mkdirSync(OUT_DIR, { recursive: true });
writeFileSync(`${OUT_DIR}/nextwave.html`, html);
console.log("wrote", `${OUT_DIR}/nextwave.html`, Math.round(html.length / 1024), "KB;", cssHrefs.length, "stylesheets;", cache.size, "assets");
