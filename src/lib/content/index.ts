import { cacheLife } from "next/cache";
import {
  loadArticles,
  loadCharchas,
  loadMeetups,
  loadProducts,
  loadSessions,
  loadSpotlight,
  loadTableTalks,
  type Article,
} from "./load";

export * from "./load";
export * from "./schemas";

type Timed = { startsAt: string };

function split<T extends Timed>(items: T[], now: number) {
  const byTime = [...items].sort((a, b) => Date.parse(a.startsAt) - Date.parse(b.startsAt));
  return {
    // Keep an event "upcoming" for 3 hours after it starts.
    upcoming: byTime.filter((e) => Date.parse(e.startsAt) + 3 * 3600_000 >= now),
    past: byTime.filter((e) => Date.parse(e.startsAt) + 3 * 3600_000 < now).reverse(),
  };
}

/**
 * Upcoming/past splits depend on the current time, so they're cached and
 * recomputed hourly instead of being frozen at build time.
 */
export async function getSchedule() {
  "use cache";
  cacheLife("hours");
  const now = Date.now();
  return {
    meetups: split(loadMeetups(), now),
    spotlight: split(loadSpotlight(), now),
    chai: split(loadCharchas(), now),
    tableTalks: split(loadTableTalks(), now),
    sessions: split(loadSessions(), now),
  };
}

export async function getArticles(kind?: Article["kind"]) {
  "use cache";
  cacheLife("hours");
  const all = loadArticles();
  return kind ? all.filter((a) => a.kind === kind) : all;
}

export async function getProducts() {
  "use cache";
  cacheLife("hours");
  return loadProducts().sort((a, b) => Number(b.featured) - Number(a.featured) || a.name.localeCompare(b.name));
}
