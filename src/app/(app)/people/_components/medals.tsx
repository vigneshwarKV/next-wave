import type { CSSProperties, ReactNode } from "react";
import { Avatar } from "@/components/avatar";
import type { Tier } from "@/lib/people";
import s from "./medals.module.css";

/**
 * Tier and badge "medals" from the People / Profile artboards: round enamel
 * pins that expand to show their label on hover, with a tooltip description.
 */

const MicIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <rect x="8.5" y="2.5" width="7" height="12" rx="3.5" />
    <path d="M5.5 11a.9.9 0 0 1 1.8 0 4.7 4.7 0 0 0 9.4 0 .9.9 0 0 1 1.8 0 6.5 6.5 0 0 1-5.6 6.43V20h2.6a.9.9 0 0 1 0 1.8H8.5a.9.9 0 0 1 0-1.8h2.6v-2.57A6.5 6.5 0 0 1 5.5 11z" />
  </svg>
);
const CalendarIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M7 2.5a1 1 0 0 1 1 1V5h8V3.5a1 1 0 1 1 2 0V5h1a2.5 2.5 0 0 1 2.5 2.5V9h-19V7.5A2.5 2.5 0 0 1 5 5h1V3.5a1 1 0 0 1 1-1zM2.5 10.5h19V19a2.5 2.5 0 0 1-2.5 2.5H5A2.5 2.5 0 0 1 2.5 19z" />
  </svg>
);
const ShieldIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M12 2 4 5v6c0 5.2 3.4 9.4 8 11 4.6-1.6 8-5.8 8-11V5zm-1.2 13.6-3.5-3.5 1.4-1.4 2.1 2.1 4.6-4.6 1.4 1.4z" />
  </svg>
);
const CubeIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M12 2 3 6.6l9 4.6 9-4.6z" />
    <path d="M2.5 8v9.3l8.5 4.3v-9z" opacity=".78" />
    <path d="M21.5 8v9.3L13 21.6v-9z" opacity=".55" />
  </svg>
);
const RibbonIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <circle cx="12" cy="9" r="6.5" />
    <path d="M7.6 14 5.5 21.5l3.8-1.6 2.2 2.6 1.1-6.6zM16.4 14l2.1 7.5-3.8-1.6-2.2 2.6-1.1-6.6z" opacity=".75" />
  </svg>
);
const WaveIcon = () => (
  <svg viewBox="0 0 26 26" fill="none" aria-hidden="true">
    <path
      d="M2.5 15c2.6 0 2.6-5 5.2-5s2.6 5 5.3 5 2.6-5 5.2-5 2.6 5 5.3 5"
      stroke="currentColor"
      strokeWidth="2.8"
      strokeLinecap="round"
    />
  </svg>
);
const PenIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M16.9 2.6a2.3 2.3 0 0 1 3.3 3.3L8.6 17.5l-4.4 1.1 1.1-4.4z" />
    <rect x="11" y="19.5" width="10" height="2" rx="1" />
  </svg>
);
const StarIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9z" />
  </svg>
);

type Def = { label: string; desc: string; cls: string; icon: ReactNode };

/** The four standard badges, in the order the design lists them. */
export const STANDARD_BADGES: { slug: string; label: string; desc: string }[] = [
  { slug: "builder", label: "Builder", desc: "Built a product with a squad" },
  { slug: "speaker", label: "Speaker", desc: "Gave a talk or demo" },
  { slug: "organizer", label: "Organizer", desc: "Organised a NextWave event" },
  { slug: "moderator", label: "Moderator", desc: "Moderated a discussion" },
];

const BADGES: Record<string, Def> = {
  builder: { ...STANDARD_BADGES[0], cls: s.b, icon: <CubeIcon /> },
  speaker: { ...STANDARD_BADGES[1], cls: s.s, icon: <MicIcon /> },
  organizer: { ...STANDARD_BADGES[2], cls: s.o, icon: <CalendarIcon /> },
  moderator: { ...STANDARD_BADGES[3], cls: s.m, icon: <ShieldIcon /> },
};

