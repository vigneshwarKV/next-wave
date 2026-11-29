import { Suspense } from "react";
import { Avatar } from "@/components/avatar";
import type { Meetup } from "@/lib/content";
import { resolvePerson } from "@/lib/content/people-ref";
import { dateParts, formatLongDay, formatShortDay, formatTime } from "@/lib/format";
import { getPeopleByHandle } from "@/lib/people";
import { SITE } from "@/lib/site";
import styles from "../home.module.css";
import { Countdown } from "./countdown";

type UpcomingMeetup = Meetup & { id: string };
type AgendaItem = Meetup["agenda"][number];

const TAGS: Record<AgendaItem["kind"], { label: string; bg: string; fg: string; ring: string }> = {
  talk: { label: "TALK", bg: "rgba(139,123,255,.2)", fg: "#C4B5FD", ring: "#6D5BFF" },
  demo: { label: "LIVE DEMO", bg: "rgba(255,111,168,.2)", fg: "#FFB3CB", ring: "#F0508C" },
  guest: { label: "GUEST", bg: "rgba(255,181,71,.2)", fg: "#FFD08A", ring: "#FFB547" },
  break: { label: "TALK", bg: "rgba(139,123,255,.2)", fg: "#C4B5FD", ring: "#6D5BFF" },
};

const meetupNo = (n: number) => String(n).padStart(2, "0");

function PosterTitle({ number }: { number?: number }) {
  return (
    <h3 className={styles.posterTitle}>
      {SITE.name.toUpperCase()}
      <br />
      <span className={styles.posterMeetup}>Meetup</span>
      {number !== undefined && (
        <>
          {" "}
          <span className={styles.posterNo}>№{meetupNo(number)}</span>
        </>
      )}
    </h3>
  );
}

function Backdrop() {
  return (
    <>
      <div className={styles.sphere} aria-hidden="true" />
      <div className={styles.halftone} aria-hidden="true" />
    </>
  );
}

type PeopleMap = Parameters<typeof resolvePerson>[1];

function Lineup({ items, people }: { items: AgendaItem[]; people?: PeopleMap }) {
  return (
    <div className={styles.lineup}>
      {items.map((item, i) => {
        const who = resolvePerson(item.speaker!, people);
        const tag = TAGS[item.kind];
        return (
          <div className={styles.lu} key={`${item.time}-${i}`}>
            <span className={styles.luAv}>
              <Avatar name={who.name} src={who.avatarUrl} size={64} style={{ boxShadow: `0 0 0 3px ${tag.ring}` }} />
            </span>
            <span style={{ display: "flex", flexDirection: "column", gap: 4, minWidth: 0 }}>
              <strong className={styles.luTitle}>{item.title}</strong>
              <span style={{ fontSize: "var(--t-small)", color: "#B4B2C4" }}>
                {who.name}
                {who.role ? ` · ${who.role}` : ""}
              </span>
            </span>
            <span className={styles.luTag} style={{ background: tag.bg, color: tag.fg }}>
              {tag.label}
            </span>
          </div>
        );
      })}
    </div>
  );
}

async function LineupWithPeople({ items }: { items: AgendaItem[] }) {
  const people = await getPeopleByHandle();
  return <Lineup items={items} people={people} />;
}

export function NextMeetup({ meetup }: { meetup: UpcomingMeetup | undefined }) {
  if (!meetup) return <NoMeetup />;

  const talks = meetup.agenda.filter((a) => a.speaker);
  const { dd_mm } = dateParts(meetup.startsAt);
  const weekday = formatShortDay(meetup.startsAt).split(/[\s,]/)[0].toUpperCase();
  const time = formatTime(meetup.startsAt);
  const calendarHref = `/calendar/meetups/${meetup.id}`;

  return (
    <div className={styles.meet}>
      <div className={styles.tilt}>
        <article className={styles.poster} aria-label={`${SITE.name} Meetup ${meetupNo(meetup.number)} poster`}>
          <Backdrop />
          <PosterTitle number={meetup.number} />
          {meetup.title && <p className={styles.posterSub}>{meetup.title}</p>}

          {talks.length > 0 ? (
            <Suspense fallback={<Lineup items={talks} />}>
              <LineupWithPeople items={talks} />
            </Suspense>
          ) : (
            <div className={styles.lineup} />
          )}

          <div className={styles.posterFoot}>
            <span className={styles.bigDate}>{dd_mm}</span>
            <span className={styles.posterMeta}>
              <span>
                {weekday} · {time} IST
              </span>
              <span style={{ color: "#B4B2C4" }}>{meetup.venue.toUpperCase()}</span>
            </span>
          </div>
        </article>
      </div>

      <aside className={styles.side} aria-label="Meetup details">
        <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          <strong style={{ font: "var(--t-h4)", letterSpacing: "-0.02em" }}>{formatLongDay(meetup.startsAt)}</strong>
          <span style={{ fontSize: "var(--t-body)", color: "var(--ink-3)" }}>
            {time} · {meetup.venue}
          </span>
        </div>
        <Countdown target={meetup.startsAt} />
        <div>
          <div style={{ font: "600 var(--t-body) var(--f-sans)", color: "var(--ink)", marginBottom: 4 }}>Agenda</div>
          {meetup.agenda.map((g, i) => {
            const who = g.speaker ? resolvePerson(g.speaker) : null;
            const sub = who ? (g.kind === "guest" && who.role ? `${who.name}, ${who.role}` : who.name) : g.note;
            return (
              <div className={styles.ag} key={`${g.time}-${i}`}>
                <span className={styles.agTime}>{g.time}</span>
                <span style={{ display: "flex", flexDirection: "column", gap: 3 }}>
                  <strong className={styles.agTitle}>{g.title}</strong>
                  {sub && <span className={styles.agSub}>{sub}</span>}
                </span>
              </div>
            );
          })}
        </div>
        <div className={styles.sideActions}>
          <a href={meetup.rsvpUrl ?? calendarHref} className="btn gbtn" style={{ flex: "1 1 160px" }}>
            RSVP
          </a>
          <a href={calendarHref} className="btn btn-ghost" style={{ flex: "1 1 140px" }}>
            Add to calendar
          </a>
        </div>
      </aside>
    </div>
  );
}

function NoMeetup() {
  return (
    <div className={styles.tilt}>
      <article className={`${styles.poster} ${styles.posterEmpty}`} aria-label="Next meetup">
        <Backdrop />
        <PosterTitle />
        <p className={styles.posterSub} style={{ fontSize: 20, color: "#E6E4F0", maxWidth: 520 }}>
          Next meetup is being planned. Want to give a talk or a demo? Say hi in {SITE.slackHelpChannel}.
        </p>
        <div className={styles.posterFoot} style={{ marginTop: "auto" }}>
          <span className={styles.bigDate}>soon</span>
          <a href={SITE.slackHelpUrl} className="btn gbtn">
            Pitch a talk
          </a>
        </div>
      </article>
    </div>
  );
}
