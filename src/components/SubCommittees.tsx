import { useEffect, useState } from 'react'
import { Link } from '@tanstack/react-router'
import { apiClient } from '@/api/client'
import type { CommitteeTerm, SubCommitteeMember, SubCommitteeSlug, TermRoster } from '@/types/api'
import { PreviousCommittees } from '@/components/PreviousCommittees'
import { SUB_COMMITTEES, findSubCommittee } from '@/lib/subCommittees'

/** The organising committee and sub-committees: one tab per committee, current term unless one is picked. */
export function SubCommittees({ committee, term: termId }: { committee: SubCommitteeSlug; term?: number }) {
  const info = findSubCommittee(committee)
  const [terms, setTerms] = useState<CommitteeTerm[]>([])
  // The last response, tagged with what it was for, so a stale one never shows.
  const [result, setResult] = useState<{
    key: string
    roster?: TermRoster<SubCommitteeMember>
    error?: string
  } | null>(null)
  const requestKey = `${committee}:${termId ?? ''}`

  useEffect(() => {
    apiClient
      .getCommitteeTerms()
      .then((res) => setTerms(res.data))
      .catch(() => setTerms([]))
  }, [])

  useEffect(() => {
    let stale = false
    const key = `${committee}:${termId ?? ''}`
    apiClient
      .getSubCommittee(committee, termId)
      .then((roster) => {
        if (!stale) setResult({ key, roster })
      })
      .catch(() => {
        if (!stale) setResult({ key, error: 'Failed to load data' })
      })
    return () => {
      stale = true
    }
  }, [committee, termId])

  const loading = result === null || result.key !== requestKey
  const error = loading ? null : result.error ?? null
  const items = loading ? [] : result.roster?.data ?? []
  const term = loading ? null : result.roster?.term ?? null

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <nav aria-label="Committees" className="mb-4 -mx-4 px-4 overflow-x-auto">
          <ul className="flex gap-2 w-max">
            {SUB_COMMITTEES.map((tab) => {
              const active = tab.slug === committee
              return (
                <li key={tab.slug}>
                  <Link
                    to="/committees/sub-committees/$committee"
                    params={{ committee: tab.slug }}
                    search={{ term: undefined }}
                    aria-current={active ? 'page' : undefined}
                    className={
                      active
                        ? 'inline-block whitespace-nowrap rounded-full bg-[#3B60C9] px-4 py-2 text-sm font-medium text-white'
                        : 'inline-block whitespace-nowrap rounded-full border border-[#3B60C9]/40 bg-white px-4 py-2 text-sm text-[#3B60C9] hover:bg-[#3B60C9]/10'
                    }
                  >
                    {tab.shortLabel}
                  </Link>
                </li>
              )
            })}
          </ul>
        </nav>

        <div className="bg-white rounded-lg shadow-lg overflow-hidden">
          <div className="bg-primary-custom text-white px-6 py-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold">
                {info?.label}
                {term ? ` ${term.label}` : ''}
              </h1>
              {term != null && !term.is_current ? (
                <Link
                  to="/committees/sub-committees/$committee"
                  params={{ committee }}
                  search={{ term: undefined }}
                  className="inline-block text-sm sm:text-base mt-1 opacity-90 hover:underline"
                >
                  ← Current committee
                </Link>
              ) : (
                <p className="text-sm sm:text-base mt-1 opacity-90">Committee members</p>
              )}
            </div>
            {!loading && (
              <PreviousCommittees
                terms={terms}
                basePath="/committees/sub-committees/$committee"
                params={{ committee }}
                shownTermId={term?.id ?? null}
              />
            )}
          </div>
          <div className="p-4 sm:p-6">
            {loading && (
              <div className="flex justify-center py-12">
                <div className="w-8 h-8 border-4 border-gray-200 border-t-primary-custom rounded-full animate-spin" />
              </div>
            )}
            {error && <p className="text-center py-8 text-red-600">{error}</p>}
            {!loading && !error && term == null && (
              <p className="text-center py-8 text-black">No committee to display.</p>
            )}
            {!loading && !error && term != null && items.length === 0 && (
              <p className="text-center py-8 text-black">No members to display.</p>
            )}
            {!loading && !error && items.length > 0 && (
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {items.map((row) => (
                  <article
                    key={row.id}
                    className="flex flex-col rounded-xl border border-gray-200 bg-white shadow-sm overflow-hidden transition-shadow hover:shadow-md"
                  >
                    <div className="flex justify-center pt-6 pb-2">
                      {row.photo ? (
                        <img
                          src={row.photo}
                          alt=""
                          className="h-24 w-24 rounded-full object-cover ring-2 ring-gray-100"
                        />
                      ) : (
                        <div className="h-24 w-24 rounded-full bg-gray-100 flex items-center justify-center text-black/60 text-2xl font-medium">
                          {row.name.charAt(0)}
                        </div>
                      )}
                    </div>
                    <div className="px-4 pb-4 text-center space-y-1 text-black">
                      <h3 className="font-semibold text-black">{row.name}</h3>
                      {row.designation && <p className="text-sm font-medium text-black">{row.designation}</p>}
                      {(row.ssc_batch != null || row.village) && (
                        <p className="text-sm text-black">
                          {[row.ssc_batch != null ? `SSC ${row.ssc_batch}` : null, row.village]
                            .filter(Boolean)
                            .join(' · ')}
                        </p>
                      )}
                      {row.occupation && <p className="text-sm text-black">{row.occupation}</p>}
                      {row.mobile_number && (
                        <p className="text-sm text-black">
                          <a href={`tel:${row.mobile_number}`} className="hover:underline">
                            {row.mobile_number}
                          </a>
                        </p>
                      )}
                      {row.duties && (
                        <p className="pt-2 text-sm text-black/80 whitespace-pre-line text-left">{row.duties}</p>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
