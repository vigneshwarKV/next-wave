import { Suspense } from "react";
import { ComingSoon } from "@/components/coming-soon";
import { isLive } from "@/lib/features";
import { Avatar } from "@/components/avatar";
import { Backdrop } from "@/components/backdrop";
import { ModeratorsBar } from "@/components/moderators-bar";
import { getSchedule } from "@/lib/content";
import { initials, resolvePerson, type ResolvedPerson } from "@/lib/content/people-ref";
import type { PersonRef } from "@/lib/content/schemas";
import { formatDate, formatShortDay, formatTime } from "@/lib/format";
import { getPeopleByHandle } from "@/lib/people";
import { SITE } from "@/lib/site";
import s from "./page.module.css";
import { PlaySolidIcon } from "@/components/icons";

export const metadata = { title: isLive("talks") ? "AI Spotlight" : "Coming soon" };

/** Recording thumbnails cycle through these, as in the design. */
const THUMBS = [
  "linear-gradient(120deg,#2E1065 0%,#120D1F 60%)",
  "linear-gradient(120deg,#1E1B4B 0%,#0B1020 60%)",
  "linear-gradient(120deg,#4A044E 0%,#140A1A 60%)",
  "linear-gradient(120deg,#172554 0%,#0A0F1E 60%)",
  "linear-gradient(120deg,#3B0764 0%,#120D1F 60%)",
  "linear-gradient(120deg,#083344 0%,#0A1418 60%)",
];

type Episode = Awaited<ReturnType<typeof getSchedule>>["spotlight"]["past"][number];

const ep = (n: number) => String(n).padStart(2, "0");

