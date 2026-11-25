import Link from "next/link";
import { Suspense } from "react";
import { loadModerators } from "@/lib/content/load";
import { prettyHandle } from "@/lib/content/people-ref";
import type { ModeratedProgram } from "@/lib/content/schemas";
import { formatMonthYear } from "@/lib/format";
import { getPeopleByHandle } from "@/lib/people";
import { Avatar } from "./avatar";
import s from "./moderators-bar.module.css";
import { ShieldSolidIcon } from "@/components/icons";

type Mod = { handle: string; lead: boolean; name: string; avatarUrl: string | null };

/**
 * "MODERATORS" bar on program pages: this quarter's moderators from
 * content/moderators/<program>.json, with names/photos from Supabase profiles.
 * Renders nothing if the program has no roster file.
 */
export function ModeratorsBar({ program, accent }: { program: ModeratedProgram; accent: string }) {
  const roster = loadModerators(program);
  if (!roster) return null;
  const base: Mod[] = roster.moderators.map((m) => ({ ...m, name: prettyHandle(m.handle), avatarUrl: null }));

  return (
    <section className={s.section} aria-label="Moderators">
      <div className={s.bar}>
        <div className={s.head}>
          <span className={s.label} style={{ color: accent }}>
            MODERATORS
          </span>
          <span className={s.period}>
            {formatMonthYear(roster.from)} – {formatMonthYear(roster.to)} · {roster.rotation}
          </span>
        </div>
        <Suspense fallback={<Pills mods={base} />}>
          <LivePills mods={base} />
        </Suspense>
      </div>
    </section>
  );
}

async function LivePills({ mods }: { mods: Mod[] }) {
  const people = await getPeopleByHandle();
  return (
    <Pills
      mods={mods.map((m) => {
        const p = people.get(m.handle);
        return p ? { ...m, name: p.name, avatarUrl: p.avatarUrl } : m;
      })}
    />
  );
}

function Pills({ mods }: { mods: Mod[] }) {
  return (
    <div className={s.list}>
      {mods.map((m) => (
        <Link key={m.handle} href={`/people/${m.handle}`} className={s.pill}>
          <span className={s.av}>
            <Avatar name={m.name} src={m.avatarUrl} size={40} />
            <span className={s.shield} aria-hidden="true">
              <ShieldSolidIcon />
            </span>
          </span>
          <strong>{m.name}</strong>
          {m.lead && <em>LEAD</em>}
        </Link>
      ))}
    </div>
  );
}
