import type { CSSProperties } from "react";
import type { Tier } from "@/lib/people";
import { Avatar } from "./avatar";
import { CheckIcon, LockIcon } from "./icons";
import { LogoMark } from "./logo";

const COPY: Record<Tier, { label: string; blurb: string; num: string; accent: string; desc: string; wave: string; waveOpacity: number }> = {
  member: { label: "Member", blurb: "Every KVian, automatically.", num: "01", accent: "#67E8F9", desc: "#B6D7DE", wave: "#67E8F9", waveOpacity: 0.14 },
  contributor: {
    label: "Contributor",
    blurb: "Publish an article, host an event or give a talk.",
    num: "02",
    accent: "#E9E4FF",
    desc: "#D9D2F5",
    wave: "#fff",
    waveOpacity: 0.08,
  },
  elite: { label: "Elite", blurb: "Earned through sustained contribution.", num: "03", accent: "#FDE68A", desc: "#D6C7A4", wave: "#FDE68A", waveOpacity: 0.12 },
};

export const TIER_RANK: Record<Tier, number> = { member: 1, contributor: 2, elite: 3 };

function monthYear(iso: string | null | undefined) {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString("en-GB", { month: "short", year: "numeric", timeZone: "Asia/Kolkata" });
}

export type TierCardState = "current" | "earned" | "locked";

/** Credit-card style membership tier. With a holder it shows name + since date. */
export function TierCard({
  tier,
  state,
  holder,
  since,
  interested = false,
  className = "",
  style,
}: {
  tier: Tier;
  state: TierCardState;
  holder?: { name: string; avatarUrl: string | null };
  since?: string | null;
  /** the holder has said they want to contribute: a locked card reads "Interested" */
  interested?: boolean;
  className?: string;
  style?: CSSProperties;
}) {
  const c = COPY[tier];
  const showHolder = holder && state === "current";
  return (
    <div className={`cc cc-${tier} ${className}`} style={style}>
      <svg className="cc-waves" viewBox="0 0 400 250" preserveAspectRatio="none" aria-hidden="true">
        <g fill="none" stroke={c.wave} strokeOpacity={c.waveOpacity} strokeWidth="1.2">
          <path d="M0 150c40 0 40-24 80-24s40 24 80 24 40-24 80-24 40 24 80 24 40-24 80-24" />
          <path d="M0 172c40 0 40-24 80-24s40 24 80 24 40-24 80-24 40 24 80 24 40-24 80-24" />
          <path d="M0 194c40 0 40-24 80-24s40 24 80 24 40-24 80-24 40 24 80 24 40-24 80-24" />
        </g>
      </svg>
      <div className="cc-top">
        <span style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span
            className="cc-tier"
            style={
              tier === "elite"
                ? { background: "linear-gradient(90deg, #FDE68A, #F59E0B)", WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" }
                : undefined
            }
          >
            {c.label}
          </span>
          {state === "current" && (
            <span
              style={{
                padding: "3px 8px",
                borderRadius: 999,
                background: tier === "elite" ? "#FDE68A" : tier === "contributor" ? "#C4B5FD" : "#22D3EE",
                color: "#08070D",
                font: "600 11px var(--f-sans)",
              }}
            >
              Current
            </span>
          )}
        </span>
        <span className="cc-logo" aria-hidden="true">
          <LogoMark size={20} tile="none" />
          <span className="nwwm">
            NEXT<b>WAVE</b>
          </span>
        </span>
      </div>
      <div className="cc-desc" style={{ color: c.desc }}>
        {c.blurb}
      </div>
      <div className="cc-bot">
        {showHolder ? (
          <>
            <span style={{ display: "flex", alignItems: "center", gap: 10, minWidth: 0 }}>
              <Avatar name={holder.name} src={holder.avatarUrl} size={40} ring={c.accent} />
              <span style={{ display: "flex", flexDirection: "column", gap: 3, minWidth: 0 }}>
                <span className="cc-lbl">HOLDER</span>
                <span className="cc-val" style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                  {holder.name}
                </span>
              </span>
            </span>
            <span style={{ display: "flex", flexDirection: "column", gap: 3, textAlign: "right", flex: "none" }}>
              <span className="cc-lbl">{c.label.toUpperCase()} SINCE</span>
              <span className="cc-val">{monthYear(since)}</span>
            </span>
          </>
        ) : (
          <>
            {state === "locked" && interested ? (
              <span className="cc-lock cc-interested">
                <CheckIcon width={12} height={12} strokeWidth={2.5} />
                Interested
              </span>
            ) : (
              <span className="cc-lock" style={tier === "elite" ? { color: "#FDE68A", borderColor: "rgba(253,230,138,.3)" } : undefined}>
                {state === "locked" ? <LockIcon width={12} height={12} /> : null}
                {state === "locked" ? "Locked" : "Earned"}
              </span>
            )}
            <span className="cc-num" style={{ color: tier === "elite" ? "rgba(253,230,138,.7)" : "rgba(255,255,255,.6)" }}>
              NEXTWAVE · {c.num}
            </span>
          </>
        )}
      </div>
    </div>
  );
}