export const TIERS: Record<Tier, Def & { ring: string; pill: string }> = {
  member: {
    label: "Member",
    desc: "Every KVian, automatically",
    cls: s.tm,
    icon: <WaveIcon />,
    ring: "var(--tier-member)",
    pill: s.tbM,
  },
  contributor: {
    label: "Contributor",
    desc: "Published, hosted or gave a talk",
    cls: s.tc,
    icon: <PenIcon />,
    ring: "var(--tier-contributor)",
    pill: s.tbC,
  },
  elite: {
    label: "Elite",
    desc: "Sustained contribution over time",
    cls: s.te,
    icon: <StarIcon />,
    ring: "var(--tier-elite)",
    pill: s.tbE,
  },
};

export type MedalSize = "legend" | "card" | "hero";

const SIZE: Record<MedalSize, string> = { legend: s.legend, card: "", hero: s.hero };

function Medal({
  def,
  size,
  className = "",
  muted,
  style,
}: {
  def: Def;
  size: MedalSize;
  className?: string;
  muted?: boolean;
  style?: CSSProperties;
}) {
  return (
    <span
      role="img"
      aria-label={def.label}
      data-desc={def.desc}
      className={`${s.md} ${muted ? s.muted : def.cls} ${SIZE[size]} ${className}`}
      style={style}
    >
      {def.icon}
      <span className={s.lbl} aria-hidden="true">
        {def.label}
      </span>
    </span>
  );
}

export function badgeDef(badge: { slug: string; name?: string; description?: string }): Def {
  const known = BADGES[badge.slug];
  if (known) return { ...known, label: badge.name || known.label, desc: badge.description || known.desc };
  return { label: badge.name || badge.slug, desc: badge.description || "", cls: s.x, icon: <RibbonIcon /> };
}

export function BadgeMedal({
  badge,
  size = "card",
  muted,
}: {
  badge: { slug: string; name?: string; description?: string };
  size?: MedalSize;
  muted?: boolean;
}) {
  return <Medal def={badgeDef(badge)} size={size} muted={muted} />;
}

/** Medal for the top-right stack on a photo card: tier first, then badges. */
export function StackMedal({ tier, badge }: { tier?: Tier; badge?: { slug: string; name?: string; description?: string } }) {
  const def = tier ? TIERS[tier] : badgeDef(badge!);
  return <Medal def={def} size="card" className={s.stacked} />;
}

/** The tier pin that sits on the bottom-right of a ringed avatar. */
export function TierMedal({ tier, size = "card" }: { tier: Tier; size?: MedalSize }) {
  return <Medal def={TIERS[tier]} size={size} className={s.tier} />;
}

export function TierPill({ tier, flat }: { tier: Tier; flat?: boolean }) {
  return <span className={`${s.tb} ${TIERS[tier].pill} ${flat ? s.flat : ""}`}>{TIERS[tier].label}</span>;
}

/** Legend row item: small medal + its name. */
export function LegendItem({
  badge,
  muted,
}: {
  badge: { slug: string; name?: string; description?: string };
  muted?: boolean;
}) {
  const def = badgeDef(badge);
  return (
    <span className={s.lgItem}>
      <Medal def={def} size="legend" muted={muted} />
      {def.label}
    </span>
  );
}

/** Avatar inside its tier's conic ring, with the tier pin on the bottom-right. */
export function TierAvatar({
  name,
  src,
  tier,
  size,
  pad,
  className = "",
}: {
  name: string;
  src: string | null;
  tier: Tier;
  size: number;
  pad: number;
  className?: string;
}) {
  return (
    <span className={`${s.ring} ${className}`} style={{ width: size, height: size, padding: pad, background: TIERS[tier].ring }}>
      <Avatar name={name} src={src} size={size - 2 * pad} style={{ border: `${pad}px solid var(--paper)` }} />
      <TierMedal tier={tier} size={size >= 140 ? "hero" : "card"} />
    </span>
  );
}
