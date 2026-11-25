"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Avatar } from "@/components/avatar";
import { ContributeButton } from "@/components/contribute-button";
import { ArrowRightIcon } from "@/components/icons";
import { JOINED_EVENT, type JoinedDetail } from "@/components/join-animation";
import { JoinButton } from "@/components/join-button";
import { membershipOf, type JoinUser } from "@/components/membership-shape";
import { useMembership, type Me } from "@/components/membership-store";
import { craftColor, FACE, ORBIT_FACES, orbitSpots, RINGS, seatOrder, SLOTS, slotStyle } from "./seats";
import styles from "../home.module.css";

/*
 * Home's "community being built": joined members' photos round the hero (desktop) or in a row
 * (phone), with empty seats left for whoever joins next. Pressing Join flies the user's photo
 * into the first empty seat (components/join-animation.ts); JOINED_EVENT seats them for good.
 */

export type Member = { handle: string; name: string; avatarUrl: string | null; team: string | null };

const STACK = 8;
/** Fixed for the site, so seats keep their places as the community grows. */
const SEAT_SEED = "nextwave-seats";

/** The members to show: the newest `n`, plus the user once they land (never twice). */
function useSeated(members: Member[], user: JoinUser) {
  const [landed, setLanded] = useState<Me | null>(null);
  useEffect(() => {
    const on = (e: Event) => setLanded((e as CustomEvent<JoinedDetail>).detail.me);
    window.addEventListener(JOINED_EVENT, on);
    return () => window.removeEventListener(JOINED_EVENT, on);
  }, []);
  const seated = landed && !members.some((p) => p.handle === landed.handle) ? [...members, landed] : members;
  // a seat stays marked for the landing until the photo has landed (not when the join call returns)
  return { seated, landedHandle: landed?.handle, seatedAlready: user.joined || landed !== null };
}

/**
 * Desktop: the newest members sit in the big seats round the headline (empty seats wait, the first
 * marked for the landing); everyone else takes turns on the dashed orbit rings (Orbits).
 */
export function ConstellationView({ members, user }: { members: Member[]; user: JoinUser }) {
  const { seated, landedHandle, seatedAlready } = useSeated(members, user);
  const shown = seated.slice(-SLOTS.length);
  const orbiting = seated.slice(0, Math.max(0, seated.length - SLOTS.length)).reverse();
  // seats fill in a shuffled, balanced order that never depends on how many have joined, so a new
  // joiner takes the next free seat and nobody already seated moves (the server and browser agree too)
  const order = useMemo(() => seatOrder(SEAT_SEED), []);
  const personAt = new Map(shown.map((p, k) => [order[k], p]));
  const target = seatedAlready ? -1 : order[shown.length < SLOTS.length ? shown.length : 0];
  return (
    <div className={styles.constel}>
      {/* remounts (restarting the cycle) when someone new joins */}
      <Orbits key={orbiting.length} members={orbiting} />
      {SLOTS.map((slot, i) => {
        const p = personAt.get(i);
        // empty seats aren't drawn; only the next one exists, invisibly, as the join animation's landing spot
        if (!p)
          return i === target ? (
            <span
              key={`empty-${i}`}
              className={`${styles.mem} ${styles.memHidden}`}
              style={slotStyle(slot, i, "transparent")}
              data-join-target=""
              aria-hidden="true"
            />
          ) : null;
        return (
          <Link
            key={p.handle}
            href={`/people/${p.handle}`}
            className={`${styles.mem} ${p.handle === landedHandle ? styles.memLanded : ""}`}
            title={p.name}
            style={slotStyle(slot, i, craftColor(p.team))}
            data-join-target={i === target ? "" : undefined}
          >
            <Avatar name={p.name} src={p.avatarUrl} size={slot[2] - 8} />
          </Link>
        );
      })}
    </div>
  );
}

const SPOTS = orbitSpots();
const SWAP_MS = 2600;

/**
 * The dashed rings (with their two satellites). ORBIT_FACES members ride them at a time; every
 * SWAP_MS one face fades into the next member, newest first, so everyone takes a turn and the hero
 * stays calm at any size. Past ORBIT_FACES, a "+N more" pill on the outer ring opens People.
 */
