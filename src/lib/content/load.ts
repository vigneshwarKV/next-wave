import fs from "node:fs";
import path from "node:path";
import type { z } from "zod";
import {
  ArticleMeta,
  Charcha,
  Meetup,
  MODERATED_PROGRAMS,
  ModeratorRoster,
  type ModeratedProgram,
  Product,
  Session,
  SpotlightEpisode,
  TableTalk,
} from "./schemas";

/**
 * Synchronous loaders for content/. They run at build time (and at revalidation
 * on the server — content/ is included in the output trace in next.config.ts).
 * No "server-only" import here so scripts/check-content.ts can reuse them.
 */

export const CONTENT_DIR = path.join(process.cwd(), "content");

export class ContentError extends Error {
  constructor(
    public file: string,
    public issues: string[],
  ) {
    super(`${file}\n${issues.map((i) => `  - ${i}`).join("\n")}`);
  }
}

function formatIssues(error: z.ZodError): string[] {
  return error.issues.map((i) => `${i.path.length ? i.path.join(".") + ": " : ""}${i.message}`);
}

function readJson<S extends z.ZodType>(file: string, schema: S): z.output<S> {
  const rel = path.relative(process.cwd(), file);
  let raw: unknown;
  try {
    raw = JSON.parse(fs.readFileSync(file, "utf8"));
  } catch (e) {
    throw new ContentError(rel, [`Invalid JSON: ${(e as Error).message}`]);
  }
  const parsed = schema.safeParse(raw);
  if (!parsed.success) throw new ContentError(rel, formatIssues(parsed.error));
  return parsed.data;
}

function listDir(dir: string): string[] {
  const full = path.join(CONTENT_DIR, dir);
  if (!fs.existsSync(full)) return [];
  return fs
    .readdirSync(full)
    .filter((f) => !f.startsWith(".") && !f.startsWith("_"))
    .sort();
}

/** Drafts show up on Vercel preview deploys and locally, never in production. */
export function showDrafts() {
  return process.env.VERCEL_ENV !== "production" && process.env.NEXT_PUBLIC_HIDE_DRAFTS !== "1";
}

function collection<S extends z.ZodType>(dir: string, schema: S) {
  return listDir(dir)
    .filter((f) => f.endsWith(".json"))
    .map((f) => ({ id: f.replace(/\.json$/, ""), ...(readJson(path.join(CONTENT_DIR, dir, f), schema) as object) }) as {
      id: string;
    } & z.output<S>);
}

// ---------------------------------------------------------------------------
// Articles
// ---------------------------------------------------------------------------
export type ArticleFormat = "mdx" | "tsx";
export type Article = ArticleMeta & { slug: string; format: ArticleFormat };

export function loadArticles({ includeDrafts = showDrafts() } = {}): Article[] {
  return listDir("articles")
    .filter((slug) => fs.statSync(path.join(CONTENT_DIR, "articles", slug)).isDirectory())
    .map((slug) => {
      const dir = path.join(CONTENT_DIR, "articles", slug);
      const meta = readJson(path.join(dir, "meta.json"), ArticleMeta);
      const hasMdx = fs.existsSync(path.join(dir, "index.mdx"));
      const hasTsx = fs.existsSync(path.join(dir, "index.tsx"));
      if (hasMdx === hasTsx) {
        throw new ContentError(path.relative(process.cwd(), dir), [
          "Add exactly one of index.mdx or index.tsx",
        ]);
      }
      return { ...meta, slug, format: (hasMdx ? "mdx" : "tsx") as ArticleFormat };
    })
    .filter((a) => includeDrafts || !a.draft)
    .sort((a, b) => b.date.localeCompare(a.date));
}

export function loadArticle(slug: string): Article | null {
  return loadArticles().find((a) => a.slug === slug) ?? null;
}

// ---------------------------------------------------------------------------
// Events & products
// ---------------------------------------------------------------------------
export const loadMeetups = () => collection("meetups", Meetup);
export const loadSpotlight = () => collection("spotlight", SpotlightEpisode);
export const loadCharchas = () => collection("chai", Charcha);
export const loadTableTalks = () => collection("table-talks", TableTalk);
export const loadSessions = () => collection("sessions", Session);
export const loadProducts = () => collection("products", Product);

/** Current moderators of a program, or null if content/moderators/<program>.json doesn't exist. */
export function loadModerators(program: ModeratedProgram): ModeratorRoster | null {
  const file = path.join(CONTENT_DIR, "moderators", `${program}.json`);
  return fs.existsSync(file) ? readJson(file, ModeratorRoster) : null;
}

export const loadAllModerators = () =>
  MODERATED_PROGRAMS.flatMap((p) => {
    const r = loadModerators(p);
    return r ? [{ program: p, ...r }] : [];
  });
