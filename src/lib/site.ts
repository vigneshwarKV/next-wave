/** Site-wide constants. Safe to import from server and client code. */

function siteUrl() {
  if (process.env.NEXT_PUBLIC_SITE_URL) return process.env.NEXT_PUBLIC_SITE_URL;
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  return "http://localhost:3000";
}

export const SITE = {
  name: "NextWave",
  description:
    "The KeyValue community for engineers, designers, PMs, QA and DevOps to learn, share and build together.",
  url: siteUrl(),
  allowedEmailDomain: process.env.NEXT_PUBLIC_ALLOWED_EMAIL_DOMAIN ?? "keyvalue.systems",
  slackHelpChannel: "#nextwave-help",
  slackHelpUrl: process.env.NEXT_PUBLIC_SLACK_HELP_URL ?? "https://slack.com/app_redirect?channel=nextwave-help",
  repoUrl: process.env.NEXT_PUBLIC_REPO_URL ?? "",
} as const;

export function isAllowedEmail(email: string | null | undefined): boolean {
  if (!email) return false;
  return email.toLowerCase().endsWith(`@${SITE.allowedEmailDomain}`);
}

/** Paths that don't require sign-in. Everything else is gated in src/proxy.ts. */
export const PUBLIC_PATH_PREFIXES = ["/a/", "/signin", "/auth/"] as const;

export const TALKS = [
  {
    href: "/spotlight",
    label: "AI Spotlight",
    blurb: "Weekly · 30 min of AI, online",
    icon: "spark",
    tint: { bg: "#2A2340", fg: "#C4B5FD" },
  },
  {
    href: "/chai-pe-charcha",
    label: "Chai Pe Charcha",
    blurb: "Tea-time talk on an announced topic",
    icon: "chai",
    tint: { bg: "#3A2216", fg: "#FDBA74" },
  },
  {
    href: "/table-talks",
    label: "Table Talks",
    blurb: "Under 15 people · architecture deep dives",
    icon: "table",
    tint: { bg: "#3A1A2C", fg: "#F9A8D4" },
  },
] as const;

/**
 * True only in `next dev` against a Supabase running on this machine.
 * Enables the dev-only email login on /signin; always false in production builds.
 */
export const IS_LOCAL_SUPABASE =
  process.env.NODE_ENV !== "production" &&
  process.env.NEXT_PUBLIC_DEV_EMAIL_LOGIN !== "false" &&
  /^https?:\/\/(127\.0\.0\.1|localhost)(:\d+)?\/?$/.test(process.env.NEXT_PUBLIC_SUPABASE_URL ?? "");

/** Local Supabase mail viewer (Mailpit) — where dev magic links arrive. */
export const LOCAL_MAIL_URL = "http://127.0.0.1:54324";
