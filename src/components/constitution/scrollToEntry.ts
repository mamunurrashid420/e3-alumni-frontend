/** URL of a constitution page, e.g. '/constitution/articles/article-5'; the start page for null. */
export function constitutionUrl(path: string | null): string {
  return path === null ? '/constitution' : `/constitution/${path}`
}

/**
 * Points the address bar at a constitution page without adding a history entry.
 * The router's own state object is kept so Back/Forward keep working.
 */
export function replaceConstitutionUrl(path: string | null): void {
  const url = constitutionUrl(path)
  if (window.location.pathname !== url) {
    window.history.replaceState(window.history.state, '', url)
  }
}

/** Scrolls to a constitution entry by dom id (its scroll-margin keeps it below the sticky site header). */
export function scrollToEntry(domId: string): boolean {
  const target = document.getElementById(domId)
  if (!target) {
    return false
  }
  target.scrollIntoView({ block: 'start' })
  return true
}
