import { joinURL, withTrailingSlash } from 'ufo'
import { getRequestURL } from 'h3'

export default defineEventHandler(async (event) => {
  const domain = useRuntimeConfig(event).public.siteUrl || getRequestURL(event).origin
  const [{ prs }, { threads }] = await Promise.all([
    $fetch<Contributions>('/api/contributions'),
    $fetch<Reviews>('/api/reviews'),
  ])

  // The day the list itself last changed. The build time would claim a change every
  // 10 minutes, and search engines stop trusting such a date.
  const latest = (dates: string[]) => dates.map(d => new Date(d).toISOString()).sort().at(-1)?.slice(0, 10)
  const pages = [
    { loc: withTrailingSlash(domain), lastmod: latest(prs.map(prActivityAt)) },
    { loc: joinURL(domain, '/reviews/'), lastmod: latest(threads.map(t => t.lastAt)) },
  ]

  appendHeader(event, 'Content-Type', 'application/xml')
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.map(p => `  <url><loc>${escapeHtml(p.loc)}</loc>${p.lastmod ? `<lastmod>${p.lastmod}</lastmod>` : ''}</url>`).join('\n')}
</urlset>
`
})
