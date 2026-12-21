# Before merging `astro-migration` into `main`

For later. Everything below waits until you've tested the site locally and are ready to go live.

## 1. Tina Cloud keys

- [ ] In `.env` (worktree root, git-ignored), replace:
  - `<tina-cloud-keys-1>` with your Tina Cloud **client ID** (`TINA_CLIENT_ID`)
  - `<tina-cloud-keys-2>` with your Tina Cloud **token** (`TINA_TOKEN`)
  - `<tina-cloud-keys-3>` with your Tina Cloud **search token** (`TINA_SEARCH_TOKEN`; Tina Cloud > project > API tokens, the search/indexer token)
- [ ] In GitHub, under imGurpreetSK/imGurpreetSK.github.io > Settings > Secrets and variables > Actions, add repository secrets `TINA_CLIENT_ID`, `TINA_TOKEN` and `TINA_SEARCH_TOKEN` with the same values.
- [ ] In the Tina Cloud project, confirm the repository is imGurpreetSK/imGurpreetSK.github.io and the site URL is https://www.gurpreetsk.com.

## 2. Main working tree clean-up

- [ ] Delete the untracked Hugo build folder `public/` in the main working tree. Git refuses to merge while it's there, because the branch now tracks `public/assets/`.
- [ ] Commit or stash your two uncommitted files:
  - `content/about/_index.md`: the "Initiatives I've proudly shipped" section. On this branch the resume link is removed from the same file, so expect a small merge to resolve.
  - `content/posts/One Box, Seven Containers.md`: add TOML front matter first, at least `title`, `date` and `draft = true`, or the Astro build stops on it.

## 3. Merge and deploy

- [ ] `git merge astro-migration` on `main`, then push.
- [ ] Watch the "Deploy site to Pages" run in GitHub Actions. If Tina reports a schema mismatch on the first run, wait for Tina Cloud to index `main`, then re-run the workflow (Actions > the run > Re-run jobs).
- [ ] Check the live site: home, a post, a musing, `/til/`, `/projects/`, `/now/`, `/contact/`, `/atom.xml`, `/feed.json`, `/sitemap.xml` and `/admin/index.html` (the Tina editor).
- [ ] To roll back: revert the merge commit and push; the Hugo workflow returns with it.

## 4. Content placeholders

Every placeholder starts with `TODO:` (check with `grep -rn "TODO:" content`). They show on the local site, in red on /projects/, and must be filled in or removed before merging:

- [ ] `content/now.md`: what you're working on right now
- [ ] `content/now.md`: what you're reading
- [ ] `content/now.md`: what you're learning
- [ ] `content/projects/unify-mobile-portfolio.md`: `result` (the outcome of unifying the portfolios and automating QA, with numbers if you have them)
- [ ] `content/projects/core-system.md`: `problem`
- [ ] `content/projects/retention-features.md`: `problem`
- [ ] `content/projects/stability-improvements.md`: `problem`
- [ ] `content/projects/ci-cd-costs.md`: `problem`, and which organization (`organization` is empty)
- [ ] `content/projects/gojek-driver-earnings.md`: `problem`
- [ ] All six project files: `period` is empty (optional, e.g. '2023 to 2024')
- [ ] Review the project titles (my labels) and the four proof points in `content/_index.md` (summaries reworded from your About page; evidence links to /tags/kotlin/, the Radical Candor notes, /projects/ and /about/)
- [ ] Fix the existing broken link in `content/posts/kotlinx-serialization-process-working.md`: `/posts/kotlin-serialization-getting-started` should be `/posts/kotlinx-serialization-getting-started/`.
