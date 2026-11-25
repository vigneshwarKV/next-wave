import Link from "next/link";
import { ComingSoon } from "@/components/coming-soon";
import { isLive } from "@/lib/features";
import { Suspense, type CSSProperties } from "react";
import { Backdrop } from "@/components/backdrop";
import { ModeratorsBar } from "@/components/moderators-bar";
import { getSchedule } from "@/lib/content";
import { resolvePerson } from "@/lib/content/people-ref";
import type { PersonRef } from "@/lib/content/schemas";
import { formatDate, formatShortDay, formatTime } from "@/lib/format";
import { getPeopleByHandle } from "@/lib/people";
import { SITE } from "@/lib/site";
import s from "./page.module.css";

export const metadata = { title: isLive("talks") ? "Table Talks" : "Coming soon" };

const MAX_SEATS = 15;
const SEAT_COLOURS = ["#6D5BFF", "#F0508C", "#F59E0B", "#10B981"];

/** 15 seats evenly spaced around the table, starting at 12 o'clock (same maths as the design). */
function seatStyles(capacity: number): { style: CSSProperties; open: boolean }[] {
  return Array.from({ length: MAX_SEATS }, (_, i) => {
    const a = (i / MAX_SEATS) * Math.PI * 2 - Math.PI / 2;
    const left = `${(50 + 44 * Math.cos(a)).toFixed(2)}%`;
    const top = `${(50 + 44 * Math.sin(a)).toFixed(2)}%`;
    const open = i >= capacity;
    return {
      open,
      style: open ? { left, top } : { left, top, background: SEAT_COLOURS[i % 4], boxShadow: "0 0 0 4px #F5F5F7" },
    };
  });
}

export default async function TableTalksPage() {
  if (!isLive("talks")) return <ComingSoon feature="talks" />;
  const { tableTalks } = await getSchedule();
  const next = tableTalks.upcoming[0];
  const past = tableTalks.past;
  const capacity = next?.seats ?? MAX_SEATS;

  return (
    <>
      <Backdrop orbs={["#5EEAD4", "#F9A8D4"]} height={800} />

      <section className={s.section}>
        <div className={s.hero}>
          <div className="rise">
            <div className={s.eyebrow}>15 SEATS · NO MORE</div>
            <h1 className={s.title}>
              Table <em className="serif-i">Talks</em>
            </h1>
            <p className={s.lede}>
              A small room, one product, and the people who want to understand how it really works. We pull apart the
              architecture of products — ours and ones we admire — and argue about the trade-offs.
            </p>

            <div className={s.next}>
              {next ? (
                <>
                  <div className={s.nextTop}>
                    <span className={s.nextLabel}>NEXT TABLE</span>
                    <span className={`${s.scope} ${next.scope === "internal" ? s.scopeInternal : s.scopeExternal}`}>
                      {next.scope === "internal" ? "Internal" : "External"}
                    </span>
                  </div>
                  <strong className={s.nextTitle}>How {next.product} is built</strong>
                  <p className={s.nextQuestion}>{next.question}</p>
                  <span className={s.nextMeta}>
                    {formatShortDay(next.startsAt)} · {formatTime(next.startsAt)} · {next.room} · Led by{" "}
                    <Suspense fallback={resolvePerson(next.lead).name}>
                      <LeadName lead={next.lead} />
                    </Suspense>
                  </span>
                  <div className={s.nextActions}>
                    <a className={`btn btn-sm ${s.seatBtn}`} href={`/calendar/table-talks/${next.id}`}>
                      Claim a seat
                    </a>
                    <span className={s.seatCount}>{next.seats} seats</span>
                  </div>
                </>
              ) : (
                <>
                  <div className={s.nextTop}>
                    <span className={s.nextLabel}>NEXT TABLE</span>
                  </div>
                  <strong className={s.nextTitle}>Next table coming soon</strong>
                  <span className={s.nextMeta}>
                    Is there a product whose architecture you want to pull apart? Suggest it in {SITE.slackHelpChannel}.
                  </span>
                  <div className={s.nextActions}>
                    <a className={`btn btn-sm ${s.seatBtn}`} href={SITE.slackHelpUrl} target="_blank" rel="noopener noreferrer">
                      Suggest a product
                    </a>
                  </div>
                </>
              )}
            </div>
          </div>

          <div className={`rise d2 ${s.tableWrap}`}>
            <div className={s.ring}>
              <div className={s.tbl} aria-hidden="true" />
              <div className={s.orbit} aria-hidden="true">
                {seatStyles(capacity).map((seat, i) => (
                  <span key={i} className={`${s.seat} ${seat.open ? s.seatOpen : ""}`} style={seat.style} />
                ))}
              </div>
              <div className={s.center}>
                <strong>{capacity}</strong>
                <span>SEATS AT THE TABLE</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <ModeratorsBar program="table-talks" accent="#9D174D" />

      <section className={s.pastSection}>
        <div className={s.pastHead}>
          <h2>Past tables</h2>
          <span>Architecture notes from each discussion</span>
        </div>
        {past.length > 0 ? (
          <div className={s.grid}>
            {past.map((t) => {
              const internal = t.scope === "internal";
              const body = (
                <>
                  <div className={s.diagram} aria-hidden="true">
                    <span className={s.svcL} />
                    <span className={s.svcC} />
                    <span className={s.svcR} />
                    <span className={s.db} style={{ background: internal ? "#5EEAD4" : "#F9A8D4" }} />
                    <span className={s.wire} />
                  </div>
                  <div className={s.ttMeta}>
                    <span className={`${s.tag} ${internal ? s.tagInternal : s.tagExternal}`}>
                      {internal ? "Internal" : "External"}
                    </span>
                    <span>{formatDate(t.startsAt)}</span>
                  </div>
                  <strong className={s.ttTitle}>
                    {t.product} — {t.question}
                  </strong>
                  {t.notesArticle && <span className={s.ttLink}>Read the notes →</span>}
                </>
              );
              return t.notesArticle ? (
                <Link key={t.id} className={s.tt} href={`/a/${t.notesArticle}`}>
                  {body}
                </Link>
              ) : (
                <article key={t.id} className={s.tt}>
                  {body}
                </article>
              );
            })}
          </div>
        ) : (
          <p className={s.empty}>Notes from the first table will land here.</p>
        )}
      </section>
    </>
  );
}

async function LeadName({ lead }: { lead: PersonRef }) {
  const people = await getPeopleByHandle();
  return resolvePerson(lead, people).name;
}
