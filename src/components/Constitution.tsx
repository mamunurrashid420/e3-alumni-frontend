import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useRouter, useRouterState } from '@tanstack/react-router'
import logoImage from '@/assets/alumni/logo.jpg'
import { apiClient } from '@/api/client'
import type { ConstitutionPage } from '@/types/api'
import { findEntry, flattenForReading, pathFromLocation, type ReadingEntry } from '@/lib/constitutionPages'
import { BookletFrame } from '@/components/constitution/BookletFrame'
import { ConstitutionHtml } from '@/components/constitution/ConstitutionHtml'
import { ConstitutionToc } from '@/components/constitution/ConstitutionToc'
import { ImageViewer } from '@/components/constitution/ImageViewer'
import { SECTION_SCROLL_MARGIN } from '@/components/constitution/layout'
import { constitutionUrl, replaceConstitutionUrl, scrollToEntry } from '@/components/constitution/scrollToEntry'
import { useCurrentEntry } from '@/components/constitution/useCurrentEntry'
import { useCopyDeterrents } from '@/components/constitution/useCopyDeterrents'

const BANGLA_FONT_STACK = '"Nirmala UI", "Noto Sans Bengali", "Noto Serif Bengali", sans-serif'

type LoadState = { status: 'loading' } | { status: 'error' } | { status: 'ready'; pages: ConstitutionPage[] }

function hasContent(html: string | null): html is string {
  return html !== null && html.trim() !== ''
}

/** Memoised: moving between sections re-renders the page, but each entry and the image handler stay the same. */
const EntrySection = memo(function EntrySection({
  entry,
  onImageClick,
}: {
  entry: ReadingEntry
  onImageClick: (image: { src: string; alt: string }) => void
}) {
  const isTopLevel = entry.parent === null
  return (
    <section id={entry.domId} data-constitution-entry={entry.path} className={SECTION_SCROLL_MARGIN}>
      {isTopLevel ? (
        <h2 className="mt-10 mb-4 text-center text-xl font-bold text-[#111827] underline underline-offset-8">
          {entry.page.title}
        </h2>
      ) : (
        <h3 className="mt-6 mb-1 text-lg font-bold text-[#111827]">{entry.page.title}</h3>
      )}
      {hasContent(entry.page.content) && <ConstitutionHtml html={entry.page.content} onImageClick={onImageClick} />}
    </section>
  )
})

/**
 * The constitution as one continuous scroll of the admin-managed pages. Every page has its own URL
 * (/constitution/<page> or /constitution/<page>/<subpage>); the address bar follows the reader without
 * adding history entries.
 */
