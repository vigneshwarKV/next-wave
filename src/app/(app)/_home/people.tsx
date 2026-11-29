import type { CSSProperties } from "react";
import { Avatar } from "@/components/avatar";
import { getProducts } from "@/lib/content";
import { getJoinUser } from "@/lib/membership";
import { getNewestMembers, getPeople, type Person } from "@/lib/people";
import styles from "../home.module.css";
import { ConstellationView, HeroCta, Orbits, StackView, type Member } from "./community";

/*
 * Everything on Home that shows real people. These read cookies (Supabase),
 * so each is rendered inside <Suspense> with the matching *Fallback.
 */

const toMember = (p: Person): Member => ({ handle: p.handle, name: p.name, avatarUrl: p.avatarUrl, team: p.team });

/** Every joined member, oldest first: the newest take the big seats, the rest ride the orbits. */
async function seatedMembers(): Promise<Member[]> {
  return (await getNewestMembers()).slice(0, 600).reverse().map(toMember);
}

// ---------------------------------------------------------------------------
// Hero constellation (desktop) and photo row (phone): the community being built
// ---------------------------------------------------------------------------
export async function Constellation() {
  const [members, user] = await Promise.all([seatedMembers(), getJoinUser()]);
  return <ConstellationView members={members} user={user} />;
}

export function ConstellationFallback() {
  return (
    <div className={styles.constel} aria-hidden="true">
      <Orbits members={[]} />
    </div>
  );
}

export async function MemberStack() {
  const [members, user] = await Promise.all([seatedMembers(), getJoinUser()]);
  return <StackView members={members} user={user} />;
}

export function MemberStackFallback() {
  return <div className={`rise d3 ${styles.mstack}`} aria-hidden="true" />;
}

// ---------------------------------------------------------------------------
// Hero CTA: the joined count, then Join NextWave (or, once joined, I want to contribute)
// ---------------------------------------------------------------------------
export async function HeroJoin() {
  const [people, user] = await Promise.all([getPeople(), getJoinUser()]);
  return <HeroCta total={people.length} user={user} />;
}

export function HeroJoinFallback() {
  return (
    <div className={styles.cta}>
      <p className={styles.count}>
        <span className={styles.countDot} aria-hidden="true" />
        <span>KVians are joining NextWave</span>
      </p>
      <button type="button" className="btn gbtn" style={{ height: 58, padding: "0 32px", fontSize: "var(--t-body)" }} disabled>
        Join NextWave
      </button>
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

