/**
 * Validates everything under content/. Runs in CI on every PR.
 *   pnpm content:check
 */
import fs from "node:fs";
import path from "node:path";
import {
  CONTENT_DIR,
  ContentError,
  loadArticles,
  loadCharchas,
  loadAllModerators,
  loadMeetups,
  loadProducts,
  loadSessions,
  loadSpotlight,
  loadTableTalks,
} from "../src/lib/content/load";

const errors: string[] = [];
let count = 0;

function check(label: string, fn: () => unknown[]) {
  try {
    const items = fn();
    count += items.length;
    console.log(`  ✓ ${label.padEnd(12)} ${items.length}`);
    return items;
  } catch (e) {
    if (e instanceof ContentError) errors.push(e.message);
    else errors.push(`${label}: ${(e as Error).message}`);
    console.log(`  ✗ ${label}`);
    return [];
  }
}

// Every file in a collection must parse, so validate them one by one to report all problems at once.
function eachFile(dir: string, loader: () => unknown[]) {
  const full = path.join(CONTENT_DIR, dir);
  if (!fs.existsSync(full)) return check(dir, () => []);
  return check(dir, loader);
}

console.log("Checking content/ …");
const articles = check("articles", () => loadArticles({ includeDrafts: true })) as ReturnType<typeof loadArticles>;
eachFile("meetups", loadMeetups);
eachFile("spotlight", loadSpotlight);
eachFile("chai", loadCharchas);
eachFile("table-talks", loadTableTalks);
eachFile("sessions", loadSessions);
eachFile("moderators", loadAllModerators);
const products = eachFile("products", loadProducts) as ReturnType<typeof loadProducts>;

// Cross-references
const slugs = new Set(articles.map((a) => a.slug));
const badSlug = /[^a-z0-9-]/;
for (const a of articles) {
  if (badSlug.test(a.slug)) errors.push(`content/articles/${a.slug}: folder name must be lower-case words separated by dashes`);
}
for (const p of products) {
  if (p.storyArticle && !slugs.has(p.storyArticle)) {
    errors.push(`content/products/${p.id}.json: storyArticle "${p.storyArticle}" doesn't match any folder in content/articles/`);
  }
}

if (errors.length) {
  console.error(`\n${errors.length} problem(s) found:\n`);
  for (const e of errors) console.error(`✗ ${e}\n`);
  process.exit(1);
}
console.log(`\nAll good — ${count} item(s) checked.`);