export function Constitution() {
  const [attempt, setAttempt] = useState(0)
  const [load, setLoad] = useState<LoadState>({ status: 'loading' })
  const [notFound, setNotFound] = useState(false)
  const [image, setImage] = useState<{ src: string; alt: string } | null>(null)
  const router = useRouter()
  const pageRef = useRef<HTMLDivElement>(null)
  const initialScrollDone = useRef(false)

  useCopyDeterrents(pageRef)

  useEffect(() => {
    let stale = false
    apiClient
      .getConstitutionPages()
      .then((res) => {
        if (!stale) setLoad({ status: 'ready', pages: res.data })
      })
      .catch(() => {
        if (!stale) setLoad({ status: 'error' })
      })
    return () => {
      stale = true
    }
  }, [attempt])

  const retry = () => {
    setLoad({ status: 'loading' })
    setAttempt((value) => value + 1)
  }

  const entries = useMemo(() => (load.status === 'ready' ? flattenForReading(load.pages) : []), [load])
  const current = useCurrentEntry(entries)

  // Puts the reader where a URL points: its entry, or the top (with a notice when the page is unknown).
  const goToLocation = useCallback(
    (pathname: string) => {
      const path = pathFromLocation(pathname)
      const entry = findEntry(entries, path)
      if (entry) {
        scrollToEntry(entry.domId)
      } else {
        window.scrollTo(0, 0)
      }
      setNotFound(!entry && path !== null)
    },
    [entries],
  )

  // First render with data: go to the page named in the URL. Without a page, start at the top: the router
  // keeps the previous page's scroll position.
  useEffect(() => {
    if (entries.length === 0 || initialScrollDone.current) {
      return
    }
    const frame = requestAnimationFrame(() => {
      goToLocation(window.location.pathname)
      initialScrollDone.current = true
    })
    return () => cancelAnimationFrame(frame)
  }, [entries, goToLocation])

  // On leaving, reset to the top so the next page does not open part-way down this long document.
  useEffect(() => () => window.scrollTo(0, 0), [])

  // URLs this page put in the address bar itself; any other router location change while mounted (a
  // header link to /constitution, Back/Forward between constitution entries) is a navigation to follow.
  const ownUrls = useRef(new Set<string>())
  const syncUrl = useCallback(
    (path: string | null) => {
      if (replaceConstitutionUrl(router, path)) {
        ownUrls.current.add(constitutionUrl(path))
      }
    },
    [router],
  )

  const routerPathname = useRouterState({ select: (state) => state.location.pathname })
  useEffect(() => {
    if (!initialScrollDone.current || !/^\/constitution(?:\/|$)/.test(routerPathname)) {
      return
    }
    if (ownUrls.current.has(routerPathname)) {
      // Router locations arrive in order, so every earlier own URL is settled too.
      ownUrls.current.clear()
      return
    }
    const frame = requestAnimationFrame(() => goToLocation(routerPathname))
    return () => cancelAnimationFrame(frame)
  }, [routerPathname, goToLocation])

  // The address bar follows the reader once the initial scroll has placed the page.
  useEffect(() => {
    if (initialScrollDone.current) {
      syncUrl(current?.path ?? null)
    }
  }, [current, syncUrl])

  const choose = useCallback(
    (entry: ReadingEntry) => {
      if (scrollToEntry(entry.domId)) {
        syncUrl(entry.path)
      }
    },
    [syncUrl],
  )

  const closeImage = useCallback(() => setImage(null), [])

  const ready = load.status === 'ready' && entries.length > 0
  const currentPath = current?.path ?? null

  return (
    <div ref={pageRef} data-constitution-page className="select-none" style={{ fontFamily: BANGLA_FONT_STACK }}>
      <div data-print-notice className="hidden p-8 text-center text-lg text-[#111827] print:block">
        Printing is not available for this page.
      </div>

      {/* Mobile reading label, pinned under the site header (98px, 122px from sm). It is 18px tall, the gap
          SECTION_SCROLL_MARGIN leaves above a scrolled-to heading, and its negative margin keeps it out of the
          layout so showing or hiding it never moves the text. */}
      {ready && current && (
        <div
          data-constitution-reading-label
          className="sticky top-[98px] z-10 -mb-[18px] flex h-[18px] items-center border-b border-[#e5e7eb] bg-white px-4 text-[11px] leading-none text-[#374151] sm:top-[122px] lg:hidden print:hidden"
        >
          <span className="truncate">
            {current.parent ? `${current.parent.title} › ${current.page.title}` : current.page.title}
          </span>
        </div>
      )}

      <BookletFrame
        aside={
          ready ? (
            <ConstitutionToc entries={entries} currentPath={currentPath} onChoose={choose} variant="desktop" />
          ) : undefined
        }
      >
        <div className="text-[17px] text-[#111827]">
          {notFound && (
            <p
              role="alert"
              className="mb-6 rounded-lg border border-[#f59e0b] bg-[#fffbeb] px-4 py-3 text-center text-base text-[#92400e]"
            >
              Page not found. It may have been moved or hidden.
            </p>
          )}

          <div data-constitution-start className="mb-8 flex flex-col items-center gap-3 text-center">
            <img src={logoImage} alt="" className="h-20 w-20 rounded-full object-cover sm:h-24 sm:w-24" />
            <p className="text-xl font-bold sm:text-3xl">জাহাপুর মাধ্যমিক বিদ্যালয় অ্যালামনাই অ্যাসোসিয়েশন</p>
            <p className="text-xs font-semibold tracking-wide sm:text-base">
              JAHAPUR SECONDARY SCHOOL ALUMNI ASSOCIATION (JSSAA)
            </p>
            <h1 className="mt-1 border-y-2 border-[#111827] px-6 py-1 text-xl font-bold sm:text-2xl">গঠনতন্ত্র ২০২৬</h1>
          </div>

          {load.status === 'loading' && (
            <div className="flex justify-center py-12" aria-label="Loading">
              <div className="h-8 w-8 animate-spin rounded-full border-4 border-[#e5e7eb] border-t-[#3B60C9]" />
            </div>
          )}

          {load.status === 'error' && (
            <div className="flex flex-col items-center gap-3 py-12 text-center">
              <p className="text-base text-[#b91c1c]">Could not load the constitution.</p>
              <button
                type="button"
                onClick={retry}
                className="rounded-lg bg-[#3B60C9] px-4 py-2 text-sm text-white hover:bg-[#2d4ba3]"
              >
                Try again
              </button>
            </div>
          )}

          {load.status === 'ready' && entries.length === 0 && (
            <p className="py-12 text-center text-base text-[#374151]">The constitution has not been published yet.</p>
          )}

          {ready && (
            <>
              <div className="lg:hidden">
                <ConstitutionToc entries={entries} currentPath={currentPath} onChoose={choose} variant="mobile" />
              </div>
              <div data-constitution-text className="pb-4">
                {/* setImage is a state setter, so EntrySection's props stay equal across renders. */}
                {entries.map((entry) => (
                  <EntrySection key={entry.path} entry={entry} onImageClick={setImage} />
                ))}
              </div>
            </>
          )}
        </div>
      </BookletFrame>

      <ImageViewer image={image} onClose={closeImage} />
    </div>
  )
}
