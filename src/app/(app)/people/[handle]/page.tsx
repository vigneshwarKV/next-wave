import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense, type ReactNode } from "react";
import { Avatar } from "@/components/avatar";
import { Backdrop } from "@/components/backdrop";
import { TierCard } from "@/components/tier-card";
import { getProducts } from "@/lib/content";
import { prettyHandle } from "@/lib/content/people-ref";
import { getContributions, type ContributionItem, type ProgramKey } from "@/lib/contributions";
import { getPeopleByHandle, getPersonByHandle } from "@/lib/people";
import { BadgeMedal, LegendItem, STANDARD_BADGES, TierAvatar, TierPill } from "../_components/medals";
import s from "./page.module.css";

export const metadata = { title: "Profile" };

export default function ProfilePage({ params }: PageProps<"/people/[handle]">) {
  return (
    <>
      <Backdrop orbs={["#FFD36E", "#FFB199"]} height={800} />
      <section className={s.wrap}>
        <Link href="/people" className={s.back}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            <path d="M19 12H5M11 6l-6 6 6 6" />
          </svg>
          People
        </Link>
        <Suspense fallback={<ProfileSkeleton />}>
          <Profile params={params} />
        </Suspense>
      </section>
    </>
  );
}

const TAG: Record<ProgramKey, string> = {
  meetup: s.ptMeet,
  spotlight: s.ptSpot,
  chai: s.ptChai,
  table: s.ptTable,
  sessions: s.ptSess,
  article: s.ptArt,
  labz: s.ptLabz,
};

const PRODUCT_TILES = [
  "linear-gradient(135deg, #6D5BFF, #3BA8FF)",
  "linear-gradient(135deg, #F0508C, #FFB547)",
  "linear-gradient(135deg, #10B981, #06B6D4)",
];

const plural = (n: number, one: string, many = `${one}s`) => (n === 1 ? one : many);

