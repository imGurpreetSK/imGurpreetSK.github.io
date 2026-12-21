# gurpreetsk.com

Personal site of Gurpreet Singh, built with [Astro](https://astro.build) from cassidoo's [blahg](https://github.com/cassidoo/blahg) template (MIT, see `LICENSE-blahg`), with [TinaCMS](https://tina.io) for editing.

## Content

- `content/posts/` posts, at `/posts/<file-name>/`
- `content/musings/` musings, at `/musings/<file-name>/`
- `content/til/` TIL notes, at `/til/<file-name>/`
- `content/projects/` projects (problem, role, result), listed on `/projects/`
- `content/now.md`, `content/contact.md` the Now and Contact pages; home proof points live in `content/_index.md` front matter
- `content/_index.md` home intro; `content/about/_index.md` About page
- Front matter is TOML (`+++`): `title`, `date`, `draft`, `author`, `tags`, optional `description`
- Images live in `public/assets/` and are linked as `/assets/...`

## Commands

| Command | What it does |
| --- | --- |
| `npm ci` | Install dependencies |
| `npm start` | Astro dev server at http://localhost:4321 (drafts shown, marked "(draft)") |
| `npm run dev` | Same, plus the Tina editor at http://localhost:4321/admin/index.html |
| `npm run build:site` | Build the site into `dist/` (no Tina keys needed) |
| `npm run preview` | Serve the built `dist/` |
| `npm run build` | Tina admin + site build, as CI runs it (needs the Tina keys) |

## Tina keys

Copy `.env.example` to `.env` and replace `<tina-cloud-keys-1>` (client ID), `<tina-cloud-keys-2>` (content token) and `<tina-cloud-keys-3>` (search token) with the values from your Tina Cloud project. For deploys, add `TINA_CLIENT_ID`, `TINA_TOKEN` and `TINA_SEARCH_TOKEN` as GitHub Actions repository secrets. The search token powers search in the Tina editor.

## Feeds and deploy

`/atom.xml` (RSS 2.0) and `/feed.json` (JSON Feed) carry posts only. Musings, TIL and each tag have their own RSS feeds: `/musings/atom.xml`, `/til/atom.xml` and `/tags/<tag>/atom.xml` (posts with that tag). Pushing to `main` runs `.github/workflows/deploy.yml`, which builds and deploys to GitHub Pages.
