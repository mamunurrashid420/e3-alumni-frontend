import { useEffect, useState } from 'react'
import type { ReadingEntry } from '@/lib/constitutionPages'

/**
 * How far below a section's scrolled-to position (its scroll margin) its top may sit and still make it the
 * current entry. Must stay below the shortest distance between two entry tops (52px: an empty page's heading
 * plus the gap to the next heading), so a section landed by scrollIntoView is current even when the next
 * one starts right under it.
 */
const ACTIVATION_OFFSET = 32

/**
 * The entry being read: the last section whose top has reached the activation line, which sits just below
 * where a scrolled-to section lands (its scroll margin, read from the CSS so it follows the breakpoint).
 * A TOC click or deep link, even to an empty page, therefore keeps its own entry current. Null above the
 * first section (the title block at the start of the document).
 */
export function useCurrentEntry(entries: ReadingEntry[]): ReadingEntry | null {
  const [current, setCurrent] = useState<ReadingEntry | null>(null)

  useEffect(() => {
    if (entries.length === 0) {
      return
    }
    const sections = entries.map((entry) => document.getElementById(entry.domId))

    let frame = 0
    const update = () => {
      frame = 0
      const first = sections.find((section) => section !== null)
      if (!first) {
        return
      }
      const line = (parseFloat(getComputedStyle(first).scrollMarginTop) || 0) + ACTIVATION_OFFSET
      let found: ReadingEntry | null = null
      // Sections are in reading order, so their tops only grow: stop at the first one below the line.
      for (let index = 0; index < entries.length; index++) {
        const section = sections[index]
        if (!section) {
          continue
        }
        if (section.getBoundingClientRect().top > line) {
          break
        }
        found = entries[index]
      }
      setCurrent(found)
    }
    const schedule = () => {
      if (frame === 0) {
        frame = requestAnimationFrame(update)
      }
    }

    update()
    window.addEventListener('scroll', schedule, { passive: true })
    // A breakpoint change moves the line; images loading move the sections without a scroll.
    window.addEventListener('resize', schedule)
    const resizeObserver = new ResizeObserver(schedule)
    resizeObserver.observe(document.body)
    return () => {
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      resizeObserver.disconnect()
      cancelAnimationFrame(frame)
    }
  }, [entries])

  return current
}
