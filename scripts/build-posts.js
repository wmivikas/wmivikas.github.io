// Turns every public/blog/<name>/index.md into an entry of src/data/posts.ts.
// <name> is the post's address: /blog/<name>/. Images sit next to index.md
// and are written in the text as ![description](file.gif).
import fs from "fs";
import path from "path";
import yaml from "js-yaml";
import { Marked } from "marked";

const blogDir = path.join(process.cwd(), "public", "blog");
const dataDir = path.join(process.cwd(), "src", "data");
const site = JSON.parse(fs.readFileSync(path.join(dataDir, "generated", "site.json"), "utf8"));

function fail(message) {
  console.error(`\n❌ ${message}\n`);
  process.exit(1);
}

function readPost(slug) {
  const name = `public/blog/${slug}/index.md`;
  const folder = path.join(blogDir, slug);
  const file = path.join(folder, "index.md");
  if (!/^[a-z0-9-]+$/.test(slug)) fail(`Blog folder "${slug}": use only a-z, 0-9 and "-" in the name.`);
  if (!fs.existsSync(file)) fail(`${name} not found.`);

  const match = fs.readFileSync(file, "utf8").match(/^\uFEFF?---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);
  if (!match) fail(`${name} must start with a title/date block between two "---" lines.`);

  let meta;
  try {
    meta = yaml.load(match[1]) ?? {};
  } catch (error) {
    fail(`${name}: the block at the top is not valid: ${error.reason || error.message}`);
  }
  if (!meta.title) fail(`${name}: title is missing.`);
  // YAML reads an unquoted 2026-12-21 as a Date.
  const date = meta.date instanceof Date ? meta.date.toISOString().slice(0, 10) : String(meta.date ?? "");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(Date.parse(date))) {
    fail(`${name}: date must look like "2026-12-21".`);
  }

  // Full links stay as they are; file names point into the post's folder.
  const resolve = (href) => {
    if (/^([a-z][a-z0-9+.-]*:|\/|#)/i.test(href)) return href;
    if (!fs.existsSync(path.join(folder, decodeURI(href)))) fail(`${name}: file "${href}" is not in the folder.`);
    return `${site.base ?? "/"}blog/${slug}/${href}`;
  };

  const marked = new Marked({
    walkTokens(token) {
      if (token.type === "image" || token.type === "link") token.href = resolve(token.href);
    },
  });
  const html = marked
    .parse(match[2])
    .replace(/<a href="http/g, '<a target="_blank" rel="noopener noreferrer" href="http');

  return {
    slug,
    title: String(meta.title),
    date,
    summary: meta.summary ? String(meta.summary) : null,
    cover: meta.cover ? resolve(String(meta.cover)) : null,
    html,
  };
}

const slugs = fs.existsSync(blogDir)
  ? fs.readdirSync(blogDir, { withFileTypes: true }).filter((entry) => entry.isDirectory()).map((entry) => entry.name)
  : [];
const posts = slugs.map(readPost).sort((a, b) => b.date.localeCompare(a.date));

// Read by build-pages.js.
fs.writeFileSync(
  path.join(dataDir, "generated", "posts.json"),
  JSON.stringify(posts.map(({ html: _html, ...rest }) => rest), null, 2),
);

fs.writeFileSync(
  path.join(dataDir, "posts.ts"),
  "// Generated from public/blog/ by scripts/build-posts.js. Do not edit.\n" +
    'import type { Post } from "@/types/content";\n\n' +
    `export const posts: Post[] = ${JSON.stringify(posts, null, 2)};\n`,
);
console.log(`✅ Generated src/data/posts.ts (${posts.length} post${posts.length === 1 ? "" : "s"})`);
