"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { TALKS } from "@/lib/site";
import {
  ChevronIcon,
  CubeIcon,
  FlaskIcon,
  HomeIcon,
  PeopleIcon,
  SessionsIcon,
  TALK_ICONS,
  TalksIcon,
} from "./icons";

function isOn(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
}

/** Active state depends on the URL, so render inside <Suspense fallback={<PillNavView pathname="" />}>. */
export function PillNav() {
  return <PillNavView pathname={usePathname()} />;
}

export function PillNavView({ pathname }: { pathname: string }) {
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
      <Link className={cls("/labz")} href="/labz" aria-current={current("/labz")}>
        <FlaskIcon />
        Labz
      </Link>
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
      <Link className={cls("/sessions")} href="/sessions" aria-current={current("/sessions")}>
        <SessionsIcon />
        Sessions
      </Link>
      <Link className={cls("/build")} href="/build" aria-current={current("/build")}>
        <CubeIcon />
        Build a Product
      </Link>
    </nav>
  );
}