export function Orbits({ members }: { members: Member[] }) {
  const n = Math.min(ORBIT_FACES, members.length);
  const [shown, setShown] = useState<number[]>(() => Array.from({ length: n }, (_, i) => i));
  const cycling = members.length > ORBIT_FACES;

  useEffect(() => {
    if (!cycling || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let next = n;
    let tick = 0;
    const id = setInterval(() => {
      tick += 1;
      setShown((prev) => {
        const spot = (tick * 7) % prev.length; // a scattered order round the rings
        const out = [...prev];
        while (out.includes(next % members.length)) next++;
        out[spot] = next % members.length;
        next++;
        return out;
      });
    }, SWAP_MS);
    return () => clearInterval(id);
  }, [members.length, n, cycling]);

  return (
    <div className={styles.orbits} aria-hidden="true">
      {RINGS.map((r, ring) => (
        <div
          key={ring}
          className={styles.ring}
          style={{
            width: r.w,
            height: r.h,
            margin: `${-r.h / 2 - 20}px 0 0 ${-r.w / 2}px`,
            borderColor: r.line,
            animation: `${r.spin} ${r.seconds}s linear infinite`,
            ["--counter" as string]: `${r.spin === "spin" ? "spinr" : "spin"} ${r.seconds}s linear infinite`,
          }}
        >
          <span
            className={styles.sat}
            style={{ background: ring === 0 ? "#BF5AF2" : "#0A84FF", boxShadow: `0 0 16px ${ring === 0 ? "#BF5AF2" : "#0A84FF"}` }}
          />
          {SPOTS.faces.map((spot, i) => {
            if (spot.ring !== ring || i >= n) return null;
            const p = members[shown[i] ?? i];
            if (!p) return null;
            return (
              <a
                key={i}
                href={`/people/${p.handle}`}
                className={styles.face}
                tabIndex={-1}
                title={p.name}
                style={{
                  left: spot.x - FACE / 2,
                  top: spot.y - FACE / 2,
                  width: FACE,
                  height: FACE,
                  boxShadow: `0 0 0 2px ${craftColor(p.team)}`,
                }}
              >
                <span key={p.handle} className={styles.faceIn}>
                  <Avatar name={p.name} src={p.avatarUrl} size={FACE - 4} />
                </span>
              </a>
            );
          })}
          {ring === 0 && cycling && (
            <span className={styles.pillSpot} style={{ left: SPOTS.pill.x, top: SPOTS.pill.y }}>
              <Link href="/people" className={styles.orbitPill} tabIndex={-1}>
                +{members.length - ORBIT_FACES} more
              </Link>
            </span>
          )}
        </div>
      ))}
    </div>
  );
}

/** Phone: a row of the newest members, a "+N" bubble for everyone else, and one empty seat for the user. */
export function StackView({ members, user }: { members: Member[]; user: JoinUser }) {
  const { seated, landedHandle, seatedAlready } = useSeated(members, user);
  const shown = seated.slice(-STACK);
  const more = seated.length - shown.length;
  return (
    <div className={`rise d3 ${styles.mstack}`}>
      {shown.map((p, i) => (
        <Link
          key={p.handle}
          href={`/people/${p.handle}`}
          className={`${styles.stackItem} ${p.handle === landedHandle ? styles.memLanded : ""}`}
          title={p.name}
          style={{ marginLeft: i ? -12 : 0, boxShadow: `0 0 0 2px ${craftColor(p.team)}` }}
        >
          <Avatar name={p.name} src={p.avatarUrl} size={50} />
        </Link>
      ))}
      {more > 0 && (
        <Link href="/people" className={`${styles.stackItem} ${styles.more}`} style={{ marginLeft: -12 }} title={`See all ${seated.length} members`}>
          +{more}
        </Link>
      )}
      {!seatedAlready && (
        <span
          className={`${styles.stackItem} ${styles.memHidden}`}
          style={{ marginLeft: shown.length ? -12 : 0 }}
          data-join-target=""
          aria-hidden="true"
        />
      )}
    </div>
  );
}

/** The joined count and the hero's one action: Join, then (once joined) I want to contribute. */
export function HeroCta({ total, user }: { total: number; user: JoinUser }) {
  const initial = membershipOf(user);
  const m = useMembership(initial);
  const count = total + (m.joined && !user.joined ? 1 : 0);
  return (
    <div className={styles.cta}>
      <p className={styles.count} aria-live="polite">
        <span className={styles.countDot} aria-hidden="true" />
        <span>
          <b key={count} className={styles.countNum}>
            {count}
          </b>{" "}
          {count === 1 ? "KVian has" : "KVians have"} joined
          {m.joined ? ", including you" : ". Be the next."}
        </span>
      </p>
      {m.joined ? (
        <ContributeButton initial={initial} size="lg" />
      ) : (
        <JoinButton size="lg" label="Join NextWave" user={user}>
          <ArrowRightIcon width={18} height={18} />
        </JoinButton>
      )}
    </div>
  );
}
