import { cacheLife } from "next/cache";
import { isLive, type Feature } from "@/lib/features";
import {
  loadArticles,
  loadCharchas,
  loadMeetups,
  loadProducts,
  loadSessions,
  loadSpotlight,
  loadTableTalks,
} from "@/lib/content/load";
import { refHandle } from "@/lib/content/people-ref";
import { formatDate, formatMonthYear } from "@/lib/format";

/**
 * What someone has done, collected from content/ by handle. Display only —
 * tiers and badges are managed by admins in Supabase.
 */
export type ProgramKey = "meetup" | "spotlight" | "chai" | "table" | "sessions" | "article" | "labz";

export type ContributionItem = {
  program: ProgramKey;
  programLabel: string;
  title: string;
  meta: string;
  href: string;
  cta?: string;
  sortKey: string;
};

export type Contributions = {
  talks: ContributionItem[];
  articles: ContributionItem[];
  events: ContributionItem[];
  products: { slug: string; name: string; problem: string; role: string; href: string }[];
};

const desc = (a: ContributionItem, b: ContributionItem) => b.sortKey.localeCompare(a.sortKey);

/** Which launch phase each kind of contribution belongs to: profiles show only what's live. */
const PROGRAM_FEATURE: Record<ProgramKey, Feature> = {
  meetup: "meetups",
  spotlight: "talks",
  chai: "talks",
  table: "talks",
  sessions: "sessions",
  article: "articles",
  labz: "labz",
};
const live = (item: ContributionItem) => isLive(PROGRAM_FEATURE[item.program]);

export async function getContributions(handle: string): Promise<Contributions> {
  "use cache";
  cacheLife("hours");

  const talks: ContributionItem[] = [];
  for (const m of loadMeetups()) {
    for (const item of m.agenda) {
      if (item.speaker && refHandle(item.speaker) === handle) {
        talks.push({
          program: "meetup",
          programLabel: "Meetup",
          title: item.title,
          meta: `Meetup №${String(m.number).padStart(2, "0")} · ${formatMonthYear(m.startsAt)}`,
          href: "/#meetup",
          sortKey: m.startsAt,
        });
      }
    }
  }
  for (const e of loadSpotlight()) {
    if (refHandle(e.speaker) === handle) {
      talks.push({
        program: "spotlight",
        programLabel: "AI Spotlight",
        title: e.topic,
        meta: `Episode ${e.episode} · ${formatMonthYear(e.startsAt)}`,
        href: e.recordingUrl ?? "/spotlight",
        cta: e.recordingUrl ? "Watch" : "View",
        sortKey: e.startsAt,
      });
    }
  }

  const events: ContributionItem[] = [];
  for (const c of loadCharchas()) {
    if (refHandle(c.host) === handle) {
      events.push({
        program: "chai",
        programLabel: "Chai Pe Charcha",
        title: c.topic,
        meta: `Charcha #${String(c.number).padStart(2, "0")} · ${formatMonthYear(c.startsAt)}`,
        href: c.writeupArticle ? `/a/${c.writeupArticle}` : "/chai-pe-charcha",
        cta: c.writeupArticle ? "Read recap" : "View",
        sortKey: c.startsAt,
      });
    }
  }
  for (const t of loadTableTalks()) {
    if (refHandle(t.lead) === handle) {
      events.push({
        program: "table",
        programLabel: "Table Talks",
        title: t.question,
        meta: `${formatMonthYear(t.startsAt)} · ${t.seats} seats`,
        href: t.notesArticle ? `/a/${t.notesArticle}` : "/table-talks",
        cta: t.notesArticle ? "Read notes" : "View",
        sortKey: t.startsAt,
      });
    }
  }
  for (const s of loadSessions()) {
    if (refHandle(s.facilitator) === handle) {
      events.push({
        program: "sessions",
        programLabel: "Sessions",
        title: s.title,
        meta: `Workshop · ${formatMonthYear(s.startsAt)}`,
        href: s.slidesUrl ?? "/sessions",
        cta: s.slidesUrl ? "Slides" : "View",
        sortKey: s.startsAt,
      });
    }
  }

  const articles: ContributionItem[] = loadArticles()
    .filter((a) => a.authors.some((x) => x.handle === handle))
    .map((a) => ({
      program: a.kind,
      programLabel: a.kind === "labz" ? "Labz" : "Article",
      title: a.title,
      meta:
        a.kind === "labz"
          ? `${a.labz ? a.labz.type[0].toUpperCase() + a.labz.type.slice(1) : "Experiment"} · ${formatMonthYear(a.date)}`
          : `${a.readingMinutes ? `${a.readingMinutes} min read · ` : ""}${formatDate(a.date)}`,
      href: `/a/${a.slug}`,
      sortKey: a.date,
    }));

  const products = loadProducts()
    .flatMap((p) => {
      const member = p.squad.find((s) => s.handle === handle);
      return member ? [{ slug: p.id, name: p.name, problem: p.description ?? p.problem, role: member.role, href: `/build#${p.id}` }] : [];
    });

  return {
    talks: talks.filter(live).sort(desc),
    articles: articles.filter(live).sort(desc),
    events: events.filter(live).sort(desc),
    products: isLive("build") ? products : [],
  };
}
