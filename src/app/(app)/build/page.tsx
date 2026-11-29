import Link from "next/link";
import { ComingSoon } from "@/components/coming-soon";
import { isLive } from "@/lib/features";
import { Suspense } from "react";
import { Avatar } from "@/components/avatar";
import { Backdrop } from "@/components/backdrop";
import { getProducts, type Product } from "@/lib/content";
import { prettyHandle } from "@/lib/content/people-ref";
import { getPeopleByHandle } from "@/lib/people";
import { SITE } from "@/lib/site";
import s from "./page.module.css";
import { ExploreIcon } from "@/components/icons";

export const metadata = { title: isLive("build") ? "Build a Product" : "Coming soon" };

const PITCH_URL = SITE.repoUrl ? `${SITE.repoUrl}/blob/main/CONTRIBUTING.md` : SITE.slackHelpUrl;
const SQUAD_RINGS = ["var(--craft-eng)", "var(--craft-design)", "var(--craft-product)", "var(--craft-qa)"];
const STATUS_LABEL = { "in-progress": "In progress", live: "Live", shelved: "Shelved" } as const;

type Squad = Product["squad"];
type Member = { handle: string; name: string; avatarUrl?: string | null };

const STEPS = [
  {
    title: "Pitch a real problem",
    text: "Something that annoys people at KeyValue or out in the world. One paragraph is enough.",
  },
  { title: "Form a squad", text: "Mix the crafts — someone to build, design, shape, break and ship it.", dots: true },
  {
    title: "Build in short cycles",
    text: "Weekly check-ins, a shared board, and mentors from the community when you're stuck.",
  },
  { title: "Demo & ship", text: "Show it at a meetup, put it in people's hands, and land it in the showcase below." },
];

export default async function BuildPage() {
  if (!isLive("build")) return <ComingSoon feature="build" />;
  const products = await getProducts();
  const featured = products.find((p) => p.featured);
  const others = products.filter((p) => p !== featured);

  return (
    <>
      <Backdrop orbs={["#8B7BFF", "#9EF0D0"]} height={800} />

      <section className={s.hero}>
        <div className="rise">
          <div className={s.eyebrow}>TEAM UP · SHIP · DEMO</div>
          <h1 className={s.title}>
            Build a <em className="serif-i">Product</em>
          </h1>
          <p className={s.lede}>
            Team up with other members, pick a real-world problem, and ship a product that solves it. Engineers,
            designers, PMs, QA and DevOps — one squad, one problem, one demo day.
          </p>
          <div className={s.ctas}>
            <a className="btn gbtn" href={PITCH_URL} target="_blank" rel="noopener noreferrer">
              Pitch a problem
            </a>
            <a className="btn btn-ghost" href="#showcase">
              See what we&apos;ve built
            </a>
          </div>
        </div>
      </section>

      <section className={s.how} aria-label="How it works">
        <ol className={s.steps}>
          {STEPS.map((step, i) => (
            <li key={step.title} className={s.step}>
              <span className={s.stepNum}>{String(i + 1).padStart(2, "0")}</span>
              <strong>{step.title}</strong>
              <span className={s.stepText}>{step.text}</span>
              {step.dots && (
                <span className={s.dots} aria-hidden="true">
                  {["var(--craft-eng)", "var(--craft-design)", "var(--craft-product)", "var(--craft-qa)", "var(--craft-devops)"].map((c) => (
                    <span key={c} style={{ background: c }} />
                  ))}
                </span>
              )}
            </li>
          ))}
        </ol>
      </section>

      <section id="showcase" className={s.showcase}>
        <div className={s.showHead}>
          <h2>
            Built in <em className="serif-i">NextWave</em>
          </h2>
          <span>Products shipped by community squads</span>
        </div>

        {featured && <FeaturedProduct product={featured} />}

        <div className={s.slots}>
          {others.map((p) => (
            <ProductSlot key={p.id} product={p} />
          ))}
          <a id="pitch" className={`${s.slot} ${s.pitch}`} href={PITCH_URL} target="_blank" rel="noopener noreferrer">
            <span className={s.slotStatus}>YOUR TURN</span>
            <strong>Got a problem worth solving?</strong>
            <span className={s.slotText}>Pitch it and we&apos;ll help you find a squad →</span>
          </a>
        </div>
      </section>
    </>
  );
}

function FeaturedProduct({ product: p }: { product: Product & { id: string } }) {
  const fallback = p.squad.map((m) => ({ handle: m.handle, name: prettyHandle(m.handle) }));
  return (
    <article id={p.id} className={s.feat}>
      <div className={s.featMain}>
        <span className={s.featTop}>
          <span className={s.featIcon} aria-hidden="true">
            <ExploreIcon width={26} height={26} color="#fff" />
          </span>
          <span className={s.featBadge}>FEATURED</span>
        </span>
        <h3 className={s.featName}>{p.name}</h3>
        <p className={s.featDesc}>{p.description ?? p.problem}</p>
        <div className={s.chips}>
          {p.stack.map((t) => (
            <span key={t}>{t}</span>
          ))}
          {p.builtInWeeks && (
            <span>
              Built in {p.builtInWeeks} week{p.builtInWeeks === 1 ? "" : "s"}
            </span>
          )}
          <span>{STATUS_LABEL[p.status]}</span>
        </div>
        <Suspense fallback={<SquadView members={fallback} />}>
          <LiveSquad squad={p.squad} />
        </Suspense>
        {(p.url || p.storyArticle) && (
          <div className={s.featActions}>
            {p.url && (
              <a className="btn btn-sm gbtn" href={p.url} target="_blank" rel="noopener noreferrer">
                Open {p.name}
              </a>
            )}
            {p.storyArticle && (
              <Link className="btn btn-sm btn-ghost" href={`/a/${p.storyArticle}`}>
                Read the build story
              </Link>
            )}
          </div>
        )}
      </div>
      <MockRoomBoard />
    </article>
  );
}

