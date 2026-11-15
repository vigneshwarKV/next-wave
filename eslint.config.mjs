import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    // Posts are code written by contributors: they can design freely, but must stay
    // self-contained and can't reach into auth, data or the environment.
    files: ["content/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            { group: ["@/*", "!@/components/*"], message: "Posts can only import from their own folder (or @/components)." },
            { group: ["@/lib/*", "**/lib/supabase*", "@supabase/*"], message: "Posts can't access app data or auth." },
            { group: ["node:*", "fs", "fs/*", "child_process", "server-only", "next/headers", "next/server"], message: "Posts must be plain UI." },
            { group: ["../*"], message: "Import only files inside your own post folder." },
          ],
        },
      ],
      "no-restricted-properties": [
        "error",
        { object: "process", property: "env", message: "Posts can't read environment variables." },
        { object: "document", property: "cookie", message: "Posts can't read cookies." },
        { object: "window", property: "localStorage", message: "Posts can't use storage." },
      ],
      "no-restricted-globals": [
        "error",
        { name: "fetch", message: "Posts can't make network requests; embed data in the post instead." },
        { name: "localStorage", message: "Posts can't use storage." },
        { name: "eval", message: "Not allowed in posts." },
      ],
      "react/no-danger": "error",
      "@next/next/no-img-element": "off",
    },
  },
  globalIgnores([".next/**", "out/**", "build/**", "next-env.d.ts"]),
]);

export default eslintConfig;
