import "server-only";
import { cache } from "react";
import { createClient } from "@/lib/supabase/server";

export type Tier = "member" | "contributor" | "elite";

export type Badge = {
  slug: string;
  name: string;
  description: string;
  note: string | null;
};

export type Person = {
  id: string;
  handle: string;
  email: string;
  name: string;
  avatarUrl: string | null;
  title: string | null;
  team: string | null;
  bio: string | null;
  links: Record<string, string>;
  tier: Tier;
  tierSince: string | null;
  /** When they joined NextWave (or, before they join, when their profile was created). */
  memberSince: string;
  /** null until they press Join NextWave. */
  joinedAt: string | null;
  badges: Badge[];
};

export const TIER_LABEL: Record<Tier, string> = {
  member: "Member",
  contributor: "Contributor",
  elite: "Elite",
};

export const TIER_BLURB: Record<Tier, string> = {
  member: "Every KVian who joins.",
  contributor: "Publish an article, host an event or give a talk.",
  elite: "Earned through sustained contribution.",
};

const TIER_ORDER: Record<Tier, number> = { elite: 0, contributor: 1, member: 2 };

const PROFILE_COLUMNS = `
  id, handle, email, full_name, avatar_url, title, team, bio, links, tier, tier_since, created_at, joined_at,
  profile_badges ( note, awarded_at, badges ( slug, name, description, sort ) )
`;

type BadgeRow = { slug: string; name: string; description: string; sort: number };
type ProfileRow = {
  id: string;
  handle: string;
  email: string;
  full_name: string | null;
  avatar_url: string | null;
  title: string | null;
  team: string | null;
  bio: string | null;
  links: Record<string, string> | null;
  tier: Tier;
  tier_since: string | null;
  created_at: string;
  joined_at: string | null;
  profile_badges: { note: string | null; badges: BadgeRow | BadgeRow[] | null }[] | null;
};

function toPerson(row: ProfileRow): Person {
  const badges = (row.profile_badges ?? [])
    .map((pb) => {
      const b = Array.isArray(pb.badges) ? pb.badges[0] : pb.badges;
      return b ? { slug: b.slug, name: b.name, description: b.description, note: pb.note, sort: b.sort } : null;
    })
    .filter((b): b is Badge & { sort: number } => b !== null)
    .sort((a, b) => a.sort - b.sort)
    .map((b) => ({ slug: b.slug, name: b.name, description: b.description, note: b.note }));

  return {
    id: row.id,
    handle: row.handle,
    email: row.email,
    name: row.full_name || row.handle,
    avatarUrl: row.avatar_url,
    title: row.title,
    team: row.team,
    bio: row.bio,
    links: row.links ?? {},
    tier: row.tier,
    tierSince: row.tier_since,
    memberSince: row.joined_at ?? row.created_at,
    joinedAt: row.joined_at,
    badges,
  };
}

/** Everyone who has joined, Elite first, then Contributors, then Members. */
export const getPeople = cache(async (): Promise<Person[]> => {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("profiles")
    .select(PROFILE_COLUMNS)
    .not("joined_at", "is", null)
    .returns<ProfileRow[]>();
  if (error) throw new Error(`Could not load people: ${error.message}`);
  return data
    .map(toPerson)
    .sort((a, b) => TIER_ORDER[a.tier] - TIER_ORDER[b.tier] || a.name.localeCompare(b.name));
});

/** Joined members, newest first: the community as it grows (Home). */
export const getNewestMembers = cache(async (): Promise<Person[]> => {
  const people = await getPeople();
  return [...people].sort((a, b) => (b.joinedAt ?? "").localeCompare(a.joinedAt ?? ""));
});

/** Whether the signed-in user has pressed "I want to contribute" (RLS returns only their own row). */
export const getMyContributorInterest = cache(async (): Promise<boolean> => {
  const supabase = await createClient();
  const { data, error } = await supabase.from("contributor_interests").select("profile_id").limit(1);
  if (error) throw new Error(`Could not load contributor interest: ${error.message}`);
  return data.length > 0;
});

export const getPersonByHandle = cache(async (handle: string): Promise<Person | null> => {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("profiles")
    .select(PROFILE_COLUMNS)
    .eq("handle", handle)
    .maybeSingle<ProfileRow>();
  if (error) throw new Error(`Could not load ${handle}: ${error.message}`);
  return data ? toPerson(data) : null;
});

/** Map of handle → person, for resolving content authors to names/avatars (joined or not). */
export const getPeopleByHandle = cache(async (): Promise<Map<string, Person>> => {
  const supabase = await createClient();
  const { data, error } = await supabase.from("profiles").select(PROFILE_COLUMNS).returns<ProfileRow[]>();
  if (error) throw new Error(`Could not load people: ${error.message}`);
  return new Map(data.map(toPerson).map((p) => [p.handle, p]));
});

export const getPersonByEmail = cache(async (email: string): Promise<Person | null> => {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("profiles")
    .select(PROFILE_COLUMNS)
    .eq("email", email.toLowerCase())
    .maybeSingle<ProfileRow>();
  if (error) throw new Error(`Could not load profile: ${error.message}`);
  return data ? toPerson(data) : null;
});
