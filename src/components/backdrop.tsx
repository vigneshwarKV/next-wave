import type { CSSProperties } from "react";

/**
 * The per-page "aura": two drifting blurred orbs, an optional spinning conic
 * aurora, a masked grid and a fade into the page colour. Render it as the
 * FIRST child of a page (not inside another positioned element) so it sits
 * behind the shared header.
 */
export function Backdrop({
  orbs,
  aurora,
  height = 900,
  paper = "#F5F5F7",
  grid = true,
  glow = 1,
}: {
  orbs: [string, string];
  /** conic-gradient colour stops for a big spinning aurora (Home only) */
  aurora?: string;
  height?: number;
  paper?: string;
  grid?: boolean;
  /** scales how strong the orbs and aurora are (Home turns it up for more colour) */
  glow?: number;
}) {
  const auroraStyle: CSSProperties = {
    position: "absolute",
    left: "50%",
    top: -560,
    width: 1500,
    height: 1100,
    marginLeft: -750,
    borderRadius: "50%",
    background: `conic-gradient(from 0deg, ${aurora})`,
    filter: "blur(130px)",
    opacity: 0.16 * glow,
    animation: "spin 46s linear infinite",
  };
  return (
    <div
      aria-hidden="true"
      style={{ position: "absolute", left: 0, right: 0, top: 0, height, overflow: "hidden", pointerEvents: "none", zIndex: 0 }}
    >
      {aurora && <div style={auroraStyle} />}
      <div className="orb o1" style={{ width: 600, height: 520, left: "-4%", top: -260, background: orbs[0], opacity: 0.2 * glow }} />
      <div className="orb o2" style={{ width: 540, height: 480, right: "-4%", top: -220, background: orbs[1], opacity: 0.18 * glow }} />
      {grid && <div className="gridbg" />}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          height: Math.round(height * 0.45),
          background: `linear-gradient(180deg, ${paper}00, ${paper})`,
        }}
      />
    </div>
  );
}
