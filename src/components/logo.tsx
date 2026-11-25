import { useId } from "react";

/*
 * The NextWave mark (design/logo-redesign, "A · Thin"): seven slim bars in one calm swell, coloured by
 * the spectrum left to right, on a rounded tile. Drawn on a 256 grid; the bars sit inside 57–199.
 */
const BAR_W = 10;
const BAR_GAP = 12;
const HEIGHTS = [40, 72, 112, 144, 112, 80, 52];
const X0 = (256 - (HEIGHTS.length * BAR_W + (HEIGHTS.length - 1) * BAR_GAP)) / 2;
const SPECTRUM: [string, string][] = [
  ["0", "#3d7bf7"],
  [".38", "#a855f7"],
  [".72", "#e0457b"],
  ["1", "#e8481c"],
];

function Bars({ id }: { id: string }) {
  return (
    <>
      <defs>
        <linearGradient id={id} x1={X0} y1="0" x2={256 - X0} y2="0" gradientUnits="userSpaceOnUse">
          {SPECTRUM.map(([o, c]) => (
            <stop key={o} offset={o} stopColor={c} />
          ))}
        </linearGradient>
      </defs>
      <g fill={`url(#${id})`}>
        {HEIGHTS.map((h, i) => (
          <rect
            key={i}
            className="nwbar"
            style={{ animationDelay: `${(i * 0.05).toFixed(2)}s` }}
            x={X0 + i * (BAR_W + BAR_GAP)}
            y={128 - h / 2}
            width={BAR_W}
            height={h}
            rx={BAR_W / 2}
          />
        ))}
      </g>
    </>
  );
}

/**
 * The mark. `size` keeps its old meaning (the bars' box); the tile is 1.46× that. `tile`: "dark" (header),
 * "light" (white tile, sign-in) or "none" (bars only, e.g. on the tier cards). The bars rise once on load.
 */
export function LogoMark({ size = 26, tile = "dark" }: { size?: number; tile?: "dark" | "light" | "none" }) {
  const id = `nwg${useId().replace(/:/g, "")}`;
  if (tile === "none") {
    return (
      <svg width={size} height={size} viewBox={`${X0 - 8} ${X0 - 8} ${256 - 2 * X0 + 16} ${256 - 2 * X0 + 16}`} aria-hidden="true">
        <Bars id={id} />
      </svg>
    );
  }
  const box = Math.round(size * 1.46);
  return (
    <svg
      width={box}
      height={box}
      viewBox="0 0 256 256"
      aria-hidden="true"
      style={{
        flex: "none",
        display: "block",
        borderRadius: Math.round(box * 0.25),
        boxShadow: tile === "dark" ? "0 8px 20px rgba(17,17,24,.22)" : undefined,
      }}
    >
      <rect width="256" height="256" rx="64" fill={tile === "dark" ? "#1d1d1f" : "#ffffff"} />
      <Bars id={id} />
    </svg>
  );
}

/** NEXTWAVE in SF Pro, letter-spaced, with WAVE in a softer tone. */
export function Wordmark({ size = 17 }: { size?: number }) {
  return (
    <span className="nwwm" style={{ fontSize: size }}>
      NEXT<b>WAVE</b>
    </span>
  );
}

/** Wide wave of bars on the sign-in panel (drifts gently; decorative). */
export function WaveBars({ width = 220 }: { width?: number }) {
  const id = useId().replace(/:/g, "");
  const heights = [8, 14, 22, 30, 20, 12, 18, 28, 36, 26, 16, 10, 18, 26, 34, 24, 14, 20, 30, 22, 12, 8, 16, 24, 18, 10, 6];
  return (
    <svg width={width} height="40" viewBox="0 0 220 40" aria-hidden="true" style={{ display: "block" }}>
      <defs>
        <linearGradient id={`nww${id}`} x1="0" y1="0" x2="220" y2="0" gradientUnits="userSpaceOnUse">
          {SPECTRUM.map(([o, c]) => (
            <stop key={o} offset={o} stopColor={c} />
          ))}
        </linearGradient>
      </defs>
      <g fill={`url(#nww${id})`}>
        {heights.map((h, i) => (
          <rect
            key={i}
            className="nwdrift"
            style={{ animationDelay: `${((i % 9) * 0.12).toFixed(2)}s` }}
            x={2 + i * 8}
            y={20 - h / 2}
            width="2"
            height={h}
            rx="1"
          />
        ))}
      </g>
    </svg>
  );
}
