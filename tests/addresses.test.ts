import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const read = (path: string) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8')

test('each page names its own address, and the sitemap lists it', () => {
  const sitemap = read('server/routes/sitemap.xml.ts')
  assert.match(read('app/pages/index.vue'), /rel: 'canonical', href: `\$\{origin\}\/`/)
  assert.match(sitemap, /withTrailingSlash\(domain\)/)
  assert.match(read('app/pages/reviews.vue'), /rel: 'canonical', href: `\$\{origin\}\/reviews\/`/)
  assert.match(sitemap, /'\/reviews\/'/)
})

test('robots.txt points at the sitemap, and the build writes both text files', () => {
  assert.match(read('public/robots.txt'), /^Sitemap: https:\/\/prs\.wayne\.is-a\.dev\/sitemap\.xml$/m)
  for (const route of ['/sitemap.xml', '/llms.txt']) assert.ok(read('nuxt.config.ts').includes(`'${route}'`))
})
