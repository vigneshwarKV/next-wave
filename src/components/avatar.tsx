/* eslint-disable @next/next/no-img-element -- avatars are tiny remote images */
import type { CSSProperties } from "react";
import { initials } from "@/lib/content/people-ref";

const PALETTE = ["var(--craft-eng)", "var(--craft-design)", "var(--craft-product)", "var(--craft-qa)", "var(--craft-devops)"];

function hash(s: string) {
  let h = 0;
  for (const c of s) h = (h * 31 + c.charCodeAt(0)) | 0;
  return Math.abs(h);
}

/** Round avatar: the person's photo, or coloured initials when there isn't one. */
export function Avatar({
  name,
  src,
  size = 40,
  ring,
  style,
}: {
  name: string;
  src?: string | null;
  size?: number;
  ring?: string;
  style?: CSSProperties;
}) {
  const common: CSSProperties = {
    width: size,
    height: size,
    borderRadius: "50%",
    flex: "none",
    boxShadow: ring ? `0 0 0 2px ${ring}` : undefined,
    ...style,
  };
  if (src) {
    return <img src={src} alt={name} width={size} height={size} referrerPolicy="no-referrer" style={{ ...common, objectFit: "cover" }} />;
  }
  return (
    <span
      role="img"
      aria-label={name}
      style={{
        ...common,
        display: "inline-grid",
        placeItems: "center",
        background: PALETTE[hash(name) % PALETTE.length],
        color: "#fff",
        font: `700 ${Math.round(size * 0.38)}px var(--f-tight)`,
      }}
    >
      {initials(name)}
    </span>
  );
}
