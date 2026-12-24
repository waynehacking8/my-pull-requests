# Pull requests, on one page

[prs.wayne.is-a.dev](https://prs.wayne.is-a.dev/) lists my pull requests to open source projects such as vLLM, SGLang,
TensorRT-LLM and FlashInfer, and the pull requests, issues and RFCs by others that I reviewed. It rebuilds every 10 minutes.

![Wei-Cheng (Wayne) Chiu is contributing](public/og.png)

The same data for programs: [`/api/contributions.json`](https://prs.wayne.is-a.dev/api/contributions.json),
[`/api/reviews.json`](https://prs.wayne.is-a.dev/api/reviews.json), [RSS](https://prs.wayne.is-a.dev/feed.xml) and
[`/llms.txt`](https://prs.wayne.is-a.dev/llms.txt).

## Features

- Your pull requests (the 50 most recent, or `PR_COUNT`), and the threads by others that you reviewed or commented on
- RSS feed, sitemap and llms.txt
- Only add your GitHub token to get started

## Setup

Make sure to install the dependencies with [pnpm](https://pnpm.io/installation#using-corepack):

```bash
pnpm install
```

Copy the `.env.example` file to `.env` and fill in your GitHub token:

```bash
cp .env.example .env
```

Create a GitHub token with no special scope on [GitHub](https://github.com/settings/personal-access-tokens/new) and set it in the `.env` file:

```bash
NUXT_GITHUB_TOKEN=<TOKEN>
```

If you want to customize the number of displayed PRs (Default: 50):
```bash
PR_COUNT=<NUMBER>
```

If you want to hide private repos:
```bash
HIDE_PRIVATE_REPOS=<BOOLEAN>
```

If you want to exclude specific orgs:
```bash
EXCLUDE_ORGS=<COMMA_SEPARATED_LIST>
```

If you want to exclude specific repos:
```bash
EXCLUDE_REPOS=<COMMA_SEPARATED_LIST>
```

## Development Server

Start the development server on `http://localhost:3000`:

```bash
pnpm dev
```

## Production

This fork is a static site on GitHub Pages. `.github/workflows/pages.yml` runs
`nuxi generate` on every push to `main` and every 10 minutes, with the workflow's
own `GITHUB_TOKEN`, so no token secret is needed. To set it up, choose
**GitHub Actions** as the Pages source in the repository settings.

Build the static site locally:

```bash
pnpm exec nuxi generate
```

## Credits

A fork of [atinux/my-pull-requests](https://github.com/atinux/my-pull-requests), which is inspired by [Anthony Fu](https://github.com/antfu)'s [releases.antfu.me](https://github.com/antfu/releases.antfu.me) project.

## License

[MIT](./LICENSE)
