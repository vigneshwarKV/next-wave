import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import { LogoMark, Wordmark } from "./logo";
import { PillNav, PillNavView } from "./pill-nav";

/** The header: logo, the nav pill (with Account last), and the right-hand action (Join NextWave until joined). */
export function SiteHeader({ account, action }: { account: ReactNode; action: ReactNode }) {
  return (
    <header
      className="hdr"
      style={{ position: "relative", zIndex: 30, maxWidth: 1360, margin: "0 auto", padding: "26px 24px 0" }}
    >
      <Link
        href="/"
        aria-label="NextWave home"
        style={{ display: "flex", alignItems: "center", gap: 12, textDecoration: "none", color: "var(--ink)" }}
      >
        <LogoMark />
        <Wordmark />
      </Link>
      <div className="pillwrap">
        <Suspense fallback={<PillNavView pathname="" account={account} />}>
          <PillNav account={account} />
        </Suspense>
      </div>
      {action}
    </header>
  );
}
