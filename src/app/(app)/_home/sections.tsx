import type { CSSProperties } from "react";
import { ContributeButton } from "@/components/contribute-button";
import Image from "next/image";
import { JoinButton } from "@/components/join-button";
import { membershipOf } from "@/components/membership-shape";
import { TIER_RANK, TierCard, type TierCardState } from "@/components/tier-card";
import { getJoinUser } from "@/lib/membership";
import type { Tier } from "@/lib/people";
import styles from "../home.module.css";

// ---------------------------------------------------------------------------
// Why NextWave: what the community is for
// ---------------------------------------------------------------------------
const WHY = [
  {
    art: "/cards/learn-2.png",
    tone: "#3d7bf7",
    title: "Learn",
    text: "Talks, deep dives and hands-on sessions from KVians who've done the work.",
  },
  {
    art: "/cards/share-2.png",
    tone: "#a855f7",
    title: "Share",
    text: "Write up what you figured out, demo what you tried, and save someone a week.",
  },
  {
    art: "/cards/build-2.png",
    tone: "#e0457b",
    title: "Build",
    text: "Team up across engineering, design, product, QA and DevOps to ship real products.",
  },
];

export function WhyNextWave() {
  return (
    <section id="about" className={styles.section}>
      <div className={styles.head}>
        <div className={styles.headText}>
          <h2 className={styles.h2}>
            Why <span className={styles.accent}>NextWave</span>
          </h2>
          <p className={styles.sub}>One place for the people who build at KeyValue to learn, share and build together.</p>
        </div>
      </div>
      <div className={styles.why}>
        {WHY.map(({ art, tone, title, text }) => (
          <article key={title} className={styles.whyCard} style={{ "--tone": tone } as CSSProperties}>
            {/* a Luminous Notation plate, like the "What you gain" cards (design/card-art/gen.py) */}
            <div className={styles.whyArt} aria-hidden="true">
              <Image src={art} alt="" fill sizes="(max-width: 900px) 100vw, 380px" className={styles.plate} />
            </div>
            <h3 className={styles.cardTitle}>{title}</h3>
            <p className={styles.cardDesc}>{text}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// Tiers: the three membership cards, where the user stands, and the next step
// ---------------------------------------------------------------------------
const HOW: Record<Tier, string> = {
  member: "Join NextWave. Your profile goes in the People directory.",
  contributor: "Give a talk, host a session, publish an article or ship with a squad.",
  elite: "Keep contributing over time. The NextWave team awards Elite.",
};
const TIERS: Tier[] = ["member", "contributor", "elite"];

export async function Tiers() {
  const user = await getJoinUser();
  const rank = user.joined ? TIER_RANK[user.tier] : 0;
  const state = (t: Tier): TierCardState => (TIER_RANK[t] === rank ? "current" : TIER_RANK[t] < rank ? "earned" : "locked");
  const initial = membershipOf(user);
  return (
    <div className={styles.tiers}>
      {TIERS.map((t) => (
        <div key={t} className={styles.tier}>
          <TierCard
            tier={t}
            state={state(t)}
            holder={{ name: user.name, avatarUrl: user.avatarUrl }}
            since={t === "member" ? user.memberSince : user.tierSince ?? user.memberSince}
            interested={t === "contributor" && user.interested}
          />
          <p className={styles.tierHow}>{HOW[t]}</p>
          {t === "member" && !user.joined && (
            <JoinButton user={user} label="Join NextWave" joinedLabel="You're a Member" />
          )}
          {t === "contributor" && rank <= 1 && <ContributeButton initial={initial} />}
        </div>
      ))}
    </div>
  );
}

export function TiersFallback() {
  return (
    <div className={styles.tiers}>
      {TIERS.map((t) => (
        <div key={t} className={styles.tier}>
          <TierCard tier={t} state="locked" />
          <p className={styles.tierHow}>{HOW[t]}</p>
        </div>
      ))}
    </div>
  );
}
