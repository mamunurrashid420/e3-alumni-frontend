import { useEffect, type RefObject } from 'react'

const BLOCKED_SHORTCUT_KEYS = new Set(['c', 'a', 'p', 's', 'u'])

function prevent(event: Event) {
  event.preventDefault()
}

function blockShortcut(event: KeyboardEvent) {
  if ((event.ctrlKey || event.metaKey) && BLOCKED_SHORTCUT_KEYS.has(event.key.toLowerCase())) {
    event.preventDefault()
  }
}

/**
 * Discourages casual copying of the element's content: no context menu, copy, cut or drag inside it,
 * and Ctrl/Cmd + C, A, P, S, U are swallowed page-wide while it is mounted. A deterrent only: the
 * text is still in the DOM. Pair with the `select-none` class on the same element.
 */
export function useCopyDeterrents(ref: RefObject<HTMLElement | null>): void {
  useEffect(() => {
    const element = ref.current
    if (!element) {
      return
    }
    const events = ['contextmenu', 'copy', 'cut', 'dragstart'] as const
    events.forEach((name) => element.addEventListener(name, prevent))
    document.addEventListener('keydown', blockShortcut)
    return () => {
      events.forEach((name) => element.removeEventListener(name, prevent))
      document.removeEventListener('keydown', blockShortcut)
    }
  }, [ref])
}
