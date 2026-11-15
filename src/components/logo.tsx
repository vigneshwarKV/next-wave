import { useId } from "react";

const BARS: [number, number][] = [
  [27, 10],
  [19, 26],
  [10, 44],
  [17, 30],
  [24, 16],
  [14, 36],
  [21, 22],
];

/** Animated equaliser mark. `tile` = dark rounded square behind it (header), "light" = white tile (sign-in). */
export function LogoMark({ size = 26, tile = "dark" }: { size?: number; tile?: "dark" | "light" | "none" }) {
  const id = useId().replace(/:/g, "");
  const svg = (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <defs>
        <linearGradient id={`nwg${id}`} x1="4" y1="0" x2="60" y2="0" gradientUnits="userSpaceOnUse">
          <stop stopColor="#22D3EE" />
          <stop offset=".55" stopColor="#8B5CF6" />
          <stop offset="1" stopColor="#EC4899" />
        </linearGradient>
      </defs>
      <g fill={`url(#nwg${id})`}>
        {BARS.map(([y, h], i) => (
          <rect
            key={i}
            className="nwbar"
            style={{ animationDelay: `${(i * 0.12).toFixed(2)}s` }}
            x={4 + i * 8}
            y={y}
            width="5"
            height={h}
            rx="2.5"
          />
        ))}
      </g>
    </svg>
  );
  if (tile === "none") return svg;
  const box = Math.round(size * 1.46);
  return (
    <span
      aria-hidden="true"
      style={{
        display: "grid",
        placeItems: "center",
        width: box,
        height: box,
        borderRadius: Math.round(box * 0.31),
        background: tile === "dark" ? "#111118" : "#fff",
        boxShadow: tile === "dark" ? "0 8px 20px rgba(17,17,24,.25)" : undefined,
        flex: "none",
      }}
    >
      {svg}
    </span>
  );
}

export function Wordmark({ size = 18 }: { size?: number }) {
  return (
    <span className="nwwm" style={{ fontSize: size }}>
      NEXT<b>WAVE</b>
    </span>
  );
}

/** Wide animated wave used on the sign-in panel. */
export function WaveBars({ width = 220 }: { width?: number }) {
  const id = useId().replace(/:/g, "");
  const heights = [8, 14, 22, 30, 20, 12, 18, 28, 36, 26, 16, 10, 18, 26, 34, 24, 14, 20, 30, 22, 12, 8, 16, 24, 18, 10, 6];
  return (
    <svg width={width} height="40" viewBox="0 0 220 40" aria-hidden="true" style={{ display: "block" }}>
      <defs>
        <linearGradient id={`nww${id}`} x1="0" y1="0" x2="220" y2="0" gradientUnits="userSpaceOnUse">
          <stop stopColor="#22D3EE" />
          <stop offset=".55" stopColor="#8B5CF6" />
          <stop offset="1" stopColor="#EC4899" />
        </linearGradient>
      </defs>
      <g fill={`url(#nww${id})`}>
        {heights.map((h, i) => (
          <rect
            key={i}
            className="nwbar"
            style={{ animationDelay: `${((i % 9) * 0.12).toFixed(2)}s` }}
            x={2 + i * 8}
            y={20 - h / 2}
            width="4"
            height={h}
            rx="2"
          />
        ))}
      </g>
    </svg>
  );
}
