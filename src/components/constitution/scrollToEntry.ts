import type { AnyRouter } from '@tanstack/react-router'

/** URL of a constitution page, e.g. '/constitution/articles/article-5'; the start page for null. */
export function constitutionUrl(path: string | null): string {
  return path === null ? '/constitution' : `/constitution/${path}`
}

/**
 * Points the address bar at a constitution page without adding a history entry. It goes through the
 * router (not window.history) so the router's own location stays in step: a later link to /constitution
 * is then a real navigation instead of a no-op "same URL". `resetScroll: false` stops the router from
 * scrolling to the top after the change. Returns whether a navigation was started.
 */
export function replaceConstitutionUrl(router: AnyRouter, path: string | null): boolean {
  const url = constitutionUrl(path)
  // Compared without a trailing slash, as the router does: '/constitution/x/' already is '/constitution/x'.
  if (router.latestLocation.pathname.replace(/\/+$/, '') === url) {
    return false
  }
  void router.navigate({ href: url, replace: true, resetScroll: false, ignoreBlocker: true })
  return true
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
