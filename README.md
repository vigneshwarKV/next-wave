# NextWave

The KeyValue community for engineers, designers, PMs, QA and DevOps to learn, share and build together.

- **Whole site is behind Google sign-in**, limited to `@keyvalue.systems` accounts.
- **Published articles are public** at `/a/<slug>`, with share previews, so they can be posted on LinkedIn.
- **Content lives in this repo.** People publish articles, Labz posts, events and products by raising PRs.
  See [CONTRIBUTING.md](CONTRIBUTING.md).
- **People data lives in Supabase.** Profiles are created on first sign-in. Pressing **Join NextWave** makes someone a
  member (their photo flies into the community on Home). Tier (Member → Contributor → Elite) and badges are set by
  admins. **I want to contribute** adds the person to `contributor_interests` for the team to follow up.

Stack: Next.js 16 (App Router, Cache Components) · Supabase (Auth + Postgres) · MDX · Tailwind v4 · Vercel.

## Pages

| Route | Access | |
| --- | --- | --- |
| `/signin` | public | Google sign-in, KeyValue accounts only |
| `/a/<slug>` | **public** | Article / Labz post share page + generated OG image |
| `/` | signed in | Home: join, why NextWave, tiers, contribute, what you gain (next meetup from phase 3) |
| `/people`, `/people/<handle>` | signed in | Directory of joined members with tiers and badges; profiles |
| `/articles`, `/labz` | signed in | Article and Labz indexes (phase 2) |
| `/spotlight`, `/chai-pe-charcha`, `/table-talks` | signed in | Talks (phase 3) |
| `/sessions`, `/build` | signed in | Sessions and Build a Product (phase 4) |
| `/calendar/<kind>/<id>` | signed in | "Add to calendar" `.ics` files |

## Launch phases

Features open in phases (`src/lib/features.ts`). **Until its phase opens, a feature is never named on the site:** its
nav item is hidden, its Home card shows the benefit it brings members (no name, no link), its URL
shows a generic "Something new is on its way" page, and profiles leave out contributions from it. Open the next phase
with an environment variable, no code change:

| Phase | Opens | `NEXT_PUBLIC_NEXTWAVE_PHASE` |
| --- | --- | --- |
| 1 | Sign in, Join NextWave, People, tiers, contributor interest | `1` (default) |
| 2 | Labz, Articles | `2` |
| 3 | Talks (AI Spotlight, Chai Pe Charcha, Table Talks), the monthly meetup | `3` |
| 4 | Sessions, Build a Product | `4` |

**Contributor interest:** Supabase Studio → Table editor → `contributor_interests` lists everyone who pressed
"I want to contribute". Set `status` to `contacted` or `done` as the team follows up.

To try the join flow locally, sign in as `divya.suresh@keyvalue.systems` (seeded, not joined yet).

**Design standards:** every font, colour, type size, radius and spacing step is a token in `src/app/globals.css`
(`:root`). Use those tokens in CSS modules; add a token there before using a new value.

## Local development (Docker Compose)

Needs only Docker Desktop. One command runs the app plus a local Supabase (Postgres, auth, REST API,
Studio and a mail catcher). Migrations and `supabase/seed.sql` are applied automatically.

```bash
docker compose up -d          # or: pnpm stack:up   (first run downloads images + installs deps, ~1–2 min)
open http://localhost:3000
```

| URL | What |
| --- | --- |
| http://localhost:3000 | NextWave (Next.js dev server, hot reload) |
| http://localhost:54323 | Supabase Studio: edit `profiles`, `profile_badges` (tiers & badges) |
| http://localhost:54324 | Mailpit: magic-link emails land here |
| http://localhost:54321 | Supabase API gateway (`/auth/v1`, `/rest/v1`) |
| `postgres://postgres:postgres@localhost:54322/postgres` | Database |

**Signing in locally:** `/signin` shows a **dev-only email login** when the app points at a local Supabase
(never in production builds). Enter any `@keyvalue.systems` address, then open the link from Mailpit in the
same browser. Use `karthik.raman@keyvalue.systems` to see the seeded Elite profile. Non-KeyValue emails are
rejected by the database hook, just like in production.

| Command | |
| --- | --- |
| `pnpm stack:up` / `pnpm stack:down` | start / stop everything (data is kept) |
| `pnpm stack:reset` | wipe the database and start fresh (re-runs migrations + seed) |
| `pnpm stack:logs` | follow app, auth and migration logs |
| `pnpm stack:supabase` + `pnpm dev` | run only Supabase in Docker and the app on your machine (uses `.env.local`) |

