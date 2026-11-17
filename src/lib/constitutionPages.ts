import type { ConstitutionPage } from '../types/api.ts'

export interface ReadingEntry {
  page: ConstitutionPage
  parent: ConstitutionPage | null
  path: string
  domId: string
}

/** 'articles' for a page, 'articles/article-5' for a subpage. */
export function entryPath(page: ConstitutionPage, parent: ConstitutionPage | null): string {
  return parent ? `${parent.slug}/${page.slug}` : page.slug
}

export function domIdForPath(path: string): string {
  return 'cp-' + path.replaceAll('/', '--')
}

/**
 * Pages in reading order: a page, its subpages, then the next page. Input order is trusted. Hidden pages
 * and the subpages of a hidden page are left out (the API includes them for a signed-in super admin).
 */
export function flattenForReading(pages: ConstitutionPage[]): ReadingEntry[] {
  const entries: ReadingEntry[] = []
  const push = (page: ConstitutionPage, parent: ConstitutionPage | null) => {
    const path = entryPath(page, parent)
    entries.push({ page, parent, path, domId: domIdForPath(path) })
  }
  for (const page of pages) {
    if (page.is_hidden) continue
    push(page, null)
    for (const child of page.children ?? []) {
      if (!child.is_hidden) push(child, page)
    }
  }
  return entries
}

/** Page path after /constitution, or null for the start page or malformed input. */
export function pathFromLocation(pathname: string): string | null {
  const rest = pathname.replace(/^\/constitution(?=\/|$)/, '')
  let decoded: string
  try {
    decoded = decodeURIComponent(rest)
  } catch {
    return null
  }
  const path = decoded.replace(/^\/+|\/+$/g, '')
  return path === '' ? null : path
}

export function findEntry(entries: ReadingEntry[], path: string | null): ReadingEntry | undefined {
  if (path === null) return undefined
  return entries.find((entry) => entry.path === path)
}
