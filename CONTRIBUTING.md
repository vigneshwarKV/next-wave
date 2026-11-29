# Contributing to NextWave

Everything on NextWave (articles, Labz posts, events, products) is published through pull requests to this repo.
Because your post is code, you can design it however you like. A maintainer reviews every PR before it goes live.

**Your handle** is your KeyValue email before the `@`: `karthik.raman@keyvalue.systems` → `karthik.raman`.
Your profile, tier (Member / Contributor / Elite) and badges are managed by the NextWave admins, not in this repo.

---

## 1. Set up (once)

```bash
git clone <this repo> && cd next-wave
docker compose up -d         # app + local Supabase → http://localhost:3000
```

Sign in with the dev email login on `/signin` (any `@keyvalue.systems` address; the link arrives at
http://localhost:54324). Prefer no Docker? `pnpm install && pnpm dev`: public article pages (`/a/<slug>`)
work without Supabase or signing in. For `pnpm check` and `pnpm content:check` you need `pnpm install` locally.

## 2. Write an article or Labz post

```bash
cp -r content/articles/_template content/articles/my-post-slug
```

The folder name is the URL: `content/articles/my-post-slug/` is published at **`/a/my-post-slug`**, a public page
you can share on LinkedIn (no sign-in needed, with a generated preview image).

Each post folder has:

| File | What it is |
| --- | --- |
| `meta.json` | Title, summary (also the LinkedIn preview text), authors, date, kind, and an optional accent colour |
| `index.mdx` **or** `index.tsx` | The post itself (pick one) |
| anything else | Images, components and CSS your post imports |

### `meta.json`

```json
{
  "title": "What we learned building BatNav in six weeks",
  "summary": "One or two sentences. Shown on cards and in link previews.",
  "authors": [{ "handle": "karthik.raman", "name": "Karthik Raman", "role": "Staff Engineer" }],
  "date": "2026-10-20",
  "kind": "article",
  "tags": ["batnav"],
  "accent": "#6D5BFF",
  "readingMinutes": 8,
  "layout": "standard",
  "draft": true
}
```

- **Labz posts** set `"kind": "labz"` and add `"labz": { "type": "prototype" | "research" | "teardown" | "tool", "status": "in-progress" | "done" | "shelved" }`.
- **`"draft": true`** keeps the post off production but visible on your PR's preview link. Flip it to `false` when it's ready.
- **`"layout"`**: `"standard"` renders our title, byline and article typography around your post. `"full"` gives your
  component the whole page, below a slim NextWave bar.

### Option A: `index.mdx` (Markdown with components)

Write Markdown. Headings, lists, tables, code blocks and links are styled for you. Import your own components or images from your folder:

```mdx
import { Chart } from "./chart";
import diagram from "./diagram.png";

## How it works

<img src={diagram.src} alt="Request flow from client to queue" />

<Chart />
```

### Option B: `index.tsx` (fully custom design)

Export a React component and design the whole thing: your own layout, CSS module, animations and interactive demos.
See `content/articles/pgvector-vs-vector-db/` for an example (`"layout": "full"`).

```tsx
import styles from "./styles.module.css";

export default function Post() {
  return <article className={styles.page}>…</article>;
}
```

Fonts available as CSS variables: `--f-sans` (Inter), `--f-tight` (Inter Tight), `--f-serif` (Instrument Serif),
`--f-mono` (JetBrains Mono), `--f-display` (Unbounded).

### Rules for posts (checked by ESLint in CI)

Posts are public, run on our domain and are reviewed like code. So a post **can't**:

- import anything outside its own folder (except `@/components/*`), or app internals like auth and data
- read `process.env`, cookies or storage, or call `fetch`
- use `dangerouslySetInnerHTML`

Never put secrets, customer data or anything confidential in a post. Published posts are public.

## 3. Add an event or product

Add a JSON file and the site picks it up. Schemas with every field are in `src/lib/content/schemas.ts`.

| Program | File | Example |
| --- | --- | --- |
| Meetup | `content/meetups/<nn>.json` | `content/meetups/01.json` |
| AI Spotlight | `content/spotlight/<episode>.json` | `content/spotlight/13.json` |
| Chai Pe Charcha | `content/chai/<nn>.json` | `content/chai/05.json` |
| Table Talks | `content/table-talks/<slug>.json` | `content/table-talks/batnav-double-bookings.json` |
| Sessions | `content/sessions/<slug>.json` | `content/sessions/kubernetes-from-zero.json` |
| Build a Product | `content/products/<slug>.json` | `content/products/batnav.json` |

People in events are either a handle (`"karthik.raman"`) or a guest (`{ "name": "Rohan Iyer", "role": "Staff Eng, Northwind Labs" }`).
Times need a timezone: `"2026-11-28T16:30:00+05:30"`. Events move from "upcoming" to "past" automatically.

## 4. Open the PR

```bash
pnpm content:check   # validates every content file
pnpm lint
git checkout -b post/my-post-slug
git add content/ && git commit -m "Add article: My post title"
git push -u origin post/my-post-slug
```

Vercel comments a **preview link** on your PR. Open it and check your page on desktop and phone. Once a maintainer
approves and merges, it's live.

Questions? Ask in **#nextwave-help** on Slack.
