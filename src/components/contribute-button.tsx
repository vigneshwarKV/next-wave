"use client";

import { useEffect, useState, useTransition } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import { expressContributorInterest } from "@/app/(app)/actions";
import { SITE } from "@/lib/site";
import { CheckIcon } from "./icons";
import { flyIntoCommunity } from "./join-animation";
import { setMembership, useMembership, type MembershipState } from "./membership-store";
import styles from "./contribute-button.module.css";

/**
 * "I want to contribute": one press counts the person's interest (and joins them first if they
 * haven't yet). A short note confirms it was noted; then the button goes away and the Contributor
 * tier card shows "Interested".
 */
export function ContributeButton({
  initial,
  size = "sm",
  tone = "light",
}: {
  initial: MembershipState;
  size?: "sm" | "lg";
  /** "dark" on the membership modal's dark panel */
  tone?: "light" | "dark";
}) {
  const m = useMembership(initial);
  const [pending, start] = useTransition();
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  // the confirmation shown after this button was pressed (the button itself goes away at once)
  const [noted, setNoted] = useState(false);
  useEffect(() => {
    if (!noted) return;
    const t = setTimeout(() => setNoted(false), 4200);
    return () => clearTimeout(t);
  }, [noted]);

  if (m.interested) return noted ? <InterestNoted /> : null;

  return (
    <span className={styles.wrap}>
      <button
        type="button"
        className={`btn ${size === "lg" ? "" : "btn-sm"} ${tone === "dark" ? "btn-ghost" : "gbtn"}`}
        style={size === "lg" ? { height: 58, padding: "0 32px", fontSize: "var(--t-body)" } : undefined}
        disabled={pending}
        onClick={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          setError(null);
          start(async () => {
            const wasJoined = m.joined;
            let saved: (ok: boolean) => void = () => {};
            const confirmed = new Promise<boolean>((r) => (saved = r));
            const flight = !wasJoined && m.me ? flyIntoCommunity(rect, m.me, confirmed) : Promise.resolve();
            const res = await expressContributorInterest();
            saved(res.ok);
            if (!res.ok) {
              setError(res.error);
              return flight;
            }
            setNoted(true);
            setMembership({ joined: true, interested: true });
            await flight;
            router.refresh();
          });
        }}
      >
        {pending ? "Adding you…" : "I want to contribute"}
      </button>
      {error && (
        <span className={styles.error} role="alert">
          {error} Or ask in {SITE.slackHelpChannel}.
        </span>
      )}
    </span>
  );
}

/** A small confirmation at the bottom of the screen: the interest was counted. */
function InterestNoted() {
  return createPortal(
    <div className={styles.toast} role="status" aria-live="polite">
      <span className={styles.tick} aria-hidden="true">
        <CheckIcon width={16} height={16} />
      </span>
      <span>
        <strong>Thanks! We&apos;ve noted your interest in contributing.</strong>
        <br />
        The {SITE.name} team will reach out to plan it with you.
      </span>
    </div>,
    document.body,
  );
}
