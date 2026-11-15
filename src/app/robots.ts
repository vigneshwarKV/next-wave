import type { MetadataRoute } from "next";
import { SITE } from "@/lib/site";

// Only public article pages are meant to be crawled; everything else is behind sign-in.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/a/", disallow: "/" },
    host: SITE.url,
  };
}
