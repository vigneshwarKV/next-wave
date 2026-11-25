"use client";

import type { Me } from "./membership-store";

/** Fired when the flying photo lands; the Home community view renders the new member then. */
export const JOINED_EVENT = "nextwave:joined";
export type JoinedDetail = { me: Me };

const BRAND = ["#0A84FF", "#BF5AF2", "#FF375F", "#FF9F0A"];
const PAPER = "#F5F5F7";
const EASE_OUT = "cubic-bezier(.2,.8,.2,1)";

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** The visible landing slot on Home (the constellation on desktop, the photo row on a phone). */
function findTarget(): HTMLElement | null {
  const slots = Array.from(document.querySelectorAll<HTMLElement>("[data-join-target]"));
  return slots.find((el) => el.getClientRects().length > 0) ?? null;
}

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("");
}

function avatarNode(me: Me, size: number) {
  const el = document.createElement("div");
  Object.assign(el.style, {
    position: "fixed",
    left: "0",
    top: "0",
    width: `${size}px`,
    height: `${size}px`,
    borderRadius: "50%",
    border: `4px solid ${PAPER}`,
    boxShadow: "0 0 0 3px #BF5AF2, 0 24px 60px rgba(17,17,24,.28)",
    overflow: "hidden",
    display: "grid",
    placeItems: "center",
    background: "linear-gradient(135deg, #0A84FF, #BF5AF2 38%, #FF375F 70%, #FF9F0A)",
    color: "#fff",
    font: `700 ${Math.round(size * 0.36)}px var(--f-tight)`,
    willChange: "transform",
  } satisfies Partial<CSSStyleDeclaration>);
  if (me.avatarUrl) {
    const img = document.createElement("img");
    img.src = me.avatarUrl;
    img.alt = "";
    img.referrerPolicy = "no-referrer";
    Object.assign(img.style, { width: "100%", height: "100%", objectFit: "cover" });
    el.append(img);
  } else {
    el.textContent = initials(me.name);
  }
  return el;
}

/** Brand-gradient rings that spread out from a point. */
function rings(layer: HTMLElement, x: number, y: number, base: number, count = 3, delay = 0) {
  for (let i = 0; i < count; i++) {
    const r = document.createElement("div");
    Object.assign(r.style, {
      position: "fixed",
      left: `${x - base / 2}px`,
      top: `${y - base / 2}px`,
      width: `${base}px`,
      height: `${base}px`,
      borderRadius: "50%",
      border: `2px solid ${BRAND[i % BRAND.length]}`,
      opacity: "0",
    } satisfies Partial<CSSStyleDeclaration>);
    layer.append(r);
    r.animate(
      [
        { transform: "scale(.6)", opacity: 0.9 },
        { transform: "scale(2.6)", opacity: 0 },
      ],
      { duration: 1100, delay: delay + i * 160, easing: EASE_OUT, fill: "forwards" },
    );
  }
}

/** A burst of the logo's equaliser bars, in the three brand colours. */
function burst(layer: HTMLElement, x: number, y: number, n = 16) {
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + Math.random() * 0.3;
    const dist = 70 + Math.random() * 70;
    const h = 10 + Math.random() * 14;
    const b = document.createElement("i");
    Object.assign(b.style, {
      position: "fixed",
      left: `${x - 2.5}px`,
      top: `${y - h / 2}px`,
      width: "5px",
      height: `${h}px`,
      borderRadius: "3px",
      background: BRAND[i % BRAND.length],
    } satisfies Partial<CSSStyleDeclaration>);
    layer.append(b);
    const deg = (a * 180) / Math.PI + 90;
    b.animate(
      [
        { transform: `rotate(${deg}deg) translateY(0) scaleY(.4)`, opacity: 1 },
        { transform: `rotate(${deg}deg) translateY(${-dist}px) scaleY(1)`, opacity: 1, offset: 0.6 },
        { transform: `rotate(${deg}deg) translateY(${-dist - 24}px) scaleY(.2)`, opacity: 0 },
      ],
      { duration: 820, delay: 120 + Math.random() * 80, easing: EASE_OUT, fill: "forwards" },
    );
  }
}

