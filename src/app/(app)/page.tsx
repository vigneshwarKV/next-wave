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
import styles from "./home.module.css";

export const metadata = { title: "Home" };

const ROLES: [string, string][] = [
  ["engineers", "linear-gradient(90deg, #5B4BFF, #3BA8FF)"],
  ["designers", "linear-gradient(90deg, #E2407F, #FF8A5B)"],
  ["product minds", "linear-gradient(90deg, #C2410C, #F59E0B)"],
  ["quality hackers", "linear-gradient(90deg, #059669, #22C3A6)"],
  ["infra wizards", "linear-gradient(90deg, #0E7490, #22D3EE)"],
];

export default async function Home() {
  const { meetups } = await getSchedule();

  return (
    <>
      <Backdrop orbs={["#A996FF", "#FFB3CB"]} aurora="#9B87FF, #7DD3FC, #FF9EC0, #FFD59E, #9EF0D0, #9B87FF" height={1150} />
      <GridHighlight targetId="hero" />

      {/* hero with member constellation */}
      <section id="hero" className={styles.hero}>
        <div className={styles.constel} aria-hidden="true" style={{ pointerEvents: "none" }}>
          <div className={`${styles.orbit} ${styles.orbitA}`}>
            <span className={styles.sat} style={{ background: "#8B7BFF", boxShadow: "0 0 16px #8B7BFF" }} />
          </div>
          <div className={`${styles.orbit} ${styles.orbitB}`}>
            <span className={styles.sat} style={{ background: "#22D3EE", boxShadow: "0 0 16px #22D3EE" }} />
          </div>
        </div>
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

      {/* next meetup: poster + details */}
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

      {/* programs */}
      <section className={`${styles.section} ${styles.programs}`}>
        <div className={styles.head}>
          <h2 className={styles.h2}>
            Our <span className={styles.accent}>programs</span>
          </h2>
        </div>
        <Programs />
      </section>
    </>
  );
}
