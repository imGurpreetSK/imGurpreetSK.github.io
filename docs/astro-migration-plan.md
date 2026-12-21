# gurpreetsk.com: Hugo to Astro migration plan

Written 2026-12-20. Status: executed on branch `astro-migration`; see Execution notes at the end.

## Goal

Rebuild www.gurpreetsk.com on the latest Astro (7.5.2), starting from cassidoo's blahg template, with no change to any public URL or feed, and with your uncommitted work left untouched. New sections (landing page, Now, Projects, TIL, musings feed, per-tag feeds, Contact me) come in later releases.

## Decisions (from the planning session)

| # | Decision |
|---|---|
| Q1 | First release ports what exists: Home, About, Posts, Musings, tags. New sections later. |
| Q2 | Editing through blahg's TinaCMS, connected to Tina Cloud. |
| Q3 | Every current URL keeps working at the same path. |
| Q4 | Same repo (imGurpreetSK/imGurpreetSK.github.io), GitHub Pages, custom domain unchanged. |
| Q5 | Light/dark follows the reader's system setting; code blocks get matching light and dark themes. |
| Q6 | TIL (later) becomes a /til/ section with its own feed; the two existing TIL posts stay at /posts/. |
| Q7 | blahg's look with light tweaks (colours, title, nav). |
| Q8 | /atom.xml and /feed.json stay at the same URLs, posts only. |
| Q9 | Astro's built-in Shiki highlighter. |
| Q10 | Images stay under /assets/... as plain files. |
| Q11 | Per-tag feeds join the later list. |
| Q12 | Contact me page (later): email and social links, no form. |
| Q13 | Per-tag feeds (later): posts only. |
| Q14 | Remove the Google Drive resume link from About. |

## Safety rules for this run

- Your main working tree is not modified. Today it has two uncommitted changes, and both stay exactly as they are:
  - `content/about/_index.md` (modified: new "Initiatives I've proudly shipped" section)
  - `content/posts/One Box, Seven Containers.md` (untracked)
- All work happens in a separate git worktree, `.worktrees/astro-migration/`, on a new branch `astro-migration` created from `main` (commit ef7fc15). The folder is hidden from your main tree through `.git/info/exclude`, a local-only file.
- Committed drafts (`dont-help-llms-impersonate-you`, `why-not-use-shared-preferences`, `impending-layoffs`) move over with `draft = true` and stay unpublished.
- Nothing is pushed, merged into `main` or deployed in this run. Cutover is a separate step that needs your go-ahead.
- `node_modules` is installed and the site built in a scratch copy outside your folder, so no Linux-only binaries land in your repo. Run `npm ci` once on your Mac before `npm run dev`.

## Target layout (branch `astro-migration`)

```
content/                 unchanged paths, so history and links stay intact
  _index.md              home intro
  about/_index.md        About (resume link removed)
  posts/**/*.md          18 published posts + 2 drafts, incl. book-notes/radical-candor/
  musings/*.md           9 published + 1 draft
public/
  assets/...             moved from static/assets (same URLs)
  robots.txt
src/
  content.config.ts      collections: posts, musings, pages
  pages/                 routes listed below
  components/, layouts/, style/   from blahg, adapted
tina/config.js           posts, musings, pages collections
.github/workflows/deploy.yml     Astro build to GitHub Pages
.env.example             TINA_CLIENT_ID=<tina-cloud-keys-1>, TINA_TOKEN=<tina-cloud-keys-2>
docs/astro-migration-plan.md     this plan
```

