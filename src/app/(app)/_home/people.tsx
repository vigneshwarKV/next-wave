import Link from "next/link";
import type { CSSProperties } from "react";
import { Avatar } from "@/components/avatar";
import { ArrowRightIcon } from "@/components/icons";
import { JoinButton } from "@/components/join-button";
import { getCurrentUser } from "@/lib/auth";
import { getProducts } from "@/lib/content";
import { getPeople, type Person } from "@/lib/people";
import styles from "../home.module.css";

/*
 * Everything on Home that shows real people. These read cookies (Supabase),
 * so each is rendered inside <Suspense> with the matching *Fallback.
 */

const CRAFT: [RegExp, string][] = [
  [/devops|infra|platform|sre/i, "#06B6D4"],
  [/\bqa\b|quality|test/i, "#10B981"],
  [/design/i, "#F0508C"],
  [/product|\bpm\b/i, "#F59E0B"],
  [/eng/i, "#6D5BFF"],
];

/** Ring colour by craft (from the person's team). */
export function craftColor(team: string | null | undefined) {
  if (!team) return "#8B7BFF";
  return CRAFT.find(([re]) => re.test(team))?.[1] ?? "#8B7BFF";
}

// ---------------------------------------------------------------------------
// Hero constellation (desktop) — [left %, top px, size px]
// ---------------------------------------------------------------------------
const SLOTS: [number, number, number][] = [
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

function slotStyle([left, top, size]: [number, number, number], i: number, ring: string): CSSProperties {
  return {
    left: `calc(${left}% - ${size / 2}px)`,
    top,
    width: size,
    height: size,
    boxShadow: `0 0 0 2.5px ${ring}, 0 16px 34px rgba(17,17,24,.16)`,
    animationDelay: `-${(i * 0.7).toFixed(1)}s`,
  };
}

export async function Constellation() {
  const people = (await getPeople()).slice(0, SLOTS.length);
  return (
    <div className={styles.constel}>
      {people.map((p, i) => (
        <Link
          key={p.id}
          href={`/people/${p.handle}`}
          className={styles.mem}
          title={p.name}
          style={slotStyle(SLOTS[i], i, craftColor(p.team))}
        >
          <Avatar name={p.name} src={p.avatarUrl} size={SLOTS[i][2] - 8} />
        </Link>
      ))}
    </div>
  );
}

export function ConstellationFallback() {
  return (
    <div className={styles.constel} aria-hidden="true">
      {SLOTS.map((s, i) => (
        <span key={i} className={styles.mem} style={slotStyle(s, i, "rgba(17,17,24,.08)")} />
      ))}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Hero avatar stack (mobile)
// ---------------------------------------------------------------------------
export async function MemberStack() {
  const people = (await getPeople()).slice(0, 10);
  return (
    <div className={`rise d3 ${styles.mstack}`}>
      {people.map((p, i) => (
        <Link
          key={p.id}
          href={`/people/${p.handle}`}
          className={styles.stackItem}
          title={p.name}
          style={{ marginLeft: i ? -12 : 0, boxShadow: `0 0 0 2px ${craftColor(p.team)}` }}
        >
          <Avatar name={p.name} src={p.avatarUrl} size={50} />
        </Link>
      ))}
    </div>
  );
}

export function MemberStackFallback() {
  return (
    <div className={`rise d3 ${styles.mstack}`} aria-hidden="true">
      {Array.from({ length: 10 }, (_, i) => (
        <span key={i} className={styles.stackItem} style={{ marginLeft: i ? -12 : 0, boxShadow: "0 0 0 2px rgba(17,17,24,.08)" }} />
      ))}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Table Talks card — people seated round the table
// ---------------------------------------------------------------------------
const SEATS = 8;
function seatStyle(i: number): CSSProperties {
  const a = (i / SEATS) * Math.PI * 2 - Math.PI / 2;
  return {
    left: Number((100 + 80 * Math.cos(a)).toFixed(1)),
    top: Number((100 + 80 * Math.sin(a)).toFixed(1)),
    animationDelay: `${(i * 0.8).toFixed(1)}s`,
  };
}

export async function Talkers() {
  // Skip the first few so the table doesn't repeat the hero's front row.
  const all = await getPeople();
  const people = (all.length > SEATS + 4 ? all.slice(4) : all).slice(0, SEATS);
  return people.map((p, i) => (
    <span key={p.id} className={styles.talker} style={seatStyle(i)}>
      <Avatar name={p.name} src={p.avatarUrl} size={38} />
    </span>
  ));
}

export function TalkersFallback() {
  return Array.from({ length: SEATS }, (_, i) => <span key={i} className={styles.talker} style={seatStyle(i)} />);
}

// ---------------------------------------------------------------------------
// Build a Product card — faces inside the phone mock (featured squad first)
// ---------------------------------------------------------------------------
async function squadPeople(n: number): Promise<Person[]> {
  const [people, products] = await Promise.all([getPeople(), getProducts()]);
  const byHandle = new Map(people.map((p) => [p.handle, p]));
  const squad = (products[0]?.squad ?? []).map((s) => byHandle.get(s.handle)).filter((p): p is Person => !!p);
  const rest = people.filter((p) => !squad.includes(p));
  return [...squad, ...rest].slice(0, n);
}

export async function SquadFace({ index, size }: { index: number; size: number }) {
  const p = (await squadPeople(3))[index];
  if (!p) return <SquadFaceFallback size={size} />;
  return (
    <span className={styles.mockAv} style={{ width: size, height: size }}>
      <Avatar name={p.name} src={p.avatarUrl} size={size} />
    </span>
  );
}

export function SquadFaceFallback({ size }: { size: number }) {
  return <span className={styles.mockAv} style={{ width: size, height: size }} />;
}

// ---------------------------------------------------------------------------
// Hero CTA
// ---------------------------------------------------------------------------
export async function HeroJoin() {
  const user = await getCurrentUser();
  return (
    <JoinButton
      size="lg"
      label="Join the community"
      user={{
        name: user.name,
        email: user.email,
        avatarUrl: user.avatarUrl,
        tier: user.person?.tier ?? "member",
        tierSince: user.person?.tierSince ?? null,
        memberSince: user.person?.memberSince ?? null,
      }}
    >
      <ArrowRightIcon width={18} height={18} />
    </JoinButton>
  );
}

export function HeroJoinFallback() {
  return (
    <JoinButton size="lg" label="Join the community">
      <ArrowRightIcon width={18} height={18} />
    </JoinButton>
  );
}