/**
 * Pops the user's photo out of the button they pressed straight away, then, once `confirmed`
 * resolves true (the join was saved), flies it in an arc into the next free spot among the
 * members on Home, where JOINED_EVENT renders them for good. If it resolves false the photo
 * fades out. Off Home (no landing slot) it plays the pop alone. Reduced motion: no animation.
 */
export async function flyIntoCommunity(from: DOMRect, me: Me, confirmed: Promise<boolean> = Promise.resolve(true)): Promise<void> {
  const land = () => window.dispatchEvent(new CustomEvent<JoinedDetail>(JOINED_EVENT, { detail: { me } }));
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    if (await confirmed) land();
    return;
  }

  const layer = document.createElement("div");
  Object.assign(layer.style, { position: "fixed", inset: "0", zIndex: "1000", pointerEvents: "none" });
  document.body.append(layer);

  const size = 88;
  const sx = from.left + from.width / 2;
  const sy = from.top + from.height / 2;
  const av = avatarNode(me, size);
  layer.append(av);

  // 1. The pop: the photo grows out of the button with rings and a burst of bars.
  rings(layer, sx, sy, size);
  burst(layer, sx, sy);
  const at = (x: number, y: number, s: number) => `translate(${x - size / 2}px, ${y - size / 2}px) scale(${s})`;
  await av.animate(
    [
      { transform: at(sx, sy, 0.1), opacity: 0 },
      { transform: at(sx, sy, 1.18), opacity: 1, offset: 0.65 },
      { transform: at(sx, sy, 1), opacity: 1 },
    ],
    { duration: 560, easing: EASE_OUT, fill: "forwards" },
  ).finished;

  if (!(await confirmed)) {
    await av.animate([{ opacity: 1 }, { opacity: 0, transform: at(sx, sy, 0.6) }], { duration: 320, fill: "forwards" }).finished;
    layer.remove();
    return;
  }
  let target = findTarget();
  if (target) {
    const r = target.getBoundingClientRect();
    if (r.top < 0 || r.bottom > window.innerHeight) {
      target.scrollIntoView({ block: "center", behavior: "smooth" });
      await sleep(550);
      target = findTarget();
    }
  }


  if (!target) {
    await av.animate([{ opacity: 1 }, { opacity: 0, transform: at(sx, sy - 40, 0.9) }], { duration: 420, fill: "forwards" }).finished;
    layer.remove();
    land();
    return;
  }

  // 2. The flight: a smooth arc (a curve sampled finely, eased as a whole), shrinking to the seat's size.
  const t = target.getBoundingClientRect();
  const tx = t.left + t.width / 2;
  const ty = t.top + t.height / 2;
  const end = t.width / size;
  const cx = (sx + tx) / 2;
  const cy = Math.min(sy, ty) - 160;
  const steps = 32;
  const frames: Keyframe[] = [];
  for (let i = 0; i <= steps; i++) {
    const u = i / steps;
    const x = (1 - u) * (1 - u) * sx + 2 * (1 - u) * u * cx + u * u * tx;
    const y = (1 - u) * (1 - u) * sy + 2 * (1 - u) * u * cy + u * u * ty;
    const s = 1 + (end - 1) * u + 0.06 * Math.sin(Math.PI * u);
    frames.push({ transform: at(x, y, s), offset: u });
  }
  await av.animate(frames, { duration: 1150, easing: "cubic-bezier(.45,0,.2,1)", fill: "forwards" }).finished;

  // 3. The landing: the seat fades in under the photo while the photo fades out (a cross-fade), and
  //    one soft ring settles round it.
  land();
  rings(layer, tx, ty, t.width, 1);
  await av.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 480, easing: "ease-out", fill: "forwards" }).finished;
  await sleep(600);
  layer.remove();
}
