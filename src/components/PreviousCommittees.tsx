import { Link } from '@tanstack/react-router'
import type { CommitteeTerm } from '@/types/api'

interface PreviousCommitteesProps {
  terms: CommitteeTerm[]
  basePath: '/about/executive-members' | '/about/advisory-body' | '/committees/sub-committees/$committee'
  /** Path params for a parameterised basePath. */
  params?: { committee: string }
  shownTermId: number | null
}

/** Links to every other started term, newest first (the API returns them in that order). */
export function PreviousCommittees({ terms, basePath, params, shownTermId }: PreviousCommitteesProps) {
  const others = terms.filter((t) => t.id !== shownTermId)
  if (others.length === 0) {
    return null
  }

  return (
    <section className="mt-10 border-t border-gray-200 pt-6">
      <h2 className="text-lg font-semibold text-black mb-3">Previous committees</h2>
      <ul className="flex flex-wrap gap-3">
        {others.map((term) => (
          <li key={term.id}>
            <Link
              to={basePath}
              params={params}
              search={term.is_current ? { term: undefined } : { term: term.id }}
              className="inline-flex items-center rounded-md border border-gray-300 px-3 py-1.5 text-sm text-black hover:bg-gray-50"
            >
              {term.label}
              <span className="ml-1 text-black/60">
                ({term.starts_on.slice(0, 4)} – {term.ends_on.slice(0, 4)})
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}
