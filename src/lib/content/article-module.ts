import type { ComponentType } from "react";
import type { Article } from "./load";

/**
 * Loads an article's component from content/articles/<slug>/index.(mdx|tsx).
 * The template-literal imports let the bundler include every article at build time.
 */
export async function loadArticleComponent(article: Pick<Article, "slug" | "format">): Promise<ComponentType> {
  const mod =
    article.format === "mdx"
      ? await import(`@content/articles/${article.slug}/index.mdx`)
      : await import(`@content/articles/${article.slug}/index.tsx`);
  return mod.default as ComponentType;
}
