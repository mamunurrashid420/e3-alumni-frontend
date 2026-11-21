import { Link } from '@tanstack/react-router'
import type { CommitteeTerm } from '@/types/api'

interface PreviousCommitteesProps {
  terms: CommitteeTerm[]
  basePath: '/about/executive-members' | '/about/advisory-body' | '/committees/sub-committees/$committee'
  /** Path params for a parameterised basePath. */
  params?: { committee: string }
  shownTermId: number | null
}

/** The term's years, unless its label already says them (e.g. a label of "2023–2026"). */
function termYears(term: CommitteeTerm): string | null {
  const start = term.starts_on.slice(0, 4)
  const end = term.ends_on.slice(0, 4)
  return term.label.includes(start) && term.label.includes(end) ? null : `${start} – ${end}`
}

/**
 * Links to every other started term, newest first (the API returns them in that order). Made to sit on the right of
 * a page's blue header bar.
 */
export function PreviousCommittees({ terms, basePath, params, shownTermId }: PreviousCommitteesProps) {
  const others = terms.filter((t) => t.id !== shownTermId)
  if (others.length === 0) {
    return null
  }

  return (
    <nav aria-label="Previous committees" className="flex flex-col gap-1.5 sm:items-end shrink-0">
      <h2 className="text-xs sm:text-sm font-medium uppercase tracking-wide opacity-90">Previous committees</h2>
      <ul className="flex flex-wrap gap-2 sm:justify-end">
        {others.map((term) => {
          const years = termYears(term)
          return (
            <li key={term.id}>
              <Link
                to={basePath}
                params={params}
                search={term.is_current ? { term: undefined } : { term: term.id }}
                className="inline-flex items-center rounded-md bg-white px-3 py-1.5 text-sm sm:text-base font-semibold text-[#3B60C9] shadow-sm hover:bg-white/90"
              >
                {term.label}
                {years && <span className="ml-1 font-normal">({years})</span>}
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
