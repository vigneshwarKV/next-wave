import type { CSSProperties } from "react";

/** Shared by the server fallbacks and the client community view on Home. */

const CRAFT: [RegExp, string][] = [
  [/devops|infra|platform|sre/i, "var(--craft-devops)"],
  [/\bqa\b|quality|test/i, "var(--craft-qa)"],
  [/design/i, "var(--craft-design)"],
  [/product|\bpm\b/i, "var(--craft-product)"],
  [/eng/i, "var(--craft-eng)"],
];

/** Ring colour by craft (from the person's team). */
export function craftColor(team: string | null | undefined) {
  if (!team) return "var(--craft-other)";
  return CRAFT.find(([re]) => re.test(team))?.[1] ?? "var(--craft-other)";
}

/** Desktop constellation seats: [left %, top px, size px]. */
export const SLOTS: [number, number, number][] = [
  [6, 150, 82],
  [15, 60, 60],
  [3, 350, 66],
  [13, 270, 92],
  [8, 500, 70],
  [14, 610, 58],
  [88, 110, 72],
  [82, 30, 58],
  [95, 270, 84],
  [85, 330, 62],
  [92, 500, 68],
  [84, 610, 80],
];

export function slotStyle([left, top, size]: [number, number, number], i: number, ring: string): CSSProperties {
  return {
    left: `calc(${left}% - ${size / 2}px)`,
    top,
    width: size,
    height: size,
    boxShadow: `0 0 0 2.5px ${ring}, 0 16px 34px rgba(17,17,24,.16)`,
    animationDelay: `-${(i * 0.7).toFixed(1)}s`,
  };
}


// ---------------------------------------------------------------------------
// Orbits: a few faces at a time ride the hero's dashed rings, cycling through everyone
// ---------------------------------------------------------------------------

/** The hero's two orbit rings (centred 20px above the hero's middle). */
export type Ring = { w: number; h: number; spin: "spin" | "spinr"; seconds: number; line: string; faces: number };
export const RINGS: Ring[] = [
  { w: 1180, h: 560, spin: "spin", seconds: 80, line: "rgba(17,17,24,.14)", faces: 14 },
  { w: 900, h: 720, spin: "spinr", seconds: 110, line: "rgba(17,17,24,.08)", faces: 10 },
];
/** Faces on the rings at once, and their size. */
export const ORBIT_FACES = RINGS.reduce((n, r) => n + r.faces, 0);
export const FACE = 30;

/** Points spread evenly by arc length along an ellipse of size w x h, in its own box (0..w, 0..h). Whole pixels. */
function evenPoints(w: number, h: number, n: number, phase: number): [number, number][] {
  if (n === 0) return [];
  const a = w / 2;
  const b = h / 2;
  const steps = 720;
  const pts: [number, number, number][] = [];
  let len = 0;
  let prev: [number, number] = [a + a, b];
  for (let i = 0; i <= steps; i++) {
    const t = (i / steps) * Math.PI * 2;
    const p: [number, number] = [a + a * Math.cos(t), b + b * Math.sin(t)];
    if (i) len += Math.hypot(p[0] - prev[0], p[1] - prev[1]);
    pts.push([p[0], p[1], len]);
    prev = p;
  }
  const out: [number, number][] = [];
  let j = 0;
  for (let k = 0; k < n; k++) {
    const target = ((k / n + phase) % 1) * len;
    while (j < pts.length - 1 && pts[j + 1][2] < target) j++;
    if (pts[j][2] > target) j = 0;
    // whole pixels, so the server's and the browser's styles match exactly
    out.push([Math.round(pts[j][0]), Math.round(pts[j][1])]);
  }
  return out;
}

export type OrbitSpot = { ring: number; x: number; y: number };

/**
 * Fixed spots on the rings: ORBIT_FACES faces, plus one spot on the outer ring for the "+N" pill
 * (between two faces). Spots skip the stretch of each ring that passes behind the headline.
 */
export function orbitSpots(): { faces: OrbitSpot[]; pill: OrbitSpot } {
  const faces: OrbitSpot[] = [];
  RINGS.forEach((r, ring) => {
    for (const [x, y] of evenPoints(r.w, r.h, r.faces, ring * 0.07 + 0.02)) faces.push({ ring, x, y });
  });
  const [px, py] = evenPoints(RINGS[0].w, RINGS[0].h, RINGS[0].faces * 2, 0.02)[1];
  return { faces, pill: { ring: 0, x: px, y: py } };
}

// ---------------------------------------------------------------------------
// Seat order: members land in a shuffled but balanced order, so a few people already
// look spread round the headline (left and right alternate; top, middle and bottom mix)
// ---------------------------------------------------------------------------

/** The seats by side and height band (indexes into SLOTS). */
const BANDS = {
  left: [[1, 0], [3, 2], [4, 5]],
  right: [[7, 6], [8, 9], [10, 11]],
};

function rng(seedText: string) {
  let h = 2166136261;
  for (const c of seedText) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return () => {
    h = Math.imul(h ^ (h >>> 15), h | 1);
    h ^= h + Math.imul(h ^ (h >>> 7), h | 61);
    return ((h ^ (h >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffle<T>(items: T[], next: () => number): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(next() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/**
 * The order the big seats fill in. Seeded (the same on the server and in the browser for the
 * same seed), alternating sides, and each side moving between top, middle and bottom.
 */
export function seatOrder(seed: string): number[] {
  const next = rng(seed);
  const left = BANDS.left.map((b) => shuffle(b, next));
  const right = BANDS.right.map((b) => shuffle(b, next));
  const bands = shuffle([0, 1, 2], next);
  const rightFirst = next() < 0.5;
  const order: number[] = [];
  for (let round = 0; round < 2; round++) {
    for (let k = 0; k < 3; k++) {
      const pair = [left[bands[k]][round], right[bands[(k + 2) % 3]][round]];
      order.push(...(rightFirst ? pair.reverse() : pair));
    }
  }
  return order;
}
