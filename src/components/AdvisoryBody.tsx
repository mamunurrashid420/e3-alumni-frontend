import { useEffect, useState } from 'react'
import { Link } from '@tanstack/react-router'
import { apiClient } from '@/api/client'
import type { AdvisoryBodyMember, CommitteeTerm, TermRoster } from '@/types/api'
import { PreviousCommittees } from '@/components/PreviousCommittees'

export function AdvisoryBody({ term: termId }: { term?: number }) {
  const [terms, setTerms] = useState<CommitteeTerm[]>([])
  // The last response, tagged with the term it was for, so a stale one never shows.
  const [result, setResult] = useState<{
    termId?: number
    roster?: TermRoster<AdvisoryBodyMember>
    error?: string
  } | null>(null)

  useEffect(() => {
    apiClient
      .getCommitteeTerms()
      .then((res) => setTerms(res.data))
      .catch(() => setTerms([]))
  }, [])

  useEffect(() => {
    let stale = false
    apiClient
      .getAdvisoryBody(termId)
      .then((roster) => {
        if (!stale) setResult({ termId, roster })
      })
      .catch(() => {
        if (!stale) setResult({ termId, error: 'Failed to load data' })
      })
    return () => {
      stale = true
    }
  }, [termId])

  const loading = result === null || result.termId !== termId
  const error = loading ? null : result.error ?? null
  const items = loading ? [] : result.roster?.data ?? []
  const term = loading ? null : result.roster?.term ?? null

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="bg-white rounded-lg shadow-lg overflow-hidden">
          <div className="bg-primary-custom text-white px-6 py-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold">
                Advisory Body{term ? ` ${term.label}` : ''}
              </h1>
              {term != null && !term.is_current ? (
                <Link
                  to="/about/advisory-body"
                  search={{ term: undefined }}
                  className="inline-block text-sm sm:text-base mt-1 opacity-90 hover:underline"
                >
                  ← Current advisory body
                </Link>
              ) : (
                <p className="text-sm sm:text-base mt-1 opacity-90">Advisory Body members</p>
              )}
            </div>
            {!loading && (
              <PreviousCommittees terms={terms} basePath="/about/advisory-body" shownTermId={term?.id ?? null} />
            )}
          </div>
          <div className="p-4 sm:p-6 overflow-x-auto">
            {loading && (
              <div className="flex justify-center py-12">
                <div className="w-8 h-8 border-4 border-gray-200 border-t-primary-custom rounded-full animate-spin" />
              </div>
            )}
            {error && (
              <p className="text-center py-8 text-red-600">{error}</p>
            )}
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
                      {row.designation && (
                        <p className="text-sm font-medium text-black">{row.designation}</p>
                      )}
                      {row.occupation && (
                        <p className="text-sm text-black">{row.occupation}</p>
                      )}
                      {row.mobile_number && (
                        <p className="text-sm text-black">
                          <a href={`tel:${row.mobile_number}`} className="hover:underline">
                            {row.mobile_number}
                          </a>
                        </p>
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
