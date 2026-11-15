import type { MDXComponents } from "mdx/types";

/**
 * Global MDX components. Article typography comes from the `.prose-nw` wrapper
 * on the article page; authors can import their own components inside a post.
 */
const components: MDXComponents = {};

export function useMDXComponents(): MDXComponents {
  return components;
}