export default async function SpotlightPage() {
  if (!isLive("talks")) return <ComingSoon feature="talks" />;
  const { spotlight } = await getSchedule();
  const next = spotlight.upcoming[0];
  const past = spotlight.past;

  return (
    <>
      <Backdrop orbs={["#A78BFA", "#F472B6"]} height={800} />

      <section className={s.section}>
        <div className={`rise ${s.hero}`}>
          <span className={s.chip}>
            <span className={s.onair} aria-hidden="true" />
            WEEKLY · 30 MIN · ONLINE
          </span>
          <h1 className={s.title}>
            AI Spot<em className="serif-i">light</em>
          </h1>
          <p className={s.lede}>One speaker, one AI topic, live Q&amp;A. Every session is recorded.</p>
        </div>

        <div className={`rise d2 ${s.upnext}`}>
          <div className={s.beamWrap} aria-hidden="true">
            <div className={s.beam} />
          </div>
          {next ? (
            <div className={s.next}>
              <div className={s.nextMain}>
                <div className={s.kicker}>
                  <span>UP NEXT · EP {ep(next.episode)}</span>
                  <Eq />
                </div>
                <h2 className={s.topic}>{next.topic}</h2>
                {next.outcome && <p className={s.outcome}>{next.outcome}</p>}
                <Suspense fallback={<Speaker person={resolvePerson(next.speaker)} />}>
                  <LiveSpeaker speaker={next.speaker} />
                </Suspense>
              </div>
              <div className={s.when}>
                <span className={s.whenLabel}>WHEN</span>
                <span className={s.whenDay}>{formatShortDay(next.startsAt)}</span>
                <span className={s.whenMeta}>
                  {formatTime(next.startsAt)} · {next.durationMinutes} min · {next.platform}
                </span>
                <a
                  className={`btn btn-sm ${s.joinBtn}`}
                  href={next.joinUrl ?? `/calendar/spotlight/${next.id}`}
                  {...(next.joinUrl ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                >
                  Join the call
                </a>
                <a className={`btn btn-sm ${s.calBtn}`} href={`/calendar/spotlight/${next.id}`}>
                  Add to calendar
                </a>
              </div>
            </div>
          ) : (
            <div className={s.next}>
              <div className={s.nextMain}>
                <div className={s.kicker}>
                  <span>UP NEXT</span>
                  <Eq />
                </div>
                <h2 className={s.topic}>Next episode coming soon</h2>
                <p className={s.outcome}>
                  Got something you&apos;ve learned about AI lately? Thirty minutes is all it takes — say hi in{" "}
                  {SITE.slackHelpChannel} and we&apos;ll put you on the schedule.
                </p>
              </div>
              <div className={s.when}>
                <span className={s.whenLabel}>WHEN</span>
                <span className={s.whenDay}>Every week</span>
                <span className={s.whenMeta}>30 min · online</span>
                <a className={`btn btn-sm ${s.joinBtn}`} href={SITE.slackHelpUrl} target="_blank" rel="noopener noreferrer">
                  Suggest a topic
                </a>
              </div>
            </div>
          )}
        </div>
      </section>

      <ModeratorsBar program="spotlight" accent="#7C3AED" />

      <section className={s.recSection}>
        <div className={s.recHead}>
          <h2>Recordings</h2>
          {past.length > 0 && (
            <span>
              {past.length} episode{past.length === 1 ? "" : "s"}
            </span>
          )}
        </div>
        {past.length > 0 ? (
          <Suspense fallback={<Recordings past={past} />}>
            <LiveRecordings past={past} />
          </Suspense>
        ) : (
          <p className={s.empty}>Recordings show up here after the first episode airs.</p>
        )}
      </section>
    </>
  );
}

function Eq() {
  return (
    <span className={s.eq} aria-hidden="true">
      <span />
      <span />
      <span />
      <span />
      <span />
    </span>
  );
}

function Speaker({ person }: { person: ResolvedPerson }) {
  return (
    <div className={s.speaker}>
      {person.avatarUrl ? (
        <Avatar name={person.name} src={person.avatarUrl} size={56} style={{ boxShadow: "0 0 0 2px #120D1F, 0 0 0 4px #A78BFA" }} />
      ) : (
        <span className={s.speakerInitials} aria-hidden="true">
          {initials(person.name)}
        </span>
      )}
      <span className={s.speakerText}>
        <strong>{person.name}</strong>
        <span>Speaker</span>
      </span>
    </div>
  );
}

async function LiveRecordings({ past }: { past: Episode[] }) {
  const people = await getPeopleByHandle();
  return <Recordings past={past} people={people} />;
}

/** Recording cards: dark thumbnail, speaker photo fading in from the right, title, play on hover. */
function Recordings({ past, people }: { past: Episode[]; people?: Awaited<ReturnType<typeof getPeopleByHandle>> }) {
  return (
    <div className={s.grid}>
      {past.map((e, i) => {
        const speaker = resolvePerson(e.speaker, people);
        const body = (
          <>
            <div className={s.th} style={{ background: THUMBS[i % THUMBS.length] }}>
              <span className={s.thgrid} aria-hidden="true" />
              {speaker.avatarUrl ? (
                // eslint-disable-next-line @next/next/no-img-element -- remote profile photo
                <img className={s.thp} src={speaker.avatarUrl.replace(/=s\d+(-c)?$/, "=s400-c")} alt="" referrerPolicy="no-referrer" />
              ) : (
                <span className={s.thInit} aria-hidden="true">
                  {initials(speaker.name)}
                </span>
              )}
              <span className={s.tht} aria-hidden="true">
                {e.topic}
              </span>
              <span className={s.ep}>EP {ep(e.episode)}</span>
              {e.recordingLength && <span className={s.len}>{e.recordingLength}</span>}
              {e.recordingUrl ? (
                <span className={s.play} aria-hidden="true">
                  <PlaySolidIcon width={20} height={20} color="#14141B" />
                </span>
              ) : (
                <span className={s.soon}>RECORDING SOON</span>
              )}
            </div>
            <div className={s.vidText}>
              <strong>{e.topic}</strong>
              <span>
                {speaker.name} · {formatDate(e.startsAt)}
              </span>
            </div>
          </>
        );
        return e.recordingUrl ? (
          <a key={e.id} className={s.vid} href={e.recordingUrl} target="_blank" rel="noopener noreferrer">
            {body}
          </a>
        ) : (
          <div key={e.id} className={s.vid}>
            {body}
          </div>
        );
      })}
    </div>
  );
}

async function LiveSpeaker({ speaker }: { speaker: PersonRef }) {
  const people = await getPeopleByHandle();
  return <Speaker person={resolvePerson(speaker, people)} />;
}
