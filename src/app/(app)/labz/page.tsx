import { Backdrop } from "@/components/backdrop";
import { ComingSoon } from "@/components/coming-soon";
import { isLive } from "@/lib/features";
import { getArticles } from "@/lib/content";
import { formatMonthYear } from "@/lib/format";
import { SITE } from "@/lib/site";
import { LabzGrid, type LabzCard, type Palette } from "./labz-grid";
import s from "./page.module.css";
import { PlusIcon } from "@/components/icons";

export const metadata = { title: isLive("labz") ? "Labz" : "Coming soon" };

const TYPE_LABEL = { prototype: "Prototype", research: "Research", teardown: "Teardown", tool: "Tool" } as const;

// [card bg, blob a, blob b, tag fg, tag bg] — from the artboard's per-kind palettes
const PALETTE: Record<keyof typeof TYPE_LABEL | "in-progress" | "shelved", Palette> = {
  prototype: ["#E6FFFA", "#2DD4BF", "#A3E635", "#115E59", "#CCFBF1"],
  research: ["#FDF2F8", "#F472B6", "#A78BFA", "#9D174D", "#FCE7F3"],
  teardown: ["#FFF7ED", "#FB923C", "#F472B6", "#9A3412", "#FFEDD5"],
  tool: ["#F0F9FF", "#38BDF8", "#34D399", "#075985", "#E0F2FE"],
  "in-progress": ["#F5F3FF", "#8B7BFF", "#38BDF8", "#4338CA", "#EDE9FF"],
  shelved: ["#F7FEE7", "#A3E635", "#FACC15", "#3F6212", "#ECFCCB"],
};

const STATUS_LABEL = { "in-progress": "In progress", shelved: "Shelved — learnings inside" } as const;

const POST_URL = SITE.repoUrl ? `${SITE.repoUrl}/blob/main/CONTRIBUTING.md` : SITE.slackHelpUrl;

export default async function LabzPage() {
  if (!isLive("labz")) return <ComingSoon feature="labz" />;
  const posts = await getArticles("labz");
  const cards: LabzCard[] = [...posts]
    .sort((a, b) => b.date.localeCompare(a.date))
    .map((p) => {
      const type = p.labz?.type ?? "prototype";
      const status = p.labz?.status ?? "done";
      return {
        slug: p.slug,
        type,
        date: formatMonthYear(p.date),
        kind: TYPE_LABEL[type],
        status: status === "done" ? null : STATUS_LABEL[status],
        palette: PALETTE[status === "done" ? type : status],
        title: p.title,
        summary: p.summary,
        authors: p.authors.map((a) => a.name),
      };
    });

  return (
    <>
      <Backdrop orbs={["#5EEAD4", "#BEF264"]} height={800} />
      <section className={s.wrap}>
        <div className={`rise ${s.head}`}>
          <div>
            <div className={s.term}>
              ~/nextwave/labz $ ls experiments<span className={s.cursor} aria-hidden="true" />
            </div>
            <h1 className={s.h1}>
              Lab<span className="serif-i">z</span>
            </h1>
            <p className={s.lede}>
              Experiments, prototypes and research from people across KeyValue. Finished or not — post what you tried and
              what you learned.
            </p>
          </div>
          <a className={`btn ${s.post}`} href={POST_URL} target="_blank" rel="noopener noreferrer">
            <PlusIcon width={18} height={18} />
            Post an experiment
          </a>
        </div>

        <LabzGrid cards={cards} postUrl={POST_URL} />
      </section>
    </>
  );
}
