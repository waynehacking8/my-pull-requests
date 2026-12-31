# Handoff: prs.wayne.is-a.dev

## State (2026-11-05)

- Static Nuxt 4 site on GitHub Pages, custom domain prs.wayne.is-a.dev (is-a.dev record points at waynehacking8.github.io; HTTPS enforced).
- `.github/workflows/pages.yml` rebuilds on push and every 10 minutes, started by the Cloudflare dispatcher (`tools/dispatcher`, workflow_dispatch); GitHub's cron is the fallback. Pushes also run `pnpm lint && pnpm typecheck && pnpm test`; dispatch and cron runs skip them. Build job has `contents: read, pages: read`; only the deploy job holds `pages: write` and `id-token: write`.
- Two pages: `/` (my PRs, `server/api/contributions.ts`) and `/reviews` (others' PRs, issues and RFCs I commented on or reviewed, `server/api/reviews.ts`, folding logic in `server/utils/reviews.ts`). Both payloads go through `memoFor` (`server/utils/memo.ts`, in memory, 5 minutes), so one build calls GitHub once per payload. Do not switch to `defineCachedEventHandler`: Nitro persists that cache in `node_modules/.cache`, and the next local build then republishes old data and ignores env changes.
- For search engines and agents: canonical links on both pages, `/sitemap.xml` (named in robots.txt) and `/llms.txt`, the wall as plain text. Pages answers `/reviews` with a redirect to `/reviews/`, so every address we give out ends in the slash.
- `useLiveRecords()` polls `/api/contributions.json` and `/api/reviews.json` on both pages and only moves data forward.
- Excluded from both walls: `is-a-dev/register`, this repo, `chihmingyang/cs2680` (EXCLUDE_REPOS in the workflow). Matching is case-insensitive.

- `/api/contributions.json` feeds the portfolio's Patches page (waynehacking8.github.io, `hooks/patches.py`). Keep PR_COUNT above the real open plus merged total, or that page undercounts.

## Local build

`NUXT_GITHUB_TOKEN=$(gh auth token) GITHUB_USERNAME=waynehacking8 HIDE_PRIVATE_REPOS=true PR_COUNT=500 EXCLUDE_REPOS=is-a-dev/register,waynehacking8/my-pull-requests,chihmingyang/cs2680 NUXT_PUBLIC_SITE_URL=https://prs.wayne.is-a.dev pnpm exec nuxi generate`

On Windows, serve `.output/public` with `python -m http.server -d <path>` started from another directory, or the next generate fails with EBUSY.

## Traps

- `vue-tsc --noEmit` on the root tsconfig checks nothing (`"files": []`); use `pnpm typecheck` (nuxi typecheck).
- Never render relative times at build time: the prerendered text goes stale and breaks hydration. `PullRequest.vue` writes the date and fills "x ago" on the client.
- GitHub Pages cannot set security headers; scanners will report HSTS, CSP and frame headers missing.
- Scheduled workflows are disabled by GitHub after 60 days without repository activity; a push re-enables them.

## Supply chain

- Actions pinned to commit SHAs; checkout has `persist-credentials: false`. `.github/dependabot.yml` covers github-actions (7-day cooldown) and npm (pnpm, 3-day cooldown) weekly.
- This repo is a fork (atinux/my-pull-requests), so Dependabot version updates had to be switched on by hand in Settings → Advanced Security (done 2026-11-05). Alerts and security fixes are on.
- npm Dependabot cooldown is 3 days (GitHub's default, written out). Dependabot passes it to pnpm as `minimum-release-age`, which also rejects versions the lockfile already pins while they are younger than the window, so an npm update job fails with ERR_PNPM_NO_MATCHING_VERSION if the lockfile was refreshed with a fresh release in the last 3 days. 7 days broke every weekly job. It clears on its own.
- `pnpm.overrides` force patched glob, minimatch, node-forge and tar, which the nitropack, @vercel/nft and listhen chains still resolve to older versions. glob goes one major above what @vercel/nft asks for (^14). Build time only: neither ships in the static output. Drop an override once `pnpm audit` stays clean without it.
- TypeScript stays on 6.0: @typescript-eslint takes less than 6.1 and vue-tsc (through @volar/typescript) less than 7.
- GitHub runs the `*/10` cron far less often than asked (a few times a day). The Cloudflare Worker in `tools/dispatcher` (live since 2026-11-06) starts `pages.yml` every 10 minutes and the portfolio's `deploy.yml` hourly through workflow_dispatch; GitHub's cron stays as the fallback. Its token expires 2027-11-06: renew before then (steps in `tools/dispatcher/README.md`), or both sites quietly drop back to GitHub's slow cron.
- If the page says stale while every `pages.yml` run succeeds, compare `generatedAt` in `/api/contributions.json` with the latest run's artifact. Pages keys deployments by commit SHA (`pages_build_version` is `GITHUB_SHA`, and deploy-pages polls `/pages/deployments/<sha>`), so a refresh run that redeploys the same commit cannot see its own failure. On 2026-11-10 the record for `0600650` broke at the 20:10 UTC deploy: Pages served the 20:01 build for 8 hours while every run reported success, and a later rerun of that commit got `deployment_failed`. Fix: push any commit; a rerun of another older commit (`2670bf4`) still went live. GitHub's trigger for the broken record is not visible from here. Since 2026-11-11 the deploy job ends with a check that the live `generatedAt` equals this build's, so a stall turns runs red (and sends GitHub's failure email) instead of staying silent.

## Open

- Formal reviews come per contribution year; issue comments stop at 1,000 (MAX_COMMENT_PAGES).
