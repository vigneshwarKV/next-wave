"use client";

import { useSyncExternalStore } from "react";

/**
 * The signed-in user's membership, shared by every Join / Contribute button and the Home
 * community view, so pressing Join in the header also updates the hero and the photos.
 * Browser-only: on the server every component renders from its own props.
 */
export type Me = { handle: string; name: string; avatarUrl: string | null; team: string | null };
export type MembershipState = { joined: boolean; interested: boolean; me: Me | null };

let state: MembershipState | null = null;
const subscribers = new Set<() => void>();

function emit() {
  for (const fn of subscribers) fn();
}

export function setMembership(patch: Partial<MembershipState>) {
  if (typeof window === "undefined") return;
  state = { joined: false, interested: false, me: null, ...state, ...patch };
  emit();
}

/** Reads the shared state, seeding it from this component's server props the first time. */
function snapshot(initial: MembershipState): MembershipState {
  if (state === null) state = initial;
  return state;
}

export function useMembership(initial: MembershipState): MembershipState {
  return useSyncExternalStore(
    (fn) => {
      subscribers.add(fn);
      return () => subscribers.delete(fn);
    },
    () => snapshot(initial),
    () => initial,
  );
}
