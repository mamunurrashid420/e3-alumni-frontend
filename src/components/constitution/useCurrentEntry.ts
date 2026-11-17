import { useEffect, useState } from 'react'
import type { ReadingEntry } from '@/lib/constitutionPages'

/** Marks the title block above the first page; while it is the first thing in the band, no entry is current. */
const START_MARKER = 'data-constitution-start'

/**
 * The entry being read: of the sections inside the band just below the sticky header, the first in
 * reading order. Null while the title block is the first thing in the band (the start of the document).
 * The last entry is kept while the band is momentarily empty.
 */
export function useCurrentEntry(entries: ReadingEntry[]): ReadingEntry | null {
  const [current, setCurrent] = useState<ReadingEntry | null>(null)

  useEffect(() => {
    if (entries.length === 0) {
      return
    }
    const byPath = new Map(entries.map((entry) => [entry.path, entry]))
    // The title block sorts before every entry.
    const order = new Map<string | null, number>(entries.map((entry, index) => [entry.path, index]))
    order.set(null, -1)
    const inBand = new Set<string | null>()

    const observer = new IntersectionObserver(
      (records) => {
        for (const record of records) {
          const target = record.target as HTMLElement
          const path = target.hasAttribute(START_MARKER) ? null : (target.dataset.constitutionEntry ?? null)
          if (record.isIntersecting) {
            inBand.add(path)
          } else {
            inBand.delete(path)
          }
        }
        if (inBand.size === 0) {
          return
        }
        const first = [...inBand].sort((a, b) => (order.get(a) ?? 0) - (order.get(b) ?? 0))[0]
        setCurrent(first === null ? null : (byPath.get(first) ?? null))
      },
      { rootMargin: '-160px 0px -65% 0px' },
    )
    document
      .querySelectorAll<HTMLElement>(`[data-constitution-entry], [${START_MARKER}]`)
      .forEach((target) => observer.observe(target))
    return () => observer.disconnect()
  }, [entries])

  return current
}
