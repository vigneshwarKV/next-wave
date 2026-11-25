/**
 * Launch phases. A feature is live when its phase is at or below the current phase.
 * Set NEXT_PUBLIC_NEXTWAVE_PHASE (1 to 4) to open the next phase; no code change needed.
 * Safe to import from server and client code.
 */

export type Feature = "labz" | "articles" | "talks" | "meetups" | "sessions" | "build";

export const PHASES: Record<Feature, { phase: number; name: string; blurb: string }> = {
  labz: { phase: 2, name: "Labz", blurb: "Share experiments, prototypes and research, finished or not." },
  articles: { phase: 2, name: "Articles", blurb: "Long-form writing by people across KeyValue." },
  talks: { phase: 3, name: "Talks", blurb: "AI Spotlight, Chai Pe Charcha and Table Talks." },
  meetups: { phase: 3, name: "Meetups", blurb: "An evening of talks and an open mic, every month." },
  sessions: { phase: 4, name: "Sessions", blurb: "Hands-on workshops run by people who've done the thing." },
  build: { phase: 4, name: "Build a Product", blurb: "Team up across roles and ship a product together." },
};

export const CURRENT_PHASE = Math.max(1, Number(process.env.NEXT_PUBLIC_NEXTWAVE_PHASE ?? 1) || 1);

export function isLive(feature: Feature) {
  return PHASES[feature].phase <= CURRENT_PHASE;
}

/** Which feature a route belongs to (for the nav and the coming-soon pages). */
export const ROUTE_FEATURE: Record<string, Feature> = {
  "/labz": "labz",
  "/articles": "articles",
  "/spotlight": "talks",
  "/chai-pe-charcha": "talks",
  "/table-talks": "talks",
  "/sessions": "sessions",
  "/build": "build",
};
