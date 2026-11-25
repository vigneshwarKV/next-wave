import Link from "next/link";
import Image from "next/image";
import type { CSSProperties, ReactNode } from "react";
import { ArrowUpRightIcon } from "@/components/icons";
import { isLive, type Feature } from "@/lib/features";
import styles from "../home.module.css";

/**
 * The "What you gain" bento. Each card's artwork is a Luminous Notation plate (design/card-art/philosophy.md),
 * rendered by design/card-art/gen.py into /public/cards.
 */
function Art({ src, wide = false, focus }: { src: string; wide?: boolean; focus?: string }) {
  return (
    <Image
      src={src}
      alt=""
      fill
      sizes={wide ? "(max-width: 900px) 100vw, 740px" : "(max-width: 900px) 100vw, 520px"}
      className={styles.plate}
      style={focus ? { objectPosition: focus } : undefined}
    />
  );
}

const PLATE: CSSProperties = { background: "#F7F7F9" };

/**
 * One benefit of being part of NextWave, over the artwork of the program that delivers it. The
 * program is never named until its phase is live; then its name shows as a label and the card links to it.
 */
function Card({
  href,
  name,
  title,
  desc,
  ill,
  illStyle,
  feature,
  className = "",
}: {
  href: string;
  name: string;
  title: string;
  desc: string;
  ill: ReactNode;
  illStyle: CSSProperties;
  feature: Feature;
  className?: string;
}) {
  const live = isLive(feature);
  const body = (
    <>
      <div className={styles.ill} aria-hidden="true" style={illStyle}>
        {ill}
      </div>
      <div className={styles.txt}>
        {live && <span className="eyebrow">{name}</span>}
        <span className={styles.cardTitle}>
          {title}
          {live && <ArrowUpRightIcon className={styles.go} width={24} height={24} />}
        </span>
        <span className={styles.cardDesc}>{desc}</span>
      </div>
    </>
  );
  // a program that hasn't opened is a description, not a link
  return live ? (
    <Link className={`${styles.card} ${className}`} href={href}>
      {body}
    </Link>
  ) : (
    <div className={`${styles.card} ${styles.cardSoon} ${className}`}>{body}</div>
  );
}

/** The wide card: building products together (named only once its phase is live). */
function BuildCard() {
  const live = isLive("build");
  const body = (
    <div className={styles.build}>
      <div className={styles.txt} style={{ padding: "16px 16px 16px 20px" }}>
        {live && <span className="eyebrow">Build a Product</span>}
        <span className={styles.buildTitle} style={{ font: "700 44px/1.05 var(--f-tight)", letterSpacing: "-0.035em" }}>
          Build something <span className={styles.accent}>that&apos;s yours</span>
        </span>
        <span style={{ fontSize: "var(--t-body)", lineHeight: 1.55, color: "var(--ink-3)", maxWidth: 400 }}>
          Team up with engineers, designers, PMs, QA and DevOps on a real problem, ship it, and put your name on it.
        </span>
        {live && (
          <span
            style={{
              marginTop: 8,
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              fontWeight: 600,
              fontSize: "var(--t-body)",
              color: "var(--accent)",
            }}
          >
            See what we&apos;ve built
            <ArrowUpRightIcon className={styles.go} width={18} height={18} strokeWidth={2} />
          </span>
        )}
      </div>
      <div className={styles.squad} style={PLATE} aria-hidden="true">
        <Art src="/cards/assembly-2.png" wide />
      </div>
    </div>
  );
  return live ? (
    <Link className={`${styles.card} ${styles.span3}`} href="/build" style={{ padding: 0 }}>
      {body}
    </Link>
  ) : (
    <div className={`${styles.card} ${styles.cardSoon} ${styles.span3}`} style={{ padding: 0 }}>
      {body}
    </div>
  );
}

/**
 * Four benefits, one each: grow (talks and sessions), be seen (Labz), meet people (Chai Pe Charcha) and build.
 * AI Spotlight, Table Talks and Sessions all deliver the same thing, learning from colleagues who've done it,
 * so they share one card.
 */
export function Programs() {
  return (
    <div className={styles.bento}>
      <Card
        href="/spotlight"
        name="Talks & Sessions"
        feature="talks"
        title="Grow faster"
        desc="Pick up new AI tools, hands-on skills and how real systems are built, straight from colleagues who've done it."
        illStyle={PLATE}
        ill={<Art src="/cards/practice-2.png" />}
      />
      <Card
        href="/labz"
        name="Labz"
        feature="labz"
        title="Get your ideas seen"
        desc="Your experiments and side projects get an audience across KeyValue, and feedback from people who've tried them too."
        illStyle={PLATE}
        ill={<Art src="/cards/ideas-2.png" wide focus="85% 50%" />}
      />
      <Card
        href="/chai-pe-charcha"
        name="Chai Pe Charcha"
        feature="talks"
        title="Know people beyond your project"
        desc="Meet KVians from other teams and crafts, not just the ones on your client."
        illStyle={PLATE}
        ill={<Art src="/cards/colonies-2.png" />}
      />

      <BuildCard />
    </div>
  );
}
