// Captures the rendered DOM of each NextWave page from the local dev server with headless Chrome (CDP over
// Node 22's built-in WebSocket). Signs in as the seeded local test user via the dev magic link (Mailpit).
import { spawn } from "node:child_process";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";

const OUT = new URL("./pages/", import.meta.url).pathname;
const BASE = "http://localhost:3000";
const MAILPIT = "http://localhost:54324";
const TEST_EMAIL = "divya.suresh@keyvalue.systems"; // seeded local test user (supabase/seed.sql)
const ROUTES = ["/", "/people", "/people/karthik.raman", "/people/ananya.krishnan", "/people/anupam"];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });
const profile = new URL("./chrome-profile/", import.meta.url).pathname;
rmSync(profile, { recursive: true, force: true });

const chrome = spawn("/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", [
  "--headless=new", "--disable-gpu", "--hide-scrollbars", "--remote-debugging-port=9333",
  `--user-data-dir=${profile}`, "--window-size=1440,900", "about:blank",
], { stdio: "ignore" });

let ws, id = 0;
const pending = new Map();
function send(method, params = {}) {
  const msgId = ++id;
  ws.send(JSON.stringify({ id: msgId, method, params }));
  return new Promise((res, rej) => pending.set(msgId, { res, rej }));
}
async function evaluate(expression) {
  const r = await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true });
  if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails).slice(0, 400));
  return r.result.value;
}
async function go(url, settle = 3500) {
  await send("Page.navigate", { url });
  await sleep(settle);
}

try {
  let targets;
  for (let i = 0; i < 40; i++) {
    try { targets = await (await fetch("http://127.0.0.1:9333/json/list")).json(); break; } catch { await sleep(250); }
  }
  const page = targets.find((t) => t.type === "page");
  ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((r) => ws.addEventListener("open", r));
  ws.addEventListener("message", (e) => {
    const m = JSON.parse(e.data);
    if (m.id && pending.has(m.id)) { const p = pending.get(m.id); pending.delete(m.id); m.error ? p.rej(new Error(m.error.message)) : p.res(m.result); }
  });
  await send("Page.enable");
  await send("Runtime.enable");
  await send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });

  const grab = async (name) => {
    // let lazy images load, then take the live DOM
    await evaluate(`(async () => { for (let y = 0; y < document.body.scrollHeight; y += 600) { scrollTo(0, y); await new Promise(r => setTimeout(r, 120)); } scrollTo(0, 0); await new Promise(r => setTimeout(r, 600)); })()`);
    const html = await evaluate("document.documentElement.outerHTML");
    writeFileSync(`${OUT}${name}.html`, html);
    console.log("captured", name, html.length);
  };

  // 1. signed out: the sign-in page
  await go(`${BASE}/signin`);
  await grab("signin");

  // 2. sign in with the dev magic link
  const before = (await (await fetch(`${MAILPIT}/api/v1/messages?limit=1`)).json()).messages?.[0]?.ID;
  await evaluate(`(() => {
    const input = document.querySelector('input[type=email]');
    const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
    set.call(input, ${JSON.stringify(TEST_EMAIL)});
    input.dispatchEvent(new Event('input', { bubbles: true }));
    [...document.querySelectorAll('button')].find(b => /send link/i.test(b.textContent)).click();
    return true;
  })()`);
  let link;
  for (let i = 0; i < 40 && !link; i++) {
    await sleep(500);
    const m = (await (await fetch(`${MAILPIT}/api/v1/messages?limit=1`)).json()).messages?.[0];
    if (m && m.ID !== before) {
      const body = (await (await fetch(`${MAILPIT}/api/v1/message/${m.ID}`)).json()).HTML;
      link = body.match(/href="([^"]+verify[^"]+)"/)[1].replace(/&amp;/g, "&");
    }
  }
  if (!link) throw new Error("no magic link arrived");
  await go(link, 5000);

  // 3. the signed-in pages
  for (const r of ROUTES) {
    await go(BASE + r, 5000);
    const at = await evaluate("location.pathname");
    if (at !== r) throw new Error(`expected ${r}, landed on ${at}`);
    await grab(r === "/" ? "home" : r.slice(1).replace(/\//g, "__"));
  }
} finally {
  ws?.close();
  chrome.kill();
  await sleep(500);
  rmSync(profile, { recursive: true, force: true });
}
