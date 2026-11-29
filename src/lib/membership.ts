import "server-only";
import type { JoinUser } from "@/components/membership-shape";
import { getCurrentUser } from "@/lib/auth";
import { getMyContributorInterest } from "@/lib/people";

/** The signed-in user as the Join / Contribute buttons need them. Reads cookies: render inside <Suspense>. */
export async function getJoinUser(): Promise<JoinUser> {
  const [user, interested] = await Promise.all([getCurrentUser(), getMyContributorInterest().catch(() => false)]);
  const p = user.person;
  return {
    handle: p?.handle ?? user.email.split("@")[0],
    name: user.name,
    email: user.email,
    avatarUrl: user.avatarUrl,
    team: p?.team ?? null,
    tier: p?.tier ?? "member",
    tierSince: p?.tierSince ?? null,
    memberSince: p?.memberSince ?? null,
    joined: Boolean(p?.joinedAt),
    interested,
  };
}
