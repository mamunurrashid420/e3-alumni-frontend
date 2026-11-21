import { useEffect, useState } from 'react'
import { Link } from '@tanstack/react-router'
import { apiClient } from '@/api/client'
import type { CommitteeTerm, ExecutiveCommitteeEntry, TermRoster } from '@/types/api'
import { PreviousCommittees } from '@/components/PreviousCommittees'

const LEADERSHIP_POSTS = ['President', 'Secretary General']

function MemberCard({ member, large = false }: { member: ExecutiveCommitteeEntry; large?: boolean }) {
  const name = member.name ?? ''
  const photoSize = large ? 'h-32 w-32' : 'h-24 w-24'

  return (
    <article className="flex flex-col rounded-xl border border-gray-200 bg-white shadow-sm overflow-hidden transition-shadow hover:shadow-md">
      <div className="flex justify-center pt-6 pb-2">
        {member.photo ? (
          <img src={member.photo} alt="" className={`${photoSize} rounded-full object-cover ring-2 ring-gray-100`} />
        ) : (
          <div
            className={`${photoSize} rounded-full bg-gray-100 flex items-center justify-center text-black/60 text-2xl font-medium`}
          >
            {name.charAt(0)}
          </div>
        )}
      </div>
      <div className="px-4 pb-4 text-center space-y-1 text-black">
        <h3 className={`font-semibold text-black ${large ? 'text-lg' : ''}`}>{name}</h3>
        {member.post && <p className="text-sm font-medium text-primary-custom">{member.post.name}</p>}
        {member.member_id && <p className="text-xs text-black/70">{member.member_id}</p>}
        {member.profession && <p className="text-sm text-black">{member.profession}</p>}
        {member.institute && <p className="text-sm text-black">{member.institute}</p>}
      </div>
    </article>
  )
}

export function ExecutiveMembers({ term: termId }: { term?: number }) {
  const [terms, setTerms] = useState<CommitteeTerm[]>([])
  // The last response, tagged with the term it was for, so a stale one never shows.
  const [result, setResult] = useState<{
    termId?: number
    roster?: TermRoster<ExecutiveCommitteeEntry>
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
      .getExecutiveCommittee(termId)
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
  const members = loading ? [] : result.roster?.data ?? []
  const term = loading ? null : result.roster?.term ?? null

  const leaders = LEADERSHIP_POSTS.flatMap((post) => members.filter((m) => m.post?.name === post))
  const others = members.filter((m) => !LEADERSHIP_POSTS.includes(m.post?.name ?? ''))
  const showingPastTerm = term != null && !term.is_current

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="bg-white rounded-lg shadow-lg overflow-hidden">
          <div className="bg-primary-custom text-white px-6 py-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold">
                Executive Committee{term ? ` ${term.label}` : ''}
              </h1>
              {showingPastTerm && (
                <Link
                  to="/about/executive-members"
                  search={{ term: undefined }}
                  className="inline-block text-sm sm:text-base mt-1 opacity-90 hover:underline"
                >
                  ← Current committee
                </Link>
              )}
            </div>
            {!loading && (
              <PreviousCommittees terms={terms} basePath="/about/executive-members" shownTermId={term?.id ?? null} />
            )}
          </div>
          <div className="p-4 sm:p-6 overflow-x-auto">
            {loading && (
              <div className="flex justify-center py-12">
                <div className="w-8 h-8 border-4 border-gray-200 border-t-primary-custom rounded-full animate-spin" />
              </div>
            )}
            {error && <p className="text-center py-8 text-red-600">{error}</p>}
            {!loading && !error && term == null && (
              <p className="text-center py-8 text-black">No committee to display.</p>
            )}
            {!loading && !error && term != null && members.length === 0 && (
              <p className="text-center py-8 text-black">No executive members to display.</p>
            )}
            {!loading && !error && members.length > 0 && (
              <>
                {leaders.length > 0 && (
                  <div className="grid gap-6 sm:grid-cols-2 max-w-2xl mx-auto mb-8">
                    {leaders.map((member) => (
                      <MemberCard key={member.id} member={member} large />
                    ))}
                  </div>
                )}
                {others.length > 0 && (
                  <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                    {others.map((member) => (
                      <MemberCard key={member.id} member={member} />
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
