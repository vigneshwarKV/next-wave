import { z } from "zod";

/**
 * Schemas for everything under content/. Contributors edit these files via PRs;
 * `pnpm content:check` validates them in CI. Keep error messages human-friendly.
 */

/** A person's handle = their KeyValue email before the @, e.g. "karthik.raman". */
export const Handle = z
  .string()
  .regex(/^[a-z0-9][a-z0-9.-]*$/, "Use your KeyValue email before the @, in lower case (e.g. karthik.raman)");

/** Either a KeyValue handle, or a guest described by name (and optional role). */
export const PersonRef = z.union([
  Handle,
  z.object({
    name: z.string().min(1),
    role: z.string().optional(),
    handle: Handle.optional(),
  }),
]);
export type PersonRef = z.infer<typeof PersonRef>;

const IsoDate = z.iso.date({ message: "Use YYYY-MM-DD" });
const IsoDateTime = z.iso.datetime({
  offset: true,
  message: "Use an ISO date-time with timezone, e.g. 2026-11-28T16:30:00+05:30",
});
const Slug = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lower-case words separated by dashes");
const Url = z.url();

// ---------------------------------------------------------------------------
// Articles & Labz posts — content/articles/<slug>/{meta.json, index.mdx|index.tsx}
// ---------------------------------------------------------------------------
export const LABZ_TYPES = ["prototype", "research", "teardown", "tool"] as const;
export const LABZ_STATUS = ["in-progress", "done", "shelved"] as const;

/** Article authors carry their display name so public share pages don't need the people directory. */
export const Author = z
  .object({
    handle: Handle,
    name: z.string().min(1),
    role: z.string().optional(),
  })
  .strict();
export type Author = z.infer<typeof Author>;

export const ArticleMeta = z
  .object({
    title: z.string().min(3).max(120),
    summary: z.string().min(10).max(280),
    authors: z.array(Author).min(1, "Add at least one author"),
    date: IsoDate,
    kind: z.enum(["article", "labz"]).default("article"),
    labz: z
      .object({
        type: z.enum(LABZ_TYPES),
        status: z.enum(LABZ_STATUS).default("done"),
      })
      .optional(),
    tags: z.array(z.string()).default([]),
    /** Accent colour used on cards and the share image. */
    accent: z
      .string()
      .regex(/^#[0-9a-fA-F]{6}$/)
      .optional(),
    readingMinutes: z.number().int().positive().optional(),
    /**
     * "standard": we render the title, authors and date, then your post in our article typography.
     * "full": we render only a slim NextWave bar; your component owns the whole page design.
     */
    layout: z.enum(["standard", "full"]).default("standard"),
    draft: z.boolean().default(false),
  })
  .strict()
  .refine((m) => m.kind !== "labz" || m.labz, {
    message: 'Labz posts need a "labz": { "type": ... } block',
    path: ["labz"],
  });
export type ArticleMeta = z.infer<typeof ArticleMeta>;

// ---------------------------------------------------------------------------
// Meetups — content/meetups/<id>.json
// ---------------------------------------------------------------------------
export const Meetup = z
  .object({
    number: z.number().int().positive(),
    title: z.string().optional(),
    startsAt: IsoDateTime,
    venue: z.string(),
    agenda: z
      .array(
        z
          .object({
            time: z.string().regex(/^\d{1,2}:\d{2}$/, "Use H:MM, e.g. 5:30"),
            title: z.string(),
            speaker: PersonRef.optional(),
            note: z.string().optional(),
            kind: z.enum(["talk", "demo", "guest", "break"]).default("break"),
          })
          .strict(),
      )
      .min(1),
    rsvpUrl: Url.optional(),
    recapArticle: Slug.optional(),
  })
  .strict();
export type Meetup = z.infer<typeof Meetup>;

// ---------------------------------------------------------------------------
// AI Spotlight — content/spotlight/<episode>.json
// ---------------------------------------------------------------------------
export const SpotlightEpisode = z
  .object({
    episode: z.number().int().positive(),
    topic: z.string(),
    outcome: z.string().optional(),
    speaker: PersonRef,
    startsAt: IsoDateTime,
    durationMinutes: z.number().int().positive().default(30),
    platform: z.string().default("Google Meet"),
    joinUrl: Url.optional(),
    recordingUrl: Url.optional(),
    recordingLength: z
      .string()
      .regex(/^\d{1,2}:\d{2}$/)
      .optional(),
  })
  .strict();
export type SpotlightEpisode = z.infer<typeof SpotlightEpisode>;

// ---------------------------------------------------------------------------
// Chai Pe Charcha — content/chai/<number>.json
// ---------------------------------------------------------------------------
export const Charcha = z
  .object({
    number: z.number().int().positive(),
    topic: z.string(),
    startsAt: IsoDateTime,
    place: z.string(),
    host: PersonRef,
    summary: z.string().optional(),
    writeupArticle: Slug.optional(),
    relatedUrl: Url.optional(),
  })
  .strict();
export type Charcha = z.infer<typeof Charcha>;

// ---------------------------------------------------------------------------
// Table Talks — content/table-talks/<id>.json
// ---------------------------------------------------------------------------
export const TableTalk = z
  .object({
    product: z.string(),
    question: z.string(),
    scope: z.enum(["internal", "external"]),
    lead: PersonRef,
    startsAt: IsoDateTime,
    room: z.string(),
    seats: z.number().int().positive().max(15).default(15),
    notesArticle: Slug.optional(),
  })
  .strict();
export type TableTalk = z.infer<typeof TableTalk>;

// ---------------------------------------------------------------------------
// Sessions & workshops — content/sessions/<id>.json
// ---------------------------------------------------------------------------
export const Session = z
  .object({
    title: z.string(),
    facilitator: PersonRef,
    outcome: z.string(),
    level: z.enum(["beginner", "intermediate", "advanced"]),
    startsAt: IsoDateTime,
    hours: z.number().positive(),
    format: z.enum(["in person", "online", "hybrid"]).default("in person"),
    seats: z.number().int().positive(),
    slidesUrl: Url.optional(),
    repoUrl: Url.optional(),
  })
  .strict();
export type Session = z.infer<typeof Session>;

// ---------------------------------------------------------------------------
// Build a Product — content/products/<slug>.json
// ---------------------------------------------------------------------------
export const Product = z
  .object({
    name: z.string(),
    problem: z.string(),
    description: z.string().optional(),
    squad: z.array(z.object({ handle: Handle, role: z.string() }).strict()).min(1),
    stack: z.array(z.string()).default([]),
    status: z.enum(["in-progress", "live", "shelved"]),
    builtInWeeks: z.number().int().positive().optional(),
    featured: z.boolean().default(false),
    url: Url.optional(),
    storyArticle: Slug.optional(),
  })
  .strict();
export type Product = z.infer<typeof Product>;

// ---------------------------------------------------------------------------
// Moderators — content/moderators/<program>.json (current roster per program)
// ---------------------------------------------------------------------------
export const MODERATED_PROGRAMS = ["spotlight", "chai", "table-talks"] as const;
export type ModeratedProgram = (typeof MODERATED_PROGRAMS)[number];

export const ModeratorRoster = z
  .object({
    from: IsoDate,
    to: IsoDate,
    rotation: z.string().default("rotates quarterly"),
    moderators: z
      .array(z.object({ handle: Handle, lead: z.boolean().default(false) }).strict())
      .min(1, "Add at least one moderator"),
  })
  .strict()
  .refine((r) => r.from <= r.to, { message: '"from" must be before "to"', path: ["to"] });
export type ModeratorRoster = z.infer<typeof ModeratorRoster>;
