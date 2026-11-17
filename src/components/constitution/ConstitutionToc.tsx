import { useEffect, useMemo, useRef, useState, type MouseEvent } from 'react'
import { flushSync } from 'react-dom'
import { ChevronDown } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { ReadingEntry } from '@/lib/constitutionPages'
import { constitutionUrl } from '@/components/constitution/scrollToEntry'

interface TocGroup {
  entry: ReadingEntry
  children: ReadingEntry[]
}

interface ConstitutionTocProps {
  entries: ReadingEntry[]
  currentPath: string | null
  onChoose: (entry: ReadingEntry) => void
  variant: 'desktop' | 'mobile'
}

/** Top-level pages with their subpages, in reading order. */
function groupEntries(entries: ReadingEntry[]): TocGroup[] {
  const groups: TocGroup[] = []
  for (const entry of entries) {
    if (entry.parent === null) {
      groups.push({ entry, children: [] })
    } else {
      groups.at(-1)?.children.push(entry)
    }
  }
  return groups
}

function TocList({
  groups,
  currentPath,
  onChoose,
}: {
  groups: TocGroup[]
  currentPath: string | null
  onChoose: (entry: ReadingEntry) => void
}) {
  const handleClick = (event: MouseEvent<HTMLAnchorElement>, entry: ReadingEntry) => {
    // Modified or non-primary clicks (new tab, new window, download) go to the real href.
    if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) {
      return
    }
    event.preventDefault()
    onChoose(entry)
  }

  return (
    <nav aria-label="সূচিপত্র" className="space-y-5 text-[15px]">
      {groups.map((group) => {
        const groupActive =
          currentPath !== null && (currentPath === group.entry.path || currentPath.startsWith(`${group.entry.path}/`))
        return (
          <div key={group.entry.path}>
            <a
              href={constitutionUrl(group.entry.path)}
              data-toc-link={group.entry.path}
              aria-current={currentPath === group.entry.path ? 'true' : undefined}
              onClick={(event) => handleClick(event, group.entry)}
              className={cn(
                'mb-1.5 block rounded-md px-2 text-xs font-bold uppercase tracking-wide text-[#6b7280] hover:text-[#111827]',
                groupActive && 'text-[#3B60C9] hover:text-[#3B60C9]',
              )}
            >
              {group.entry.page.title}
            </a>
            {group.children.length > 0 && (
              <ul className="space-y-0.5">
                {group.children.map((child) => {
                  const active = child.path === currentPath
                  return (
                    <li key={child.path}>
                      <a
                        href={constitutionUrl(child.path)}
                        data-toc-link={child.path}
                        aria-current={active ? 'true' : undefined}
                        onClick={(event) => handleClick(event, child)}
                        className={cn(
                          'block rounded-md px-2 py-1 leading-snug text-[#374151] hover:bg-[#f3f4f6] hover:text-[#111827]',
                          active && 'bg-[#3B60C9] text-white hover:bg-[#3B60C9] hover:text-white',
                        )}
                      >
                        {child.page.title}
                      </a>
                    </li>
                  )
                })}
              </ul>
            )}
          </div>
        )
      })}
    </nav>
  )
}

/** Contents list: top-level pages as group headings, subpages as links. Desktop sidebar or collapsible mobile panel. */
export function ConstitutionToc({ entries, currentPath, onChoose, variant }: ConstitutionTocProps) {
  const [open, setOpen] = useState(false)
  const scrollBox = useRef<HTMLDivElement>(null)
  const groups = useMemo(() => groupEntries(entries), [entries])

  // Mobile: close the panel first so its height is gone from the layout, then scroll.
  const chooseOnMobile = (entry: ReadingEntry) => {
    flushSync(() => setOpen(false))
    onChoose(entry)
  }

  // Desktop: keep the active link visible inside the sidebar's own scroll area.
  useEffect(() => {
    const box = scrollBox.current
    if (variant !== 'desktop' || !box || !currentPath) {
      return
    }
    const link = box.querySelector<HTMLElement>(`[data-toc-link="${CSS.escape(currentPath)}"]`)
    if (!link) {
      return
    }
    const linkTop = link.getBoundingClientRect().top - box.getBoundingClientRect().top + box.scrollTop
    if (linkTop < box.scrollTop || linkTop + link.offsetHeight > box.scrollTop + box.clientHeight) {
      box.scrollTop = linkTop - box.clientHeight / 3
    }
  }, [currentPath, variant])

  if (variant === 'desktop') {
    return (
      <div
        data-constitution-toc="desktop"
        ref={scrollBox}
        className="sticky top-[148px] max-h-[calc(100vh-168px)] overflow-y-auto rounded-xl bg-white/95 p-4 shadow-md print:hidden"
      >
        <p className="mb-3 px-2 text-lg font-bold text-[#111827]">সূচিপত্র</p>
        <TocList groups={groups} currentPath={currentPath} onChoose={onChoose} />
      </div>
    )
  }

  return (
    <div data-constitution-toc="mobile" className="mb-6 rounded-lg border border-[#d1d5db] print:hidden">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
        className="flex w-full items-center justify-between px-4 py-3 text-left text-base font-bold"
      >
        সূচিপত্র
        <ChevronDown className={cn('h-5 w-5 transition-transform', open && 'rotate-180')} aria-hidden />
      </button>
      {open && (
        <div className="max-h-[60vh] overflow-y-auto border-t border-[#e5e7eb] px-2 py-3">
          <TocList groups={groups} currentPath={currentPath} onChoose={chooseOnMobile} />
        </div>
      )}
    </div>
  )
}
