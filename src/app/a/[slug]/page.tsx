import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Avatar } from "@/components/avatar";
import { LogoMark, Wordmark } from "@/components/logo";
import { loadArticle, loadArticles } from "@/lib/content/load";
import { loadArticleComponent } from "@/lib/content/article-module";
import { formatDate } from "@/lib/format";
import { SITE } from "@/lib/site";
import styles from "./article.module.css";

/**
 * PUBLIC article page — no sign-in needed (excluded from the proxy gate),
 * so it can be shared on LinkedIn and elsewhere.
 */
export function generateStaticParams() {
  const articles = loadArticles();
  if (articles.length === 0) throw new Error("Add at least one article under content/articles/");
  return articles.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: PageProps<"/a/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const article = loadArticle(slug);
  if (!article) return {};
  const authors = article.authors.map((a) => a.name);
  return {
    title: article.title,
    description: article.summary,
    authors: authors.map((name) => ({ name })),
    alternates: { canonical: `/a/${slug}` },
    robots: article.draft ? { index: false, follow: false } : undefined,
    openGraph: {
      type: "article",
      title: article.title,
      description: article.summary,
      url: `/a/${slug}`,
      siteName: SITE.name,
      publishedTime: article.date,
      authors,
    },
    twitter: { card: "summary_large_image", title: article.title, description: article.summary },
  };
}

export default function ArticlePage({ params }: PageProps<"/a/[slug]">) {
  return (
    <div className={styles.shell}>
      <header className={styles.bar}>
        <Link href="/" aria-label={`${SITE.name} home`} className={styles.brand}>
          <LogoMark size={22} />
          <Wordmark size={16} />
        </Link>
        <Link href="/" className="btn btn-sm gbtn">
          Open {SITE.name}
        </Link>
      </header>

      <Suspense fallback={<div className={styles.article} />}>
        <ArticleBody params={params} />
      </Suspense>

      <footer className={styles.foot}>
        <span>
          Published on <strong>{SITE.name}</strong> · a community by the people of KeyValue
        </span>
      </footer>
    </div>
  );
}

async function ArticleBody({ params }: { params: PageProps<"/a/[slug]">["params"] }) {
  const { slug } = await params;
  const article = loadArticle(slug);
  if (!article) notFound();
  const Post = await loadArticleComponent(article);
  const accent = article.accent ?? "#6D5BFF";

  return (
    <>
      {article.draft && <div className={styles.draft}>Draft · only visible on previews</div>}

      {article.layout === "full" ? (
        <Post />
      ) : (
        <article className={styles.article}>
          <div aria-hidden="true" className={styles.glow} style={{ background: accent }} />
          <header className={`${styles.head} rise`}>
            <span className={styles.kind} style={{ color: accent }}>
              {article.kind === "labz" ? `LABZ · ${article.labz?.type.toUpperCase()}` : "ARTICLE"}
            </span>
            <h1 className={styles.title}>{article.title}</h1>
            <p className={styles.summary}>{article.summary}</p>
            <div className={styles.byline}>
              <span className={styles.faces}>
                {article.authors.map((a, i) => (
                  <Avatar key={a.handle} name={a.name} size={40} style={{ marginLeft: i ? -10 : 0, border: "2px solid var(--paper)" }} />
                ))}
              </span>
              <span>
                <strong>{article.authors.map((a) => a.name).join(", ")}</strong>
                <span className={styles.meta}>
                  {formatDate(article.date)}
                  {article.readingMinutes ? ` · ${article.readingMinutes} min read` : ""}
                </span>
              </span>
            </div>
          </header>
          <div className="prose-nw">
            <Post />
          </div>
        </article>
      )}
    </>
  );
}
