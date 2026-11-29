"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { isLive } from "@/lib/features";
import { TALKS } from "@/lib/site";
import {
  ChevronIcon,
  CubeIcon,
  FlaskIcon,
  HomeIcon,
  PeopleIcon,
  SessionsIcon,
  SparkIcon,
  TALK_ICONS,
  TalksIcon,
} from "./icons";

function isOn(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
}

/** Active state depends on the URL, so render inside <Suspense fallback={<PillNavView pathname="" />}>. */
export function PillNav({ account }: { account?: ReactNode }) {
  return <PillNavView pathname={usePathname()} account={account} />;
}

/** The nav pill. `account` (the Account item) sits last, so managing the account lives with the sections. */
export function PillNavView({ pathname, account }: { pathname: string; account?: ReactNode }) {
  const cls = (href: string, extra = "") => `nl ${extra} ${isOn(pathname, href) ? "on" : ""}`;
  const current = (href: string) => (isOn(pathname, href) ? ("page" as const) : undefined);
  const talksOn = TALKS.some((t) => isOn(pathname, t.href));

  return (
    <nav className="pill" aria-label="Main">
      <Link className={cls("/", "home")} href="/" aria-label="Home" aria-current={current("/")}>
        <HomeIcon />
      </Link>
      <Link className={cls("/people")} href="/people" aria-current={current("/people")}>
        <PeopleIcon />
        People
      </Link>
      {isLive("labz") && (
        <Link className={cls("/labz")} href="/labz" aria-current={current("/labz")}>
          <FlaskIcon />
          Labz
        </Link>
      )}
      {isLive("talks") && (
        <div className="dd">
          <button type="button" className={`nl ${talksOn ? "on" : ""}`} aria-haspopup="true">
            <TalksIcon />
            Talks
            <ChevronIcon className="chev" />
          </button>
          <div className="dd-menu">
            <div className="dd-panel">
              {TALKS.map((t) => {
                const Icon = TALK_ICONS[t.icon];
                return (
                  <Link key={t.href} className="dd-item" href={t.href} aria-current={current(t.href)}>
                    <span className="dd-ic" style={{ background: t.tint.bg, color: t.tint.fg }}>
                      <Icon />
                    </span>
                    <span>
                      <strong>{t.label}</strong>
                      <small>{t.blurb}</small>
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      )}
      {isLive("sessions") && (
        <Link className={cls("/sessions")} href="/sessions" aria-current={current("/sessions")}>
          <SessionsIcon />
          Sessions
        </Link>
      )}
      {isLive("build") && (
        <Link className={cls("/build")} href="/build" aria-current={current("/build")}>
          <CubeIcon />
          Build a Product
        </Link>
      )}
      {/* what members gain (Home's benefits section) */}
      <Link className="nl" href="/#benefits">
        <SparkIcon />
        Why join
      </Link>
      {account}
    </nav>
  );
}
