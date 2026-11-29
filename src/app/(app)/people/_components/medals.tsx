import type { CSSProperties, ReactNode } from "react";
import { Avatar } from "@/components/avatar";
import {
  AwardSolidIcon,
  CalendarSolidIcon,
  EditSolidIcon,
  MicSolidIcon,
  ShieldSolidIcon,
  StackSolidIcon,
  StarSolidIcon,
} from "@/components/icons";
import type { Tier } from "@/lib/people";
import s from "./medals.module.css";

/**
 * Tier and badge "medals" from the People / Profile artboards: round enamel
 * pins that expand to show their label on hover, with a tooltip description.
 */

// Basil solid icons; the wave is the NextWave mark
const MicIcon = MicSolidIcon;
const CalendarIcon = CalendarSolidIcon;
const ShieldIcon = ShieldSolidIcon;
const CubeIcon = StackSolidIcon;
const RibbonIcon = AwardSolidIcon;
const PenIcon = EditSolidIcon;
const StarIcon = StarSolidIcon;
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
