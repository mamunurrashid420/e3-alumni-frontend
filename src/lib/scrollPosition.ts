import type { AnyRouter, ParsedLocation, RouterHistory } from '@tanstack/react-router'

/** How long a page may keep growing (data and images arriving) before Back stops holding its position. */
const RESTORE_WINDOW_MS = 3000

const USER_INPUT_EVENTS = ['wheel', 'touchstart', 'pointerdown', 'keydown'] as const

/** Keeps the window at `top` while the page grows to its full height, until the reader takes over. Returns a stop function. */
function holdScroll(top: number): () => void {
  const apply = () => window.scrollTo(0, top)
  const observer = new ResizeObserver(apply)
  const stop = () => {
    observer.disconnect()
    window.clearTimeout(timer)
    USER_INPUT_EVENTS.forEach((name) => window.removeEventListener(name, stop))
  }
  const timer = window.setTimeout(stop, RESTORE_WINDOW_MS)
  USER_INPUT_EVENTS.forEach((name) => window.addEventListener(name, stop, { passive: true }))
  apply()
  observer.observe(document.body)
  return stop
}

/**
 * A followed link opens its page at the top (or at its #hash); Back/Forward returns to where the page was left.
 *
 * The router does neither by default, and its `scrollRestoration` option restores once, before the page's data has
 * loaded, which lands in the wrong place. URL replacements (the constitution page, while reading) are left alone.
 */
export function setupScrollPosition(router: AnyRouter): void {
  const positions = new Map<string, number>()
  const keyOf = (location: ParsedLocation) => location.state.__TSR_key ?? location.href
  let pending: 'top' | 'restore' | null = null
  let stopHolding = () => {}

  const history: RouterHistory = router.history
  history.subscribe(({ action }) => {
    if (action.type !== 'REPLACE') {
      pending = action.type === 'PUSH' ? 'top' : 'restore'
    }
  })

  router.subscribe('onBeforeLoad', ({ fromLocation }) => {
    stopHolding()
    if (fromLocation) {
      positions.set(keyOf(fromLocation), window.scrollY)
    }
  })

  router.subscribe('onResolved', ({ toLocation }) => {
    if (pending === 'restore') {
      stopHolding = holdScroll(positions.get(keyOf(toLocation)) ?? 0)
    } else if (pending === 'top' && !toLocation.hash) {
      window.scrollTo(0, 0)
    }
    pending = null
  })
}
