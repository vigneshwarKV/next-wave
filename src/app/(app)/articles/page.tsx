import Link from "next/link";
import type { CSSProperties } from "react";
import { Avatar } from "@/components/avatar";
import { Backdrop } from "@/components/backdrop";
import { ArrowUpRightIcon } from "@/components/icons";
import { getArticles, type Article } from "@/lib/content";
import { formatDate } from "@/lib/format";
import { SITE } from "@/lib/site";
import styles from "./articles.module.css";

export const metadata = { title: "Articles" };

const WRITE_URL = SITE.repoUrl ? `${SITE.repoUrl}/blob/main/CONTRIBUTING.md` : SITE.slackHelpUrl;
const DEFAULT_ACCENT = "#6D5BFF";

function authorLine(authors: Article["authors"]) {
  const names = authors.map((a) => a.name);
  if (names.length <= 2) return names.join(" & ");
  return `${names[0]}, ${names[1]} +${names.length - 2}`;
}

function ArticleCard({ article, featured }: { article: Article; featured?: boolean }) {
  const accent = article.accent ?? DEFAULT_ACCENT;
  return (
    <Link
      href={`/a/${article.slug}`}
      className={`${styles.card} ${featured ? styles.featured : ""}`}
      style={{ "--acc": accent } as CSSProperties}
    >
      <div className={styles.art} aria-hidden="true">
        <span className={styles.blobA} />
        <span className={styles.blobB} />
        <span className={styles.lines}>
          <span style={{ width: "72%" }} />
          <span style={{ width: "54%" }} />
          <span style={{ width: "64%" }} />
        </span>
      </div>
      <div className={styles.chips}>
        <span className={styles.chip}>{formatDate(article.date)}</span>
        {article.readingMinutes && <span className={styles.chip}>{article.readingMinutes} min read</span>}
      </div>
      <div className={styles.body}>
        {article.draft && <span className={styles.draft}>DRAFT · not visible in production</span>}
        <h2 className={styles.title}>{article.title}</h2>
        <p className={styles.summary}>{article.summary}</p>
        {article.tags.length > 0 && (
          <div className={styles.tags}>
            {article.tags.slice(0, 3).map((t) => (
              <span key={t}>#{t}</span>
            ))}
          </div>
        )}
        <div className={styles.foot}>
          <span style={{ display: "flex" }}>
            {article.authors.slice(0, 3).map((a, i) => (
              <Avatar
                key={a.handle}
                name={a.name}
                size={30}
                style={{ marginLeft: i ? -8 : 0, border: "2px solid #fff", boxSizing: "content-box" }}
              />
            ))}
          </span>
          <span className={styles.byline}>{authorLine(article.authors)}</span>
          <ArrowUpRightIcon className={styles.go} width={20} height={20} />
        </div>
      </div>
    </Link>
  );
}

export default async function ArticlesPage() {
  const articles = await getArticles("article");

  return (
    <>
      <Backdrop orbs={["#A5B4FC", "#FFB3CB"]} height={800} />

      <section className={styles.section}>
        <div className={`rise ${styles.head}`}>
          <div>
            <div className="eyebrow" style={{ color: "var(--accent)" }}>
              WRITE · SHARE
            </div>
            <h1 className={styles.h1}>
              Article<span className="serif-i" style={{ color: "var(--accent)" }}>s</span>
            </h1>
            <p className={styles.lede}>
              Long-form writing by people across KeyValue. Posts are published through pull requests, and every one
              gets a public link you can share on LinkedIn.
            </p>
          </div>
          <a className="btn" href={WRITE_URL} style={{ height: 52, padding: "0 24px", fontSize: 16 }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <path d="M12 5v14M5 12h14" />
            </svg>
            Write an article
          </a>
        </div>

        {articles.length > 0 ? (
          <div className={`rise d1 ${styles.grid}`}>
            {articles.map((a, i) => (
              <ArticleCard key={a.slug} article={a} featured={i === 0 && articles.length > 2} />
            ))}
          </div>
        ) : (
          <div className={`rise d1 ${styles.empty}`}>
            <span className={styles.emptyIcon} aria-hidden="true">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16zM13.5 6.5l4 4" />
              </svg>
            </span>
            <h2 className={styles.emptyTitle}>
              No articles <span className="serif-i">yet</span>
            </h2>
            <p className={styles.summary} style={{ maxWidth: 460, textAlign: "center" }}>
              Be the first to publish. Open a pull request with your post and it will show up here, with a public link
              to share.
            </p>
            <a className="btn gbtn" href={WRITE_URL}>
              Write the first one
            </a>
          </div>
        )}
      </section>
    </>
  );
}
