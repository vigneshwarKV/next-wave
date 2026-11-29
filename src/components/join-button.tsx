"use client";

import { useEffect, useRef, useState, useTransition, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { joinNextWave } from "@/app/(app)/actions";
import type { Tier } from "@/lib/people";
import { SITE } from "@/lib/site";
import { Avatar } from "./avatar";
import { ContributeButton } from "./contribute-button";
import { CheckIcon, CloseIcon } from "./icons";
import { flyIntoCommunity } from "./join-animation";
import { membershipOf, type JoinUser } from "./membership-shape";
import { setMembership, useMembership, type MembershipState } from "./membership-store";
import { SignOutButton } from "./sign-out-button";
import { TIER_RANK, TierCard } from "./tier-card";
import styles from "./join-button.module.css";

const HEADLINE: Record<Tier, string> = {
  member: "You're a Member.",
  contributor: "You're a Contributor.",
  elite: "You're Elite.",
};
const NEXT_STEP: Record<Tier, string> = {
  member: "Contribute to the community to become a Contributor, then Elite.",
  contributor: "Keep contributing. Sustained contribution earns Elite.",
  elite: "Thank you for everything you do for the community.",
};
/** The account ring takes the tier's colour, as the tier cards do. */
const RING: Record<Tier, string> = {
  member: "conic-gradient(from 200deg, #06b6d4, #67e8f9, #06b6d4)",
  contributor: "conic-gradient(from 200deg, #8b7bff, #ff6fa8, #8b7bff)",
  elite: "conic-gradient(from 200deg, #fde68a, #f59e0b, #b45309, #fde68a)",
};

const SIGNED_OUT: MembershipState = { joined: false, interested: false, me: null };

/**
 * Joining: saves the join and, at the same time, pops the user's photo out of the element
 * they pressed and flies it into the community on Home (components/join-animation.ts).
 */
function useJoin(user: JoinUser | undefined) {
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [welcome, setWelcome] = useState(false);
  const router = useRouter();
  const initial = user ? membershipOf(user) : SIGNED_OUT;
  const m = useMembership(initial);

  function join(from: DOMRect) {
    setError(null);
    start(async () => {
      let saved: (ok: boolean) => void = () => {};
      const confirmed = new Promise<boolean>((r) => (saved = r));
      const flight = m.me ? flyIntoCommunity(from, m.me, confirmed) : Promise.resolve();
      const res = await joinNextWave();
      saved(res.ok);
      if (!res.ok) {
        setError(res.error);
        return flight;
      }
      setMembership({ ...initial, ...m, joined: true });
      setWelcome(true);
      await flight;
      router.refresh();
    });
  }
  return { m, initial, join, pending, error, welcome };
}

/**
 * "Join NextWave". Before joining, a press joins the user and flies their photo into the
 * community on Home. After joining it opens the account pop-up (tiers, contributing, sign out).
 * Without `user` (still loading) it renders the button only.
 */
export function JoinButton({
  user,
  label = `Join ${SITE.name}`,
  joinedLabel = "Your membership",
  size = "sm",
  children,
}: {
  user?: JoinUser;
  label?: string;
  joinedLabel?: string;
  size?: "sm" | "lg";
  children?: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const { m, initial, join, pending, error, welcome } = useJoin(user);

  return (
    <>
      <button
        type="button"
        className={`btn gbtn ${size === "sm" ? "btn-sm" : ""}`}
        style={size === "lg" ? { height: 58, padding: "0 32px", fontSize: "var(--t-body)" } : undefined}
        onClick={(e) => {
          if (!user) return;
          if (m.joined) return setOpen(true);
          join(e.currentTarget.getBoundingClientRect());
        }}
        disabled={!user || pending}
        aria-haspopup={m.joined ? "dialog" : undefined}
      >
        {pending ? "Joining…" : m.joined ? joinedLabel : label}
        {!m.joined && children}
      </button>
      {error && (
        <span role="alert" className={styles.error}>
          {error}
        </span>
      )}
      {user && (
        <AccountDialog open={open} onClose={() => setOpen(false)} user={user} m={m} initial={initial} welcome={welcome} />
      )}
    </>
  );
}

/**
 * "Account" in the nav pill: the user's photo in a ring of their tier's colour (plain before they
 * join), opening the account pop-up (tiers, contributing, Sign out). It's the one place to manage
 * the account, so it sits with the other sections.
 */
export function AccountNavItem({ user }: { user: JoinUser }) {
  const [open, setOpen] = useState(false);
  const itemRef = useRef<HTMLButtonElement>(null);
  const { m, initial, join, welcome } = useJoin(user);

  return (
    <>
      <button
        ref={itemRef}
        type="button"
        className={`nl ${styles.accountItem}`}
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        aria-label="Account"
        title={`${user.name}\n${user.email}`}
      >
        <span className={styles.accountRing} style={{ background: m.joined ? RING[user.tier] : "rgba(255,255,255,.25)" }}>
          <span className={styles.accountPhoto}>
            <Avatar name={user.name} src={user.avatarUrl} size={22} />
          </span>
        </span>
        <span className={styles.accountLabel}>Account</span>
      </button>
      <AccountDialog
        open={open}
        onClose={() => setOpen(false)}
        user={user}
        m={m}
        initial={initial}
        welcome={welcome}
        onJoin={() => {
          setOpen(false);
          const rect = itemRef.current?.getBoundingClientRect();
          if (rect) join(rect);
        }}
      />
    </>
  );
}

/** The header's right side: Join NextWave until the user joins (then nothing; Account lives in the pill). */
export function HeaderJoin({ user }: { user: JoinUser }) {
  const { m, join, pending, error } = useJoin(user);
  if (m.joined) return null;
  return (
    <div className={styles.account}>
      <button type="button" className="btn gbtn btn-sm" disabled={pending} onClick={(e) => join(e.currentTarget.getBoundingClientRect())}>
        {pending ? "Joining…" : `Join ${SITE.name}`}
      </button>
      {error && (
        <span role="alert" className={styles.error}>
          {error}
        </span>
      )}
    </div>
  );
}

/** While the account loads: the pill item with an empty photo. */
export function AccountFallback() {
  return (
    <span className={`nl ${styles.accountItem}`} aria-hidden="true">
      <span className={styles.accountRing} style={{ background: "rgba(255,255,255,.25)" }}>
        <span className={styles.accountPhoto} />
      </span>
      <span className={styles.accountLabel}>Account</span>
    </span>
  );
}

/** The account pop-up: who you are, your tier, the next step, Sign out; the tier wallet on the right. */
function AccountDialog({
  open,
  onClose,
  user,
  m,
  initial,
  welcome,
  onJoin,
}: {
  open: boolean;
  onClose: () => void;
  user: JoinUser;
  m: MembershipState;
  initial: MembershipState;
  welcome: boolean;
  onJoin?: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) {
      d.showModal();
      // the browser focuses the first button (Sign out); start on Close instead
      d.querySelector<HTMLElement>("[data-initial-focus]")?.focus();
    }
    if (!open && d.open) d.close();
  }, [open]);

  const joined = m.joined;
  const tier = user.tier;
  const order: Tier[] = ["elite", "contributor", "member"];
  // Wallet: the current tier sits at the front (bottom of the stack).
  const stack = [...order.filter((t) => t !== tier), tier];
  const rank = joined ? TIER_RANK[tier] : 0;
  const first = user.name.split(" ")[0];

  return (
    <>
      <CloseOnNavigate onNavigate={onClose} />
      <dialog
        ref={ref}
        className={styles.dialog}
        aria-label={`Your ${SITE.name} account`}
        onClose={onClose}
        onClick={(e) => {
          if (e.target === e.currentTarget) onClose();
        }}
      >
        {open && (
          <div className={`${styles.modal} rise`}>
            <div className={styles.left}>
              {joined && (
                <span aria-hidden="true" className={styles.check}>
                  <CheckIcon width={24} height={24} stroke="#059669" />
                </span>
              )}
              <div>
                <h2 className={styles.h2}>
                  {!joined ? `Hi ${first}, join the community.` : welcome ? `Welcome to ${SITE.name}.` : HEADLINE[tier]}
                </h2>
                <p className={styles.p}>
                  {joined
                    ? "You're part of the KeyValue community. New programs open to members first."
                    : "You're signed in. Join NextWave to become a Member and add your photo to the community."}
                </p>
              </div>
              <div className={styles.who}>
                <Avatar name={user.name} src={user.avatarUrl} size={40} />
                <span style={{ display: "flex", flexDirection: "column", gap: 2, minWidth: 0 }}>
                  <strong style={{ fontSize: "var(--t-body)" }}>{user.name}</strong>
                  <span style={{ fontSize: "var(--t-small)", color: "var(--muted)", overflow: "hidden", textOverflow: "ellipsis" }}>
                    {user.email}
                  </span>
                </span>
                <span style={{ marginLeft: "auto", flex: "none" }}>
                  <SignOutButton />
                </span>
              </div>
              {joined && (
                <p className={styles.p} style={{ margin: 0, fontSize: "var(--t-body)" }}>
                  {NEXT_STEP[tier]}
                </p>
              )}
              <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "flex-start", marginTop: 4 }}>
                {!joined && onJoin && (
                  <button type="button" className="btn gbtn btn-sm" onClick={onJoin}>
                    Join {SITE.name}
                  </button>
                )}
                {joined && tier === "member" && <ContributeButton initial={initial} />}
                {/* the dialog focuses Close first, never Sign out */}
                <button type="button" className="btn btn-ghost btn-sm" onClick={onClose} data-initial-focus>
                  Close
                </button>
              </div>
            </div>

            <div className={styles.right}>
              <div aria-hidden="true" className="orb o1" style={{ width: 380, height: 380, right: -160, top: -180, background: "#0A84FF", opacity: 0.32 }} />
              <div aria-hidden="true" className="orb o2" style={{ width: 320, height: 320, left: -140, bottom: -180, background: "#FF9F0A", opacity: 0.2 }} />
              <button type="button" aria-label="Close" className={styles.x} onClick={onClose}>
                <CloseIcon width={18} height={18} />
              </button>
              <div style={{ position: "relative", font: "600 var(--t-body) var(--f-sans)", color: "#C9C7D6" }}>Membership tiers</div>
              <div className={styles.wallet}>
                {stack.map((t, i) => (
                  <TierCard
                    key={t}
                    tier={t}
                    state={TIER_RANK[t] === rank ? "current" : TIER_RANK[t] < rank ? "earned" : "locked"}
                    holder={t === tier && joined ? { name: user.name, avatarUrl: user.avatarUrl } : undefined}
                    since={t === "member" ? user.memberSince : user.tierSince ?? user.memberSince}
                    interested={t === "contributor" && m.interested}
                    className={`${styles.cc} ${t === tier ? styles.front : ""}`}
                    style={{ top: i * 84, zIndex: i + 1 }}
                  />
                ))}
              </div>
            </div>
          </div>
        )}
      </dialog>
    </>
  );
}

/** Closes the pop-up when the route changes (routes stay mounted under Cache Components' <Activity>). */
function CloseOnNavigate({ onNavigate }: { onNavigate: () => void }) {
  const pathname = usePathname();
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    onNavigate();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only a route change should close it
  }, [pathname]);
  return null;
}

export { membershipOf, type JoinUser };
