// Runs after "vite build". GitHub Pages only serves files that exist, so every
// page gets its own copy of dist/index.html, with its own title, description
// and link preview. Also writes 404.html and sitemap.xml.
import fs from "fs";
import path from "path";

const dist = path.join(process.cwd(), "dist");
const generated = path.join(process.cwd(), "src", "data", "generated");
const site = JSON.parse(fs.readFileSync(path.join(generated, "site.json"), "utf8"));
const posts = JSON.parse(fs.readFileSync(path.join(generated, "posts.json"), "utf8"));
const template = fs.readFileSync(path.join(dist, "index.html"), "utf8");

const escapeHtml = (value) =>
  value.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

function replaceTag(html, pattern, tag) {
  if (!pattern.test(html)) throw new Error(`index.html has no tag matching ${pattern}`);
  return html.replace(pattern, () => tag);
}

function setMeta(html, attribute, name, value) {
  return replaceTag(
    html,
    new RegExp(`<meta ${attribute}="${name}"[^>]*>`),
    `<meta ${attribute}="${name}" content="${escapeHtml(value)}" />`,
  );
}

const canonical = template.match(/<link rel="canonical" href="([^"]+)"/);
if (!canonical) throw new Error("index.html has no canonical link");
const siteUrl = canonical[1]; // ends with "/"

function writePage({ route, title, description, image, article }) {
  const url = `${siteUrl}${route}/`;
  let html = replaceTag(
    template,
    /<title>[^<]*<\/title>/,
    `<title>${escapeHtml(`${title} - ${site.name}`)}</title>`,
  );
  html = replaceTag(html, /<link rel="canonical"[^>]*>/, `<link rel="canonical" href="${escapeHtml(url)}" />`);
  html = setMeta(html, "property", "og:url", url);
  html = setMeta(html, "property", "og:title", title);
  html = setMeta(html, "name", "twitter:title", title);
  if (description) {
    html = setMeta(html, "name", "description", description);
    html = setMeta(html, "property", "og:description", description);
    html = setMeta(html, "name", "twitter:description", description);
  }
  if (image) {
    const imageUrl = new URL(image, siteUrl).href;
    html = setMeta(html, "property", "og:image", imageUrl);
    html = setMeta(html, "name", "twitter:image", imageUrl);
    html = setMeta(html, "name", "twitter:card", "summary_large_image");
  }
  if (article) html = setMeta(html, "property", "og:type", "article");

  const file = path.join(dist, route, "index.html");
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, html);
}

const pages = [
  { route: "publications", title: "Publications", description: `Publications by ${site.name}.` },
  { route: "blog", title: "Blog", description: `Blog posts by ${site.name}.` },
  ...posts.map((post) => ({
    route: `blog/${post.slug}`,
    title: post.title,
    description: post.summary,
    image: post.cover,
    article: true,
  })),
];
pages.forEach(writePage);

// Served for any unknown address; the app then shows its "not found" page.
fs.writeFileSync(
  path.join(dist, "404.html"),
  replaceTag(template, /<link rel="canonical"[^>]*>/, '<meta name="robots" content="noindex" />'),
);

const urls = [siteUrl, ...pages.map((page) => `${siteUrl}${page.route}/`)];
fs.writeFileSync(
  path.join(dist, "sitemap.xml"),
  '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    urls.map((url) => `  <url><loc>${escapeHtml(url)}</loc></url>\n`).join("") +
    "</urlset>\n",
);
console.log(`✅ Wrote ${pages.length} pages, 404.html and sitemap.xml`);
