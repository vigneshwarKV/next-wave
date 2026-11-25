import { Suspense } from "react";
import { ComingSoon } from "@/components/coming-soon";
import { isLive } from "@/lib/features";
import { Backdrop } from "@/components/backdrop";
import { getSchedule } from "@/lib/content";
import { resolvePerson } from "@/lib/content/people-ref";
import type { PersonRef } from "@/lib/content/schemas";
import { dateParts, formatDate } from "@/lib/format";
import { getPeopleByHandle } from "@/lib/people";
import { SITE } from "@/lib/site";
import s from "./page.module.css";

export const metadata = { title: isLive("sessions") ? "Sessions & workshops" : "Coming soon" };

const LEVEL_LABEL = { beginner: "Beginner", intermediate: "Intermediate", advanced: "Advanced" } as const;

const hrs = (h: number) => `${h} ${h === 1 ? "hr" : "hrs"}`;

export default async function SessionsPage() {
  if (!isLive("sessions")) return <ComingSoon feature="sessions" />;
  const { sessions } = await getSchedule();
  const { upcoming, past } = sessions;

  return (
    <>
      <Backdrop orbs={["#7DD3FC", "#818CF8"]} height={800} />

      <section className={s.section}>
        <div className="rise">
          <div className={s.eyebrow}>LAPTOPS OPEN</div>
          <h1 className={s.title}>
            Sessions &amp; <em className="serif-i">workshops</em>
          </h1>
          <p className={s.lede}>
            Hands-on sessions run by people who&apos;ve done the thing. Come with a laptop, leave with something
            working.
          </p>
        </div>

        <h2 className={s.h2}>Coming up</h2>
        {upcoming.length > 0 ? (
          <div className={s.list}>
            {upcoming.map((w) => {
              const { mon, day } = dateParts(w.startsAt);
              return (
                <article key={w.id} className={s.ws}>
                  <div className={s.date}>
                    <span>{mon}</span>
                    <strong>{day}</strong>
                  </div>
                  <div className={s.body}>
                    <div className={s.tags}>
                      <span className={`${s.tag} ${s[w.level]}`}>{LEVEL_LABEL[w.level]}</span>
                      <span className={`${s.tag} ${s.meta}`}>
                        {hrs(w.hours)} · {w.format}
                      </span>
                    </div>
                    <h3>{w.title}</h3>
                    <p>
                      Led by{" "}
                      <Suspense fallback={resolvePerson(w.facilitator).name}>
                        <FacilitatorName person={w.facilitator} />
                      </Suspense>{" "}
                      · {w.outcome}
                    </p>
                  </div>
                  <div className={s.seats}>
                    <div className={s.seatsHead}>
                      <span>Seats</span>
                      <span>{w.seats} seats</span>
                    </div>
                    <div className={s.track} aria-hidden="true">
                      <div className={s.bar} />
                    </div>
                    <a className={`btn btn-sm ${s.reserve}`} href={`/calendar/sessions/${w.id}`}>
                      Reserve a seat
                    </a>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <p className={s.empty}>
            The next workshop is being planned. Want to run one, or learn something specific? Say so in{" "}
            <a href={SITE.slackHelpUrl} target="_blank" rel="noopener noreferrer">
              {SITE.slackHelpChannel}
            </a>
            .
          </p>
        )}
      </section>

      <section className={s.pastSection}>
        <h2 className={s.h2}>Past sessions</h2>
        {past.length > 0 ? (
          <div className={s.past}>
            {past.map((p) => (
              <div key={p.id} className={s.card}>
                <span>{formatDate(p.startsAt)}</span>
                <strong>{p.title}</strong>
                {(p.slidesUrl || p.repoUrl) && (
                  <span className={s.cardLinks}>
                    {p.slidesUrl && (
                      <a href={p.slidesUrl} target="_blank" rel="noopener noreferrer">
                        Slides ↗
                      </a>
                    )}
                    {p.repoUrl && (
                      <a href={p.repoUrl} target="_blank" rel="noopener noreferrer">
                        Repo ↗
                      </a>
                    )}
                  </span>
                )}
              </div>
            ))}
          </div>
        ) : (
          <p className={s.empty}>Slides and repos from past sessions will collect here.</p>
        )}
      </section>
    </>
  );
}

async function FacilitatorName({ person }: { person: PersonRef }) {
  const people = await getPeopleByHandle();
  return resolvePerson(person, people).name;
}
