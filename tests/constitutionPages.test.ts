import { test } from 'node:test'
import assert from 'node:assert/strict'
import { flattenForReading, pathFromLocation, findEntry, domIdForPath } from '../src/lib/constitutionPages.ts'
import type { ConstitutionPage } from '../src/types/api.ts'

const page = (id: number, slug: string, children: ConstitutionPage[] = [], parent_id: number | null = null) =>
  ({ id, parent_id, title: slug, slug, content: '', sort_order: id, is_hidden: false, children })

const tree = [
  page(1, 'introduction', [page(2, 'publisher', [], 1), page(3, 'preamble', [], 1)]),
  page(4, 'articles', [page(5, 'article-1', [], 4)]),
]

test('flattens pages then their subpages in order', () => {
  assert.deepEqual(flattenForReading(tree).map((e) => e.path),
    ['introduction', 'introduction/publisher', 'introduction/preamble', 'articles', 'articles/article-1'])
})

test('reads the page path from the location', () => {
  assert.equal(pathFromLocation('/constitution'), null)
  assert.equal(pathFromLocation('/constitution/'), null)
  assert.equal(pathFromLocation('/constitution/articles/article-1'), 'articles/article-1')
  assert.equal(pathFromLocation('/constitution/articles/article-1/'), 'articles/article-1')
  assert.equal(pathFromLocation('/constitution/articles%2Farticle-1'), 'articles/article-1')
  assert.equal(pathFromLocation('/constitution/%E0%A6'), null) // malformed encoding does not throw
})

test('finds entries and misses hidden or unknown paths', () => {
  const entries = flattenForReading(tree)
  assert.equal(findEntry(entries, 'articles/article-1')?.page.id, 5)
  assert.equal(findEntry(entries, 'articles/article-99'), undefined)
  assert.equal(findEntry(entries, null), undefined)
})

test('builds dom ids without slashes', () => {
  assert.equal(domIdForPath('articles/article-1'), 'cp-articles--article-1')
})

test('leaves out hidden pages and the subpages of a hidden page', () => {
  const hidden = (p: ConstitutionPage) => ({ ...p, is_hidden: true })
  const withHidden = [
    page(1, 'introduction', [page(2, 'publisher', [], 1), hidden(page(3, 'preamble', [], 1))]),
    hidden(page(4, 'articles', [page(5, 'article-1', [], 4)])),
    page(6, 'appendix'),
  ]
  assert.deepEqual(flattenForReading(withHidden).map((e) => e.path), ['introduction', 'introduction/publisher', 'appendix'])
})
