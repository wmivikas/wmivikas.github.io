import fs from "fs";
import path from "path";
import yaml from "js-yaml";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig, type Plugin } from "vite";

import site from "./src/data/generated/site.json";

const escapeHtml = (value: string) =>
  value.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

// Fills the %...% placeholders in index.html from config/content.yaml, so the
// page title, description and link-preview tags never need editing by hand.
function contentMeta(): Plugin {
  return {
    name: "content-meta",
    transformIndexHtml(html) {
      const content = yaml.load(fs.readFileSync(path.resolve(__dirname, "config/content.yaml"), "utf8")) as {
        profile?: { profileImage?: string };
      };

      const [owner = ""] = (site.repoUrl ?? "").replace(/^https:\/\/github\.com\//, "").split("/");
      const siteUrl = site.repoName?.endsWith(".github.io")
        ? `https://${site.repoName}/`
        : `https://${owner}.github.io/${site.repoName}/`;

      const image = content.profile?.profileImage ?? "";
      const imageUrl = /^https?:\/\//.test(image) ? image : siteUrl + image.replace(/^\//, "");

      const values: Record<string, string> = {
        SITE_NAME: site.name ?? "",
        SITE_DESCRIPTION: site.description ?? "",
        SITE_AUTHOR: site.author ?? "",
        SITE_URL: siteUrl,
        SITE_IMAGE: imageUrl,
        BASE: site.base ?? "/",
      };

      return html.replace(/%([A-Z_]+)%/g, (match, key: string) =>
        key in values ? escapeHtml(values[key]) : match,
      );
    },
  };
}

// https://vite.dev/config/
export default defineConfig({
  base: site.base,
  plugins: [react(), tailwindcss(), contentMeta()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
      "/src": path.resolve(__dirname, "src"),
    },
  },
});