function ProductSlot({ product: p }: { product: Product & { id: string } }) {
  const live = p.status === "live";
  return (
    <article id={p.id} className={`${s.slot} ${live ? s.slotLive : ""}`}>
      {!live && (
        <svg className={s.bd} aria-hidden="true">
          <rect x="1" y="1" rx="23" fill="none" stroke="#A9A8B6" strokeWidth="1.5" strokeDasharray="8 4" />
        </svg>
      )}
      <span className={s.slotStatus}>{STATUS_LABEL[p.status].toUpperCase()}</span>
      <strong className={s.slotName}>{p.name}</strong>
      <span className={s.slotText}>{p.problem}</span>
      {(p.url || p.storyArticle) && (
        <span className={s.slotLinks}>
          {p.url && (
            <a href={p.url} target="_blank" rel="noopener noreferrer">
              Open {p.name} ↗
            </a>
          )}
          {p.storyArticle && <Link href={`/a/${p.storyArticle}`}>Build story →</Link>}
        </span>
      )}
    </article>
  );
}

async function LiveSquad({ squad }: { squad: Squad }) {
  const people = await getPeopleByHandle();
  const members = squad.map((m) => {
    const person = people.get(m.handle);
    return { handle: m.handle, name: person?.name ?? prettyHandle(m.handle), avatarUrl: person?.avatarUrl };
  });
  return <SquadView members={members} />;
}

function SquadView({ members }: { members: Member[] }) {
  const first = members.map((m) => m.name.split(/\s+/)[0]);
  const names = first.length > 1 ? `${first.slice(0, -1).join(", ")} & ${first[first.length - 1]}` : first[0];
  return (
    <div className={s.squad}>
      <span className={s.faces}>
        {members.map((m, i) => (
          <Link key={m.handle} href={`/people/${m.handle}`} title={m.name} style={{ marginLeft: i ? -8 : 0, borderRadius: "50%" }}>
            <Avatar
              name={m.name}
              src={m.avatarUrl}
              size={44}
              ring={SQUAD_RINGS[i % SQUAD_RINGS.length]}
              style={{ border: "3px solid #fff", boxSizing: "content-box" }}
            />
          </Link>
        ))}
      </span>
      <span className={s.builtBy}>
        Built by <strong>{names}</strong>
      </span>
    </div>
  );
}

/** Decorative room-booking mock from the design (BatNav, the first community product). */
function MockRoomBoard() {
  const rows: { room: string; slots: { left: string; width: string; bg: string; label: string; isNew?: boolean }[] }[] = [
    {
      room: "Kernel",
      slots: [
        { left: "0", width: "24%", bg: "#8B7BFF", label: "Standup" },
        { left: "50%", width: "25%", bg: "#7DD3FC", label: "Client sync" },
      ],
    },
    {
      room: "Pixel",
      slots: [
        { left: "12.5%", width: "37%", bg: "#FF9EC0", label: "Design crit" },
        { left: "62.5%", width: "25%", bg: "#FFD59E", label: "+ You", isNew: true },
      ],
    },
    {
      room: "Galaxy",
      slots: [
        { left: "25%", width: "25%", bg: "#9EF0D0", label: "1:1" },
        { left: "75%", width: "25%", bg: "#8B7BFF", label: "Table Talk" },
      ],
    },
    { room: "Aurora", slots: [{ left: "37.5%", width: "37.5%", bg: "#7DD3FC", label: "Sprint planning" }] },
  ];
  return (
    <div className={s.bn} aria-hidden="true">
      <div className={s.bnHead}>
        <span>Today · 4th floor</span>
        <span className={s.bnPills}>
          <span className={s.bnPill}>4 rooms</span>
          <span className={`${s.bnPill} ${s.bnFree}`}>2 free now</span>
        </span>
      </div>
      <div className={s.bnHours}>
        <span />
        <span>
          {["10", "11", "12", "1", "2", "3", "4", "5"].map((h) => (
            <span key={h}>{h}</span>
          ))}
        </span>
      </div>
      {rows.map((r) => (
        <div key={r.room} className={s.bnRow}>
          <span className={s.bnRoom}>{r.room}</span>
          <span className={s.bnTrack}>
            {r.slots.map((b) => (
              <span
                key={b.label}
                className={`${s.bnB} ${b.isNew ? s.bnNew : ""}`}
                style={{ left: b.left, width: b.width, background: b.bg, boxShadow: b.isNew ? "0 0 0 2px #fff" : undefined }}
              >
                {b.label}
              </span>
            ))}
          </span>
        </div>
      ))}
      <div className={s.bnFoot}>
        <span>Pixel · 3:00–4:00 PM</span>
        <span className={s.bnBook}>Book room</span>
      </div>
    </div>
  );
}