**Hot reload in Docker:** page and component edits reload instantly. Edits to `src/app/globals.css` don't
reach the container's watcher (Docker Desktop + Tailwind loader), so run `docker compose restart app` after
changing it, or do styling work with `pnpm stack:supabase` + `pnpm dev`, which reloads everything instantly.

New migration? Add `supabase/migrations/<timestamp>_name.sql`, then `docker compose run --rm migrate`
(or `pnpm stack:reset`). **Real Google sign-in locally:** create an OAuth client in Google Cloud (Web application) with
- Authorized JavaScript origins: `http://localhost:3000`
- Authorized redirect URIs: `http://localhost:54321/auth/v1/callback` (Google redirects to Supabase Auth, not the app)

Then add to a `.env` file in the repo root (git-ignored; Docker Compose reads it automatically) and restart auth:

```bash
GOOGLE_AUTH_ENABLED=true
GOOGLE_CLIENT_ID=xxxx.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=xxxx
```
```bash
docker compose up -d auth
```

`.env.local` for running `pnpm dev` on your machine against the Docker stack:

```
NEXT_PUBLIC_SUPABASE_URL=http://localhost:54321
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=<the anon key in docker-compose.yml, app service>
NEXT_PUBLIC_ALLOWED_EMAIL_DOMAIN=keyvalue.systems
```

All keys and passwords in `docker-compose.yml` are throwaway local values. Never reuse them anywhere else.

```bash
pnpm check           # lint + typecheck + content:check
pnpm build
```

## Project layout

```
content/               PR-driven content (articles, events, products): see content/README.md
src/app/(app)/         signed-in pages (shared header/footer in layout.tsx)
src/app/a/[slug]/      public article pages + opengraph-image
src/app/signin, auth/  Google sign-in + OAuth callback (domain check)
src/proxy.ts           session refresh + sign-in gate (Next 16 "proxy" = middleware)
src/lib/content/       zod schemas + loaders for content/
src/lib/people.ts      profiles, tiers, badges from Supabase
supabase/migrations/   database schema, RLS, auth hook
supabase/seed.sql      sample people (dev only)
docker-compose.yml     local stack: Supabase + app
docker/supabase/       local Supabase init: roles, JWT, gateway, migration runner
```

## Setting up Supabase (once)

1. Create a Supabase project. Run `supabase/migrations/*.sql` (with the Supabase CLI `supabase db push`, or paste
   into the SQL editor). For a dev project, optionally run `supabase/seed.sql`.
2. **Google provider**: Authentication → Sign In / Providers → Google. Create an OAuth client in Google Cloud
   (ideally in the KeyValue Workspace, set to **Internal**) and add Supabase's callback URL there.
3. **Restrict sign-ups to KeyValue**: Authentication → Hooks → *Before User Created* → Postgres function
   `public.hook_restrict_signup_domain`. The app checks the domain too. This hook stops other accounts from ever
   getting a user row.
4. **Redirect URLs**: Authentication → URL Configuration. Site URL = production URL. Add redirect URLs:
   - `http://localhost:3000/auth/callback`
   - `https://<your-domain>/auth/callback`
   - `https://*-<vercel-team-slug>.vercel.app/auth/callback` (PR previews)
5. Copy the project URL and **publishable** key into `.env.local` / Vercel env vars.

### Managing tiers and badges (admins)

Use the Supabase Table Editor (or SQL). The app is read-only for these tables (RLS has no write policies).

```sql
-- Make someone Elite (tier_since updates automatically)
update profiles set tier = 'elite' where handle = 'karthik.raman';

-- Award a badge with a note shown on their profile
insert into profile_badges (profile_id, badge_slug, note)
select id, 'speaker', '3 talks' from profiles where handle = 'karthik.raman'
on conflict (profile_id, badge_slug) do update set note = excluded.note;

-- Add a new badge type
insert into badges (slug, name, description, sort) values ('mentor', 'Mentor', 'Mentored a squad', 5);
```

You can create a profile before someone signs in (insert with their email + handle). It links up automatically on
their first sign-in.

## Deploying (Vercel)

1. Import the repo in Vercel (framework: Next.js). Every PR gets a preview deployment.
2. Env vars (Production + Preview): `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`,
   `NEXT_PUBLIC_ALLOWED_EMAIL_DOMAIN=keyvalue.systems`, and optionally `NEXT_PUBLIC_SITE_URL`,
   `NEXT_PUBLIC_REPO_URL`, `NEXT_PUBLIC_SLACK_HELP_URL`. No service-role key is needed.
3. Draft posts (`"draft": true`) appear on previews, never in production.

## Roadmap (phase 2)

- Admin UI for tiers and badges.
- RSVPs, seat claims (Sessions, Table Talks) and Build-a-Product pitches stored in Supabase, with live seat
  counts and attendee avatars. Today those buttons link to calendar files / Slack.