Removed from the branch: `hugo.toml`, `layouts/`, `archetypes/`, `assets/`, `data/`, `i18n/`, `resources/`, `.hugo_build.lock`, the `themes/maverick` submodule and `.gitmodules`, `static/css` and `static/fonts` (blahg's look replaces them), `content/tags/hugo/index.md` (theme stub, see step 3) and the Hugo workflow.

## Steps

### 0. Isolate
1. Create worktree `.worktrees/astro-migration` on branch `astro-migration` from `main`; add `.worktrees/` to `.git/info/exclude`.
2. Commit this plan as `docs/astro-migration-plan.md`.

### 1. Bring in blahg
1. Copy blahg at commit cac2cfd (2026-12-10, MIT) into the worktree. Keep its LICENSE as `LICENSE-blahg` and credit it in the footer.
2. Bump `astro` to 7.5.2 (Node 22.23.4 or newer); keep `@astrojs/rss`, TinaCMS 3.x and `@tinacms/cli` 4.x.
3. Drop Netlify-specific bits; set `site` to `https://www.gurpreetsk.com`.

### 2. Content model
1. Keep files where they are under `content/`. Collections: `posts` (`content/posts/**/*.md`), `musings` (`content/musings/*.md`), `pages` (`_index.md` files).
2. Schema follows your Hugo front matter: `title`, `date`, `draft`, `author`, `tags`, optional `description`. blahg's `slug`, `added` and `updated` fields are not used.
3. Keep the TOML (`+++`) front matter if Astro 7 and Tina both read it; check this first. If either can't, convert to YAML with the same fields.
4. Slugs match Hugo: lower-cased file path, underscores kept, e.g. `listening-to-memory-events-using-onTrimMemory.md` → `/posts/listening-to-memory-events-using-ontrimmemory/`.
5. Drafts are excluded from pages, lists, tags, feeds and the sitemap.
6. Replace the one Hugo shortcode (`{{< figure >}}` in radical-candor) with a Markdown image beside the post. Keep the raw HTML (`<br>`, `<div>`) in older posts that came from Medium.

### 3. Routes (same as today)
`/`, `/about/`, `/posts/`, `/posts/<slug>/` (including `/posts/book-notes/radical-candor/`), `/musings/`, `/musings/<slug>/`, `/tags/`, `/tags/<tag>/`, `404`. blahg's `/post/` and `/tag/` routes are renamed to match. `/tags/hugo/` came from an empty theme stub, not from a tagged post. It is dropped unless a published post carries the tag.

### 4. Feeds and sitemap (same URLs)
1. `/atom.xml`: RSS 2.0, posts only, newest first, full HTML, `guid` = post URL, as today, so readers don't show old posts again.
2. `/feed.json`: JSON Feed 1, posts only, item `id` = SHA-1 of the title, as today. Fix the broken date format so it's valid RFC 3339.
3. `/sitemap.xml` generated at the same path (Astro's sitemap add-on would move it to `/sitemap-index.xml`); `robots.txt` points to it.
4. blahg's `/rss.xml` is not published.

### 5. Markdown and theme
1. Shiki with a light and a dark theme, switched by `prefers-color-scheme` (Q5). Code fences without a language stay plain.
2. External links keep opening in a new tab, as your current link hook does.
3. blahg's CSS and breakout grid, with tweaks: title "Gurpreet's thoughts", nav Home / About / Posts / Musings, accent colours, your favicon. Page titles, meta description, canonical URL, Open Graph tags and BlogPosting structured data carry over from your current head template.
4. Home: your intro from `content/_index.md` followed by the latest 10 posts, as today.

### 6. TinaCMS
1. Collections for posts, musings and the two pages. Tags become a free-form list (blahg limits them to a fixed set); TOML front matter configured if kept.
2. Media root `public/assets`, so uploads land beside your existing images.
3. Branch from `GITHUB_REF_NAME` (falls back to `main`). blahg's Tina search key is removed, so only two keys are needed.
4. Keys: `TINA_CLIENT_ID` and `TINA_TOKEN`. `.env.example` (committed) and `.env` (git-ignored) hold the placeholders `<tina-cloud-keys-1>` and `<tina-cloud-keys-2>`. CI reads them from GitHub secrets of the same names.
5. Scripts: `npm run dev` (Tina + Astro), `npm run build` (Tina + Astro, for CI), `npm run build:site` (Astro only, no keys needed).

### 7. Deploy workflow
Replace `hugo.yaml` with `deploy.yml`: on push to `main` → checkout → Node 24 → `npm ci` → `npm run build` with the two Tina secrets → upload `dist/` → `deploy-pages`. Pages source stays "GitHub Actions"; the custom domain setting is untouched.

### 8. Verify (before reporting back)
1. `npm run build:site` succeeds with no warnings about content.
2. Every URL in the live sitemap (63) exists in the build, except `/tags/hugo/` (dropped on purpose): 62 pages.
3. `/atom.xml` and `/feed.json` parse, hold 18 items each, and their `guid` / `id` values match today's.
4. Images under `/assets/...` and the radical-candor figure resolve; Kotlin blocks are highlighted in both themes.
5. Internal links resolve. One existing broken link is reported, not fixed: `/posts/kotlin-serialization-getting-started` in `kotlinx-serialization-process-working.md`.
6. Screenshots of home, a post and a musing in light and dark.
7. The main working tree's `git status` is identical before and after.

## Cutover (needs your go-ahead; not part of this run)
The live checklist for this step is `docs/BEFORE-MERGE.md`.

All changes stay on the `astro-migration` branch until you have tested them locally; nothing reaches `main` before that.

1. Test locally in `.worktrees/astro-migration`: `npm ci`, then `npm run build:site && npm run preview` (no keys needed), and `npm run dev` once the Tina keys are in `.env`.
2. Create a Tina Cloud project linked to imGurpreetSK/imGurpreetSK.github.io; add the site URL; copy the client ID and token.
3. Replace `<tina-cloud-keys-1>` / `<tina-cloud-keys-2>` in `.env`, and add GitHub secrets `TINA_CLIENT_ID` and `TINA_TOKEN`.
4. In your main tree, delete the untracked Hugo build folder `public/` (git refuses to merge over it), then commit or stash the two uncommitted files. `One Box, Seven Containers.md` has no front matter yet; Astro won't build while it sits in `content/posts/` without at least `title`, `date` and `draft = true`.
5. Merge `astro-migration` into `main` and push; watch the Actions run; check the live URLs and both feeds.
6. Roll back if needed: revert the merge commit and push; the Hugo workflow returns with it.

## Later releases (backlog)
Landing page with four proof points, Now page with home snippet, Projects, /til/ with its own feed, musings feed, per-tag feeds (posts only), Contact me page with email and social links.

## Risks
- **Tina Cloud before cutover:** Tina Cloud only knows branches it has indexed. CI builds may need `--skip-cloud-checks` until `main` carries the Tina schema; this is checked in step 6.
- **TOML front matter support:** unverified for Astro 7 and Tina; step 2.3 checks it, with YAML as the fallback.
- **Rehype plugins:** Astro 7's default Markdown processor (Sätteri) doesn't run rehype plugins. If the external-link behaviour needs one, the site switches to the optional unified pipeline.
- **GitButler:** your repo has GitButler branches. Work stays on a plain git worktree and branch, and `main` is not touched.

## Execution notes (2026-12-20)

- Astro 7.5.2 and TinaCMS 3.15 both read the TOML (`+++`) front matter as-is; no content was converted.
- Content edits on the branch: the resume link was removed from About; the radical-candor `{{< figure >}}` became a Markdown image, with the image moved to `public/posts/book-notes/radical-candor/images/` (same URL as before); the tag `coding challenge` became `coding-challenge`, matching its URL.
- External links open in a new tab through a small Sätteri plugin in `astro.config.mjs`, with no switch to the unified pipeline.
- `robots.txt` now points to this site's sitemap; the Hugo theme's file pointed to another site's.
- Results: 62 of the 63 live URLs are built (all but `/tags/hugo/`). `/atom.xml` and `/feed.json` each carry 18 posts with the same `guid`s and `id`s as today. There's one broken internal link, which already exists today: `/posts/kotlin-serialization-getting-started` in `kotlinx-serialization-process-working.md`.
- Drafts appear only under `npm start` / `npm run dev`, marked "(draft)"; builds leave them out.
