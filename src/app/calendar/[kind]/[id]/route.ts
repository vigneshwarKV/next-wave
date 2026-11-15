import { loadCharchas, loadMeetups, loadSessions, loadSpotlight, loadTableTalks } from "@/lib/content/load";
import { SITE } from "@/lib/site";

/**
 * "Add to calendar" — returns an .ics file for an event in content/.
 *   /calendar/meetups/01  /calendar/spotlight/13  /calendar/chai/05
 *   /calendar/table-talks/<id>  /calendar/sessions/<id>
 */
type Ev = { title: string; startsAt: string; minutes: number; location: string; description: string };

function find(kind: string, id: string): Ev | null | undefined {
  switch (kind) {
    case "meetups": {
      const m = loadMeetups().find((x) => x.id === id);
      return m && { title: `${SITE.name} Meetup №${String(m.number).padStart(2, "0")}`, startsAt: m.startsAt, minutes: 150, location: m.venue, description: m.agenda.map((a) => `${a.time} ${a.title}`).join("\n") };
    }
    case "spotlight": {
      const e = loadSpotlight().find((x) => x.id === id);
      return e && { title: `AI Spotlight · ${e.topic}`, startsAt: e.startsAt, minutes: e.durationMinutes, location: e.joinUrl ?? e.platform, description: e.outcome ?? "" };
    }
    case "chai": {
      const c = loadCharchas().find((x) => x.id === id);
      return c && { title: `Chai Pe Charcha · ${c.topic}`, startsAt: c.startsAt, minutes: 45, location: c.place, description: c.summary ?? "" };
    }
    case "table-talks": {
      const t = loadTableTalks().find((x) => x.id === id);
      return t && { title: `Table Talks · ${t.question}`, startsAt: t.startsAt, minutes: 90, location: t.room, description: `How ${t.product} is built` };
    }
    case "sessions": {
      const s = loadSessions().find((x) => x.id === id);
      return s && { title: `Workshop · ${s.title}`, startsAt: s.startsAt, minutes: Math.round(s.hours * 60), location: s.format, description: s.outcome };
    }
  }
  return null;
}

const stamp = (d: Date) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
const esc = (s: string) => s.replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/([,;])/g, "\\$1");

export async function GET(_req: Request, ctx: RouteContext<"/calendar/[kind]/[id]">) {
  const { kind, id } = await ctx.params;
  const ev = find(kind, id);
  if (!ev) return new Response("Not found", { status: 404 });

  const start = new Date(ev.startsAt);
  const end = new Date(start.getTime() + ev.minutes * 60_000);
  const ics = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    `PRODID:-//${SITE.name}//EN`,
    "BEGIN:VEVENT",
    `UID:${kind}-${id}@nextwave`,
    `DTSTAMP:${stamp(start)}`,
    `DTSTART:${stamp(start)}`,
    `DTEND:${stamp(end)}`,
    `SUMMARY:${esc(ev.title)}`,
    `LOCATION:${esc(ev.location)}`,
    `DESCRIPTION:${esc(ev.description)}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");

  return new Response(ics, {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": `attachment; filename="${kind}-${id}.ics"`,
    },
  });
}
