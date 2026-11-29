import type { Tier } from "@/lib/people";
import type { MembershipState } from "./membership-store";

/** Plain data shared by server and client code (no "use client"): the user as the Join / Contribute buttons see them. */
export type JoinUser = {
  handle: string;
  name: string;
  email: string;
  avatarUrl: string | null;
  team: string | null;
  tier: Tier;
  tierSince: string | null;
  memberSince: string | null;
  /** has pressed Join NextWave */
  joined: boolean;
  /** has pressed I want to contribute */
  interested: boolean;
};

/** The shared membership state, seeded from the server's view of this user. */
export function membershipOf(user: JoinUser): MembershipState {
  return {
    joined: user.joined,
    interested: user.interested,
    me: { handle: user.handle, name: user.name, avatarUrl: user.avatarUrl, team: user.team },
  };
}

