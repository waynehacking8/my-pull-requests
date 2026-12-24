import { joinURL } from 'ufo'
import { getRequestURL } from 'h3'

// The wall as plain text, for an agent that would otherwise read the page's HTML.
export default defineEventHandler(async (event) => {
  const domain = useRuntimeConfig(event).public.siteUrl || getRequestURL(event).origin
  const [{ user, prs }, { threads }] = await Promise.all([
    $fetch<Contributions>('/api/contributions'),
    $fetch<Reviews>('/api/reviews'),
  ])

  const byRepo = new Map<string, PullRequest[]>()
  for (const pr of prs) byRepo.set(pr.repo, [...byRepo.get(pr.repo) ?? [], pr])
  const line = (pr: PullRequest) =>
    `- [#${pr.number} ${markdownText(pr.title)}](${pr.url}): ${pr.state}, ${prActivityAt(pr).slice(0, 10)}`

  appendHeader(event, 'Content-Type', 'text/plain; charset=utf-8')
  return `# ${user.name}: open source pull requests

> ${prs.length} pull requests to ${byRepo.size} projects, and ${threads.length} pull requests, issues and RFCs by others that ${user.name} reviewed or commented on. The date is the merge, or the opening when it is not merged.

- [Portfolio and blog](https://wayne.is-a.dev/)
- [Pull requests as JSON](${joinURL(domain, '/api/contributions.json')})
- [Reviews as JSON](${joinURL(domain, '/api/reviews.json')})
- [RSS](${joinURL(domain, '/feed.xml')})

${[...byRepo].sort((a, b) => b[1].length - a[1].length).map(([repo, list]) => `## ${repo}\n\n${list.map(line).join('\n')}`).join('\n\n')}
`
})
