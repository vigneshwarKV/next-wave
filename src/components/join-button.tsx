"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import type { Tier } from "@/lib/people";
import { SITE } from "@/lib/site";
import { Avatar } from "./avatar";
import { CheckIcon, CloseIcon } from "./icons";
import { TIER_RANK, TierCard } from "./tier-card";
import styles from "./join-button.module.css";

export type JoinUser = {
  name: string;
  email: string;
  avatarUrl: string | null;
  tier: Tier;
  tierSince: string | null;
  memberSince: string | null;
};

const HEADLINE: Record<Tier, string> = {
  member: "You're already a member.",
  contributor: "You're a Contributor.",
  elite: "You're Elite.",
};
const NEXT_STEP: Record<Tier, string> = {
  member: "Contribute to the community to become a Contributor, then Elite.",
  contributor: "Keep contributing. Sustained contribution earns Elite.",
  elite: "Thank you for everything you do for the community.",
};

/** "Join NextWave" button + membership modal. Without `user` it renders the button only. */
export function JoinButton({
  user,
  label = `Join ${SITE.name}`,
  size = "sm",
  children,
}: {
  user?: JoinUser;
  label?: string;
  size?: "sm" | "lg";
  children?: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);


  const tier = user?.tier ?? "member";
  const order: Tier[] = ["elite", "contributor", "member"];
  // Wallet: the current tier sits at the front (bottom of the stack).
  const stack = [...order.filter((t) => t !== tier), tier];

  return (
    <>
      <button
        type="button"
        className={`btn gbtn ${size === "sm" ? "btn-sm" : ""}`}
        style={size === "lg" ? { height: 58, padding: "0 32px", fontSize: 17 } : undefined}
        onClick={() => setOpen(true)}
        disabled={!user}
        aria-haspopup="dialog"
      >
        {label}
        {children}
      </button>
      {user && <CloseOnNavigate onNavigate={() => setOpen(false)} />}
      {user && (
        <dialog
          ref={ref}
          className={styles.dialog}
          aria-label={`Your ${SITE.name} membership`}
          onClose={() => setOpen(false)}
          onClick={(e) => {
            if (e.target === e.currentTarget) setOpen(false);
          }}
        >
          {open && (
            <div className={`${styles.modal} rise`}>
              <div className={styles.left}>
                <span aria-hidden="true" className={styles.check}>
                  <CheckIcon width={24} height={24} stroke="#059669" />
                </span>
                <div>
                  <h2 className={styles.h2}>{HEADLINE[tier]}</h2>
                  <p className={styles.p}>
                    Every KVian is part of {SITE.name}. Join any event or program, no sign-up needed.
                  </p>
                </div>
                <div className={styles.who}>
                  <Avatar name={user.name} src={user.avatarUrl} size={40} />
                  <span style={{ display: "flex", flexDirection: "column", gap: 2, minWidth: 0 }}>
                    <strong style={{ fontSize: 15 }}>{user.name}</strong>
                    <span style={{ fontSize: 13, color: "var(--muted)", overflow: "hidden", textOverflow: "ellipsis" }}>
                      {user.email}
                    </span>
                  </span>
                </div>
                <p className={styles.p} style={{ margin: 0, fontSize: 15 }}>
                  {NEXT_STEP[tier]}
                </p>
                <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 4 }}>
                  {SITE.repoUrl ? (
                    <a className="btn gbtn" style={{ height: 48, fontSize: 15 }} href={`${SITE.repoUrl}/blob/main/CONTRIBUTING.md`}>
                      Start contributing
                    </a>
                  ) : (
                    <a className="btn gbtn" style={{ height: 48, fontSize: 15 }} href="/articles">
                      Start contributing
                    </a>
                  )}
                  <button type="button" className="btn btn-ghost" style={{ height: 48, fontSize: 15 }} onClick={() => setOpen(false)}>
                    Close
                  </button>
                </div>
              </div>

              <div className={styles.right}>
                <div aria-hidden="true" className="orb o1" style={{ width: 380, height: 380, right: -160, top: -180, background: "#6D5BFF", opacity: 0.3 }} />
                <div aria-hidden="true" className="orb o2" style={{ width: 320, height: 320, left: -140, bottom: -180, background: "#F59E0B", opacity: 0.16 }} />
                <button type="button" aria-label="Close" className={styles.x} onClick={() => setOpen(false)}>
                  <CloseIcon width={18} height={18} />
                </button>
                <div style={{ position: "relative", font: "600 15px var(--f-sans)", color: "#C9C7D6" }}>Membership tiers</div>
                <div className={styles.wallet}>
                  {stack.map((t, i) => (
                    <TierCard
                      key={t}
                      tier={t}
                      state={t === tier ? "current" : TIER_RANK[t] < TIER_RANK[tier] ? "earned" : "locked"}
                      holder={t === tier ? { name: user.name, avatarUrl: user.avatarUrl } : undefined}
                      since={t === "member" ? user.memberSince : user.tierSince ?? user.memberSince}
                      className={`${styles.cc} ${t === tier ? styles.front : ""}`}
                      style={{ top: i * 84, zIndex: i + 1 }}
                    />
                  ))}
                </div>
              </div>
            </div>
          )}
        </dialog>
      )}
    </>
  );
}

/** Closes the modal when the route changes (routes stay mounted under Cache Components' <Activity>). */
function CloseOnNavigate({ onNavigate }: { onNavigate: () => void }) {
  const pathname = usePathname();
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    onNavigate();
  }
  return null;
}
