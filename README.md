# wmivikas.github.io

Personal academic website of Vikas Kumar, live at <https://wmivikas.github.io>.

Built on the [Showlit](https://github.com/pm25/showlit) template (React, Vite,
Tailwind), trimmed to an About page and a Publications page.

## Updating the website

**Everything you change is in one file: [`config/content.yaml`](config/content.yaml).**
Edit it, commit, push. About two minutes later the site is updated.

| To change… | Edit in `config/content.yaml` |
| --- | --- |
| Name, email, location, the line under your name | `profile:` |
| The About Me text | `profile:` → `biography:` |
| News | `news:` |
| Education / work experience | `education:` / `workExperience:` |
| Publications (and which appear on the home page) | `publications:` |
| Talks, service, skills | `talks:` / `services:` / `skills:` |
| Order of sections on the home page, or hiding one | `homepage:` |
| Browser-tab title, search-engine description | `site:` |

The file has comments and a copy-ready example for every kind of entry.
Three rules cover almost every mistake:

1. **Indent with spaces, never tabs.** Copy an existing entry and change its
   values; that keeps the indentation right.
2. **Put text in `"double quotes"`**, and write a quote *inside* text as `\"`.
3. **An empty list `[]` is fine** — that section simply hides itself.

### Images

- **Profile photo:** replace `public/images/profile.jpg` (keep the name), or put
  a new file in `public/images/` and set `profileImage: "/images/yourfile.jpg"`.
- **Tab icon:** replace `public/images/tab_icon.png`. For phone home screens,
  also replace `public/images/apple-touch-icon.png` (180×180, no transparency).
- **Logos** for education or talks: put the file in `public/images/` and write
  `logo: "/images/name.png"`, or paste a full `https://` image link.

### Blog posts

Each post is one folder in `public/blog/`. The folder name becomes the address:
`public/blog/cods-2026/` is <https://wmivikas.github.io/#/blog/cods-2026>.

1. Make a folder, e.g. `public/blog/my-post/` (lowercase letters, numbers, `-`).
2. Put the text in it as `index.md`, starting with this block (`summary` and
   `cover` are optional):

   ```
   ---
   title: "My post"
   date: "2026-12-21"
   summary: "One line shown in the list."
   cover: "cover.gif"
   ---
   ```

3. Put the images in the same folder and write `![description](cover.gif)`.
4. Commit and push. The Blog page lists posts newest first.

## If a change doesn't appear

Open the repository's **Actions** tab on GitHub.

- **Green tick:** the site is published. Refresh with `Ctrl+Shift+R`.
- **Red cross:** the build stopped because of a mistake, and **your live site
  still shows the previous version** — a typo can't take it down. GitHub also
  emails you. Click the failed run → **build** → the red step, and read the
  message: it names the line in `content.yaml` to fix, for example:

  ```
  ❌ config/content.yaml is not valid YAML at line 87, column 26
  ❌ Unknown section "educaton:" in config/content.yaml.
  src/data/news.ts: Property 'text' is missing ...   (a news entry has no text:)
  ```

  Fix the line, commit and push again.

## Previewing on your computer (optional)

Needs [Node.js 22](https://nodejs.org/).

```bash
npm ci          # once
npm run dev     # live preview at http://localhost:5173, reloads as you edit
npm run build   # the same check GitHub runs before publishing
```

## How it fits together

- `config/content.yaml` — all content.
- `scripts/` — turn the YAML into typed data in `src/data/` (generated on every
  build; not committed, never edit it).
- `src/types/content.ts` — the expected shape of every entry. This is what makes
  a missing or misspelled field fail the build instead of breaking the page.
- `src/pages/` — the About and Publications pages; `src/pages/home/sections/`
  holds one file per home-page section.
- `.github/workflows/ci.yaml` — builds and publishes on every push to `main`.
  GitHub Pages must be set to **Source: GitHub Actions** (Settings → Pages).

## Credits

Template: [Showlit](https://github.com/pm25/showlit) by pm25, MIT licence (see
[`LICENSE`](LICENSE)). The footer credit is kept as the template author asks.
