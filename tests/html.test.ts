import { test } from 'node:test'
import assert from 'node:assert/strict'
import { escapeHtml, markdownText } from '../server/utils/html.ts'

// PR titles are editable by upstream maintainers, so the feed must not treat
// them as markup.
test('escapeHtml neutralises markup in a PR title', () => {
  assert.equal(
    escapeHtml(`<img src=x onerror="alert(1)"> & 'q'`),
    '&lt;img src=x onerror=&quot;alert(1)&quot;&gt; &amp; &#39;q&#39;',
  )
})

test('markdownText keeps a PR title inside its link', () => {
  assert.equal(markdownText('[Bugfix] a\n b](https://x.y)'), '\\[Bugfix\\] a b\\](https://x.y)')
})