async function Profile({ params }: { params: Promise<{ handle: string }> }) {
  const { handle: raw } = await params;
  let handle: string;
  try {
    handle = decodeURIComponent(raw);
  } catch {
    notFound();
  }
  const person = await getPersonByHandle(handle);
  if (!person) notFound();

  const [c, products, people] = await Promise.all([getContributions(person.handle), getProducts(), getPeopleByHandle()]);
  const subtitle = [person.title, person.team].filter(Boolean).join(" · ");
  const earned = new Map(person.badges.map((b) => [b.slug, b]));
  const extraBadges = person.badges.filter((b) => !STANDARD_BADGES.some((x) => x.slug === b.slug));
  const nothingYet = !c.talks.length && !c.articles.length && !c.events.length && !c.products.length;

  return (
    <>
      <div className={`rise ${s.phead}`}>
        <TierAvatar name={person.name} src={person.avatarUrl} tier={person.tier} size={156} pad={5} />
        <div className={s.who}>
          <TierPill tier={person.tier} />
          <h1 className={s.h1}>{person.name}</h1>
          {subtitle && <p className={s.subtitle}>{subtitle}</p>}
          {person.bio && <p className={s.bio}>{person.bio}</p>}
          {person.badges.length > 0 && (
            <div className={s.hb}>
              {person.badges.map((b) => (
                <BadgeMedal key={b.slug} badge={b} size="hero" />
              ))}
            </div>
          )}
        </div>
        <div className={s.stats}>
          <Stat n={c.talks.length} label={plural(c.talks.length, "Talk")} />
          <Stat n={c.articles.length} label={plural(c.articles.length, "Article")} />
          <Stat n={c.events.length} label={plural(c.events.length, "Event")} />
          <Stat n={c.products.length} label={plural(c.products.length, "Product")} />
        </div>
      </div>

      <div className={s.pbody}>
        <div className={s.main}>
          {nothingYet && (
            <div className={s.empty}>
              <strong>Nothing here yet.</strong> Talks, articles, Labz posts, events and products {person.name.split(" ")[0]}{" "}
              is part of will show up here.
            </div>
          )}

          {c.talks.length > 0 && (
            <Section title="Talks & demos">
              {c.talks.map((t, i) => (
                <Row key={`${t.href}-${i}`} item={t} />
              ))}
            </Section>
          )}

          {c.articles.length > 0 && (
            <Section title="Articles & Labz posts">
              <div className={s.artGrid}>
                {c.articles.map((a) => (
                  <Link key={a.href} href={a.href} className={s.art}>
                    <span className={`${s.pt} ${TAG[a.program]}`}>{a.programLabel}</span>
                    <strong className={s.artTitle}>{a.title}</strong>
                    <span className={s.artMeta}>{a.meta}</span>
                  </Link>
                ))}
              </div>
            </Section>
          )}

          {c.events.length > 0 && (
            <Section title="Events organised">
              {c.events.map((e, i) => (
                <Row key={`${e.href}-${i}`} item={e} />
              ))}
            </Section>
          )}

          {c.products.length > 0 && (
            <Section title="Products built">
              <div className={s.prods}>
                {c.products.map((p, i) => {
                  const squad = (products.find((x) => x.id === p.slug)?.squad ?? []).filter((m) => m.handle !== person.handle);
                  return (
                    <Link key={p.slug} href={p.href} className={s.prod}>
                      <span className={s.prodTile} style={{ background: PRODUCT_TILES[i % PRODUCT_TILES.length] }}>
                        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <circle cx="12" cy="12" r="9" />
                          <path d="m15.5 8.5-2 5-5 2 2-5z" />
                        </svg>
                      </span>
                      <span className={s.prodText}>
                        <strong className={s.prodName}>{p.name}</strong>
                        <span className={s.prodMeta}>
                          {p.problem} · {p.role}
                        </span>
                      </span>
                      {squad.length > 0 && (
                        <span className={s.squad}>
                          {squad.slice(0, 4).map((m, j) => {
                            const who = people.get(m.handle);
                            return (
                              <Avatar
                                key={m.handle}
                                name={who?.name ?? prettyHandle(m.handle)}
                                src={who?.avatarUrl}
                                size={34}
                                style={{ border: "2px solid #fff", marginLeft: j ? -10 : 0 }}
                              />
                            );
                          })}
                        </span>
                      )}
                    </Link>
                  );
                })}
              </div>
            </Section>
          )}
        </div>

        <aside className={s.side}>
          <TierCard
            tier={person.tier}
            state="current"
            holder={{ name: person.name, avatarUrl: person.avatarUrl }}
            since={person.tier === "member" ? person.memberSince : (person.tierSince ?? person.memberSince)}
          />
          <div className={s.sideCard}>
            <h2 className={s.sideTitle}>Badges earned</h2>
            {STANDARD_BADGES.map((b) => {
              const got = earned.get(b.slug);
              return (
                <div key={b.slug} className={`${s.earn} ${got ? "" : s.notYet}`}>
                  <LegendItem badge={got ?? { slug: b.slug, name: b.label, description: b.desc }} muted={!got} />
                  <span>{got ? (got.note ?? "Earned") : "Not yet"}</span>
                </div>
              );
            })}
            {extraBadges.map((b) => (
              <div key={b.slug} className={s.earn}>
                <LegendItem badge={b} />
                <span>{b.note ?? "Earned"}</span>
              </div>
            ))}
          </div>
        </aside>
      </div>
    </>
  );
}

function Stat({ n, label }: { n: number; label: string }) {
  return (
    <div>
      <strong>{n}</strong>
      <span>{label}</span>
    </div>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h2 className={s.sec}>{title}</h2>
      {children}
    </section>
  );
}

function Row({ item }: { item: ContributionItem }) {
  const inner = (
    <>
      <span className={`${s.pt} ${TAG[item.program]}`}>{item.programLabel}</span>
      <span className={s.rowText}>
        <strong className={s.rowTitle}>{item.title}</strong>
        <span className={s.rowMeta}>{item.meta}</span>
      </span>
      <span className={s.go}>{item.cta ?? "View"} →</span>
    </>
  );
  return /^https?:\/\//.test(item.href) ? (
    <a href={item.href} className={s.row} target="_blank" rel="noopener noreferrer">
      {inner}
    </a>
  ) : (
    <Link href={item.href} className={s.row}>
      {inner}
    </Link>
  );
}

function ProfileSkeleton() {
  return (
    <div className={`${s.phead} ${s.skel}`} aria-busy="true" aria-label="Loading profile">
      <span className={s.skelPh} />
      <div className={s.who}>
        <span className={s.skelLine} style={{ width: 90, height: 24 }} />
        <span className={s.skelLine} style={{ width: "min(360px, 80%)", height: 48 }} />
        <span className={s.skelLine} style={{ width: "min(220px, 60%)" }} />
      </div>
      <div className={s.stats}>
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i}>
            <strong>&nbsp;</strong>
            <span>&nbsp;</span>
          </div>
        ))}
      </div>
    </div>
  );
}
