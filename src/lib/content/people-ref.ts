import type { PersonRef } from "./schemas";

export type ResolvedPerson = {
  name: string;
  role?: string;
  handle?: string;
  avatarUrl?: string | null;
};

type Lookup = Map<string, { name: string; title: string | null; avatarUrl: string | null }>;

/** Turn a content PersonRef into something displayable, using Supabase profiles when available. */
export function resolvePerson(ref: PersonRef, people?: Lookup): ResolvedPerson {
  if (typeof ref === "string") {
    const p = people?.get(ref);
    return p ? { name: p.name, role: p.title ?? undefined, handle: ref, avatarUrl: p.avatarUrl } : { name: prettyHandle(ref), handle: ref };
  }
  const p = ref.handle ? people?.get(ref.handle) : undefined;
  return {
    name: ref.name,
    role: ref.role ?? p?.title ?? undefined,
    handle: ref.handle,
    avatarUrl: p?.avatarUrl,
  };
}

export function refHandle(ref: PersonRef): string | undefined {
  return typeof ref === "string" ? ref : ref.handle;
}

/** "karthik.raman" → "Karthik Raman" (fallback when someone hasn't signed in yet). */
export function prettyHandle(handle: string) {
  return handle
    .split(/[.-]/)
    .filter(Boolean)
    .map((w) => w[0].toUpperCase() + w.slice(1))
    .join(" ");
}

export function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("");
}
