import { Tiro_Devanagari_Hindi } from "next/font/google";
import { ComingSoon } from "@/components/coming-soon";
import { isLive } from "@/lib/features";
import Link from "next/link";
import { Suspense } from "react";
import { Avatar } from "@/components/avatar";
import { Backdrop } from "@/components/backdrop";
import { ModeratorsBar } from "@/components/moderators-bar";
import { getSchedule } from "@/lib/content";
import { resolvePerson } from "@/lib/content/people-ref";
import type { PersonRef } from "@/lib/content/schemas";
import { formatDate, formatShortDay, formatTime } from "@/lib/format";
import { getPeopleByHandle } from "@/lib/people";
import { SITE } from "@/lib/site";
import s from "./page.module.css";
import { CalendarIcon, LocationIcon, PeopleIcon } from "@/components/icons";

export const metadata = { title: isLive("talks") ? "Chai Pe Charcha" : "Coming soon" };

const tiro = Tiro_Devanagari_Hindi({ weight: "400", subsets: ["devanagari"], display: "swap" });

const num = (n: number) => String(n).padStart(2, "0");

export default async function ChaiPage() {
  if (!isLive("talks")) return <ComingSoon feature="talks" />;
  const { chai } = await getSchedule();
  const next = chai.upcoming[0];
  const past = chai.past;

  return (
    <>
      <Backdrop orbs={["#FDBA74", "#F5C26B"]} height={800} />

      <section className={s.section}>
        <div className={s.hero}>
          <div className="rise">
            <div className={`${tiro.className} ${s.hindi}`} lang="hi">
              चाय पे चर्चा
            </div>
            <h1 className={s.title}>
              Chai Pe <em className="serif-i">Charcha</em>
            </h1>
            <p className={s.lede}>
              At tea time we pick one topic, announce it ahead, and whoever is curious pulls up a chair. No slides
              required. Every charcha leaves behind a short write-up and something worth reading next.
            </p>
          </div>

          <div className={`rise d2 ${s.card}`}>
            <div
              aria-hidden="true"
              className="orb o1"
              style={{ width: 300, height: 300, right: -100, top: -120, background: "#F59E0B", opacity: 0.45, filter: "blur(70px)" }}
            />
            <ChaiGlass />
            <div className={s.label}>NEXT CHARCHA</div>
            {next ? (
              <>
                <h2 className={s.topic}>{next.topic}</h2>
                <div className={s.facts}>
                  <span>
                    <CalendarGlyph />
                    {formatShortDay(next.startsAt)} · Tea time, {formatTime(next.startsAt)}
                  </span>
                  <span>
                    <PinGlyph />
                    {next.place}
                  </span>
                  <span>
                    <PersonGlyph />
                    <Suspense fallback={<>Kicked off by {resolvePerson(next.host).name}</>}>
                      <LiveHost host={next.host} />
                    </Suspense>
                  </span>
                </div>
                <a className={`btn btn-sm ${s.rsvp}`} href={`/calendar/chai/${next.id}`}>
                  I&apos;ll be there
                </a>
              </>
            ) : (
              <>
                <h2 className={s.topic}>Next charcha coming soon</h2>
                <div className={`${s.facts} ${s.narrow}`}>
                  <span>Have a topic worth arguing about over chai? Suggest it in {SITE.slackHelpChannel}.</span>
                </div>
                <a className={`btn btn-sm ${s.rsvp}`} href={SITE.slackHelpUrl} target="_blank" rel="noopener noreferrer">
                  Suggest a topic
                </a>
              </>
            )}
          </div>
        </div>
      </section>

      <ModeratorsBar program="chai" accent="#9A3412" />

      <section className={s.pastSection}>
        <div className={s.pastHead}>
          <h2>Past charchas</h2>
          <span>Write-ups + further reading</span>
        </div>
        {past.length === 0 && <p className={s.empty}>The first charcha&apos;s write-up will land here.</p>}
        {past.map((c) => {
          const host = resolvePerson(c.host);
          return (
            <article key={c.id} className={s.row}>
              <div className={s.rowMeta}>
                <span>#{num(c.number)}</span>
                <span>{formatDate(c.startsAt)}</span>
              </div>
              <div className={s.rowBody}>
                <h3>{c.topic}</h3>
                {c.summary && <p>{c.summary}</p>}
                {(c.writeupArticle || c.relatedUrl) && (
                  <div className={s.links}>
                    {c.writeupArticle && <Link href={`/a/${c.writeupArticle}`}>Read the write-up →</Link>}
                    {c.relatedUrl && (
                      <a className={s.muted} href={c.relatedUrl} target="_blank" rel="noopener noreferrer">
                        Related article ↗
                      </a>
                    )}
                  </div>
                )}
              </div>
              <div className={s.rowHost} title={`Kicked off by ${host.name}`}>
                <Avatar name={host.name} size={34} style={{ border: "2px solid #F7F3EE", boxSizing: "content-box" }} />
              </div>
            </article>
          );
        })}
      </section>
    </>
  );
}

async function LiveHost({ host }: { host: PersonRef }) {
  const people = await getPeopleByHandle();
  return <>Kicked off by {resolvePerson(host, people).name}</>;
}

function ChaiGlass() {
  return (
    <svg className={s.cup} aria-hidden="true" width="120" height="150" viewBox="0 0 120 150">
      <g fill="none" stroke="#FDBA74" strokeWidth="3" strokeLinecap="round">
        <path className={s.st} d="M42 50c-6-8 6-14 0-24" />
        <path className={`${s.st} ${s.st2}`} d="M60 50c-6-8 6-14 0-24" />
        <path className={`${s.st} ${s.st3}`} d="M78 50c-6-8 6-14 0-24" />
      </g>
      <g className={s.glass}>
        <path d="M28 60h64l-8 76a8 8 0 0 1-8 7H44a8 8 0 0 1-8-7z" fill="rgba(255,247,237,.12)" stroke="#FFF7ED" strokeWidth="2.5" />
        <path d="M33 80h54l-6 55a6 6 0 0 1-6 5H45a6 6 0 0 1-6-5z" fill="#C2410C" />
        <path d="M33 80h54l-1 9H34z" fill="#FDBA74" opacity=".7" />
      </g>
    </svg>
  );
}

// Basil icons, in the chai accent
const glyph = { width: 18, height: 18, color: "#FDBA74" } as const;
const CalendarGlyph = () => <CalendarIcon {...glyph} />;
const PinGlyph = () => <LocationIcon {...glyph} />;
const PersonGlyph = () => <PeopleIcon {...glyph} />;
