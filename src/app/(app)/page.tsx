import Link from "next/link";
import { Suspense } from "react";
import { Backdrop } from "@/components/backdrop";
import { getSchedule } from "@/lib/content";
import { SITE } from "@/lib/site";
import { GridHighlight } from "./_home/grid-highlight";
import { NextMeetup } from "./_home/meetup";
import {
  Constellation,
  ConstellationFallback,
  HeroJoin,
  HeroJoinFallback,
  MemberStack,
  MemberStackFallback,
} from "./_home/people";
import { Programs } from "./_home/programs";
import { Tiers, TiersFallback, WhyNextWave } from "./_home/sections";
import { isLive } from "@/lib/features";
import styles from "./home.module.css";

export const metadata = { title: "Home" };

// the roles the hero cycles through; each is filled with the one spectrum (--text-wave), like
// "Hello, Apple Intelligence."
const ROLES: [string, string][] = [
  ["engineers", "var(--text-wave)"],
  ["designers", "var(--text-wave)"],
  ["product minds", "var(--text-wave)"],
  ["quality hackers", "var(--text-wave)"],
  ["infra wizards", "var(--text-wave)"],
];

export default async function Home() {
  const { meetups } = await getSchedule();

  return (
    <>
      <Backdrop
        orbs={["#7FB2FF", "#FFB36B"]}
        aurora="#7FB2FF, #C79BFF, #FF8FB1, #FFB36B, #C79BFF, #7FB2FF"
        height={1150}
        glow={1.75}
      />
      <GridHighlight targetId="hero" />

      {/* hero with member constellation */}
      <section id="hero" className={styles.hero}>
        <Suspense fallback={<ConstellationFallback />}>
          <Constellation />
        </Suspense>

        <div className={styles.heroInner}>
          <h1 className={`rise d1 ${styles.h1}`}>
            Where KeyValue&apos;s
            <br />
            <span className="sr-only">engineers, designers, product minds, quality hackers and infra wizards</span>
            <span className={styles.rot} aria-hidden="true">
              <span className={styles.rotIn}>
                {[...ROLES, ROLES[0]].map(([word, bg], i) => (
                  <span key={i} style={{ backgroundImage: bg }}>
                    {word}
                  </span>
                ))}
              </span>
            </span>
            <br />
            build what&apos;s next.
          </h1>
          <p className={`rise d2 ${styles.lede}`}>{SITE.description}</p>

          <Suspense fallback={<MemberStackFallback />}>
            <MemberStack />
          </Suspense>

          <div className="rise d3" style={{ marginTop: 44 }}>
            <Suspense fallback={<HeroJoinFallback />}>
              <HeroJoin />
            </Suspense>
          </div>
        </div>
      </section>

      {/* what NextWave is */}
      <WhyNextWave />

      {/* membership tiers, with the contributor hand-raise under Contributor */}
      <section id="tiers" className={`${styles.section} ${styles.washTiers}`}>
        <div className={styles.head}>
          <div className={styles.headText}>
            <h2 className={styles.h2}>
              Grow through the <span className={styles.accent}>tiers</span>
            </h2>
            <p className={styles.sub}>Everyone who joins is a Member. Contribute to the community to move up.</p>
          </div>
        </div>
        <Suspense fallback={<TiersFallback />}>
          <Tiers />
        </Suspense>
      </section>

      {/* next meetup: poster + details (opens with the Talks phase) */}
      {isLive("meetups") && (
        <section id="meetup" className={styles.section}>
          <div className={styles.head}>
            <h2 className={styles.h2}>
              The next <span className={styles.accent}>meetup</span>
            </h2>
            <Link href="/sessions" className={styles.headLink}>
              Past meetups →
            </Link>
          </div>
          <NextMeetup meetup={meetups.upcoming[0]} />
        </section>
      )}

      {/* what members gain (the programs behind each stay unnamed until their phase opens) */}
      <section id="benefits" className={`${styles.section} ${styles.programs} ${styles.washGain}`}>
        <div className={styles.head}>
          <div className={styles.headText}>
            <h2 className={styles.h2}>
              What you <span className={styles.accent}>gain</span>
            </h2>
            <p className={styles.sub}>
              Being part of NextWave means growing faster, knowing more people and building work you&apos;re proud of. It
              opens in phases, and members get each part first.
            </p>
          </div>
        </div>
        <Programs />
      </section>
    </>
  );
}
