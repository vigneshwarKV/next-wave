"use client";

import Link from "next/link";
import { useState } from "react";
import { Avatar } from "@/components/avatar";
import s from "./page.module.css";

/** [card bg, blob a, blob b, tag fg, tag bg] */
export type Palette = [string, string, string, string, string];

export type LabzType = "prototype" | "research" | "teardown" | "tool";

export type LabzCard = {
  slug: string;
  type: LabzType;
  date: string;
  kind: string;
  status: string | null;
  palette: Palette;
  title: string;
  summary: string;
  authors: string[];
};

const FILTERS: { key: LabzType | "all"; label: string; empty: string }[] = [
  { key: "all", label: "All", empty: "No experiments posted yet" },
  { key: "prototype", label: "Prototypes", empty: "No prototypes yet" },
  { key: "research", label: "Research", empty: "No research posts yet" },
  { key: "teardown", label: "Teardowns", empty: "No teardowns yet" },
  { key: "tool", label: "Tools", empty: "No tools yet" },
];

export function LabzGrid({ cards, postUrl }: { cards: LabzCard[]; postUrl: string }) {
  const [filter, setFilter] = useState<LabzType | "all">("all");
  const shown = filter === "all" ? cards : cards.filter((c) => c.type === filter);
  const current = FILTERS.find((f) => f.key === filter)!;

  return (
    <>
      <div role="group" aria-label="Filter experiments" className={s.tabs}>
        {FILTERS.map((f) => (
          <button
            key={f.key}
            type="button"
            className={`${s.tab} ${filter === f.key ? s.on : ""}`}
            aria-pressed={filter === f.key}
            onClick={() => setFilter(f.key)}
          >
            {f.label}
          </button>
        ))}
      </div>

      {shown.length === 0 ? (
        <div className={s.empty}>
          <span className={s.emptyArt} aria-hidden="true">
            <span className={s.a} style={{ background: "#2DD4BF", left: 20, top: -70, opacity: 0.6 }} />
            <span className={s.b} style={{ background: "#A3E635", right: -60, bottom: -120, opacity: 0.5 }} />
          </span>
          <p className={s.emptyTerm}>
            $ ls experiments{filter === "all" ? "" : ` --type=${filter}`}
            <br />
            <span>0 results</span>
          </p>
          <p className={s.emptyText}>
            {current.empty} — tried something, finished or not? Share what you learned.
          </p>
          <a className={`btn btn-sm ${s.emptyBtn}`} href={postUrl} target="_blank" rel="noopener noreferrer">
            Post an experiment
          </a>
        </div>
      ) : (
        <ul className={s.grid}>
          {shown.map((x, i) => {
            const [bg, a, b, fg, tagBg] = x.palette;
            const more = x.authors.length - 1;
            return (
              <li key={x.slug} className={`rise ${s.cell}`} style={{ animationDelay: `${Math.min(i, 12) * 0.05}s` }}>
                <Link href={`/a/${x.slug}`} className={s.exp}>
                  <div className={s.art} style={{ background: bg }}>
                    <span className={s.a} style={{ background: a, left: i % 2 ? 40 : 140, top: -60, opacity: 0.85 }} />
                    <span
                      className={s.b}
                      style={{ background: b, right: -40, bottom: -110, opacity: 0.7, animationDelay: `-${i * 2}s` }}
                    />
                    <div className={s.tags}>
                      <span className={s.date}>{x.date}</span>
                      <span className={s.tag} style={{ color: fg, background: tagBg }}>
                        {x.kind}
                      </span>
                      {x.status && (
                        <span className={s.tag} style={{ color: fg, background: tagBg }}>
                          {x.status}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className={s.body}>
                    <h2 className={s.title}>{x.title}</h2>
                    <p className={s.summary}>{x.summary}</p>
                    <div className={s.by}>
                      <span className={s.faces}>
                        {x.authors.slice(0, 2).map((name, j) => (
                          <Avatar
                            key={name}
                            name={name}
                            size={30}
                            style={{ border: "2px solid #fff", marginLeft: j ? -8 : 0 }}
                          />
                        ))}
                      </span>
                      <span className={s.names}>
                        {x.authors[0]}
                        {more > 0 ? ` +${more}` : ""}
                      </span>
                    </div>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
