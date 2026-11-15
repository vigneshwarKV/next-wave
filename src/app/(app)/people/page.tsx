/* eslint-disable @next/next/no-img-element -- profile photos can come from any host an admin sets */
import Link from "next/link";
import { Suspense } from "react";
import { Backdrop } from "@/components/backdrop";
import { initials } from "@/lib/content/people-ref";
import { getPeople, type Person, type Tier } from "@/lib/people";
import { StackMedal } from "./_components/medals";
import s from "./page.module.css";

export const metadata = { title: "People" };

export default function PeoplePage() {
  return (
    <>
      <Backdrop orbs={["#FFD36E", "#FFB199"]} height={800} />
      <section className={s.wrap}>
        <div className={`rise ${s.hero}`}>
          <h1 className={s.h1}>
            The <span className={`serif-i ${s.accent}`}>people</span>
          </h1>
          <p className={s.lede}>The engineers, designers, product folks, testers and DevOps crew who make NextWave happen.</p>
        </div>

        <Suspense fallback={<PeopleSkeleton />}>
          <PeopleGrid />
        </Suspense>
      </section>
    </>
  );
}

async function PeopleGrid() {
  const people = await getPeople();
  if (people.length === 0) {
    return (
      <p className={s.empty}>
        Nobody here yet — people appear once they sign in to NextWave with their KeyValue account.
      </p>
    );
  }
  return (
    <ul className={s.grid}>
      {people.map((p, i) => (
        <li key={p.id} className={`rise ${s.cell}`} style={{ animationDelay: `${Math.min(i, 24) * 0.04}s` }}>
          <PersonCard person={p} />
        </li>
      ))}
    </ul>
  );
}

/** Full-photo card: photo (or tier-coloured initials), soft fade, name, medal stack top-right. */
function PersonCard({ person: p }: { person: Person }) {
  const label = [p.name, p.title, TIER_NAME[p.tier]].filter(Boolean).join(", ");
  return (
    <Link href={`/people/${p.handle}`} className={s.person} aria-label={label}>
      {p.avatarUrl ? (
        <img className={s.photo} src={largePhoto(p.avatarUrl)} alt="" referrerPolicy="no-referrer" loading="lazy" />
      ) : (
        <span className={`${s.photo} ${s.noPhoto} ${s[`t_${p.tier}`]}`} aria-hidden="true">
          <span className={s.initials}>{initials(p.name)}</span>
        </span>
      )}
      <span className={s.fade} aria-hidden="true" />
      <span className={s.stack}>
        <StackMedal tier={p.tier} />
        {p.badges.map((b) => (
          <StackMedal key={b.slug} badge={b} />
        ))}
      </span>
      <strong className={s.nm}>{p.name}</strong>
    </Link>
  );
}

const TIER_NAME: Record<Tier, string> = { member: "Member", contributor: "Contributor", elite: "Elite" };

/** Google profile photos default to 96px; ask for a size that suits a full card. */
function largePhoto(url: string) {
  return url.replace(/=s\d+(-c)?$/, "=s640-c");
}

function PeopleSkeleton() {
  return (
    <div className={s.grid} aria-busy="true" aria-label="Loading people">
      {Array.from({ length: 8 }, (_, i) => (
        <div key={i} className={`${s.person} ${s.skel}`} />
      ))}
    </div>
  );
}
