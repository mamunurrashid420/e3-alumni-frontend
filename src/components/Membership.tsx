import { useEffect, useState } from 'react'
import { Search } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { apiClient } from '@/api/client'
import type { PublicMember } from '@/types/api'

const PAGE_SIZE_OPTIONS = [10, 50, 100]

function getStatusLabel(type: string | null): string {
  switch (type) {
    case 'GENERAL':
      return 'General Member'
    case 'LIFETIME':
      return 'Life Member'
    case 'ASSOCIATE':
      return 'Associate Member'
    default:
      return 'Member'
  }
}

function getStatusButtonColor(type: string | null): string {
  switch (type) {
    case 'GENERAL':
      return 'bg-[#3B60C9] hover:bg-[#2d4ba3]'
    case 'LIFETIME':
      return 'bg-green-600 hover:bg-green-700'
    case 'ASSOCIATE':
      return 'bg-purple-600 hover:bg-purple-700'
    default:
      return 'bg-[#3B60C9] hover:bg-[#2d4ba3]'
  }
}

export function Membership() {
  const [page, setPage] = useState(1)
  const [perPage, setPerPage] = useState(PAGE_SIZE_OPTIONS[0])
  const [search, setSearch] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [batchYear, setBatchYear] = useState<number | undefined>(undefined)
  const [batchYears, setBatchYears] = useState<number[]>([])
  const [data, setData] = useState<{
    members: PublicMember[]
    meta: { current_page: number; last_page: number; total: number; per_page: number }
    links: { prev: string | null; next: string | null }
  } | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    apiClient
      .getMemberBatchYears()
      .then(setBatchYears)
      .catch(() => setBatchYears([]))
  }, [])

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search.trim())
      setPage(1)
    }, 400)
    return () => clearTimeout(timer)
  }, [search])

  useEffect(() => {
    // Ignore a response that arrives after the filters have changed again.
    let stale = false
    setLoading(true)
    setError(null)
    apiClient
      .getMembers({ page, per_page: perPage, search: debouncedSearch || undefined, batch_year: batchYear })
      .then((res) => {
        if (stale) return
        setData({
          members: res.data,
          meta: res.meta,
          links: res.links,
        })
      })
      .catch((err) => {
        if (stale) return
        setError(err?.message ?? 'Failed to load members.')
      })
      .finally(() => {
        if (!stale) setLoading(false)
      })
    return () => {
      stale = true
    }
  }, [page, perPage, debouncedSearch, batchYear])

  const meta = data?.meta
  const members = data?.members ?? []
  const hasPrev = !!data?.links.prev
  const hasNext = !!data?.links.next
  const isFiltered = debouncedSearch !== '' || batchYear !== undefined

  const clearFilters = () => {
    setSearch('')
    setDebouncedSearch('')
    setBatchYear(undefined)
    setPage(1)
  }

  return (
    <div className="container mx-auto px-4 py-8 md:py-12 lg:py-16 max-w-7xl">
      <div className="flex flex-col gap-6 mb-8">
        <div className="flex flex-col gap-2">
          <p className="text-sm md:text-base font-semibold" style={{ color: '#021E40' }}>
            Membership
          </p>
          <h1 className="text-3xl md:text-4xl lg:text-5xl font-semibold leading-tight" style={{ color: '#021E40' }}>
            Our Members
          </h1>
        </div>
        <p className="text-sm md:text-base leading-relaxed md:leading-[26px]" style={{ color: '#021E40' }}>
          Meet our distinguished alumni members who are making a difference in their respective fields and contributing to the growth of our community.
        </p>
      </div>

      <div className="flex flex-col md:flex-row md:items-center gap-3 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" aria-hidden="true" />
          <Input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name or membership no."
            aria-label="Search members by name or membership number"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            className="pl-9 h-10"
          />
        </div>
        <div className="flex items-center gap-3">
          <Select
            value={batchYear === undefined ? 'all' : String(batchYear)}
            onValueChange={(value) => {
              setBatchYear(value === 'all' ? undefined : Number(value))
              setPage(1)
            }}
          >
            <SelectTrigger aria-label="Filter by batch" className="w-full md:w-44 h-10">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="max-h-72">
              <SelectItem value="all">All batches</SelectItem>
              {batchYears.map((year) => (
                <SelectItem key={year} value={String(year)}>
                  Batch {year}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {isFiltered && (
            <Button variant="outline" onClick={clearFilters} className="h-10 shrink-0">
              Clear
            </Button>
          )}
        </div>
      </div>

      {loading && (
        <div className="flex justify-center py-12">
          <p className="text-[#021E40]">Loading members…</p>
        </div>
      )}

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-800">
          {error}
        </div>
      )}

      {!loading && !error && members.length === 0 && (
        <div className="rounded-lg border border-gray-200 bg-gray-50 p-8 text-center text-[#021E40]">
          {isFiltered ? 'No members match your search.' : 'No members to display.'}
        </div>
      )}

      {!loading && !error && members.length > 0 && (
        <>
          <div className="flex items-center justify-end gap-2 mb-4">
            <label htmlFor="members-per-page" className="text-sm text-[#021E40]">
              Show
            </label>
            <Select
              value={String(perPage)}
              onValueChange={(value) => {
                setPerPage(Number(value))
                setPage(1)
              }}
            >
              <SelectTrigger id="members-per-page" className="w-20 h-9">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {PAGE_SIZE_OPTIONS.map((size) => (
                  <SelectItem key={size} value={String(size)}>
                    {size}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <span className="text-sm text-[#021E40]">per page</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
            {members.map((member) => (
              <div
                key={member.id}
                className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow duration-200 border border-gray-100 flex flex-col"
              >
                <div className="w-full h-64 bg-gray-100 flex items-center justify-center overflow-hidden shrink-0">
                  {member.photo ? (
                    <img
                      src={member.photo}
                      alt={member.name}
                      className="max-w-full max-h-full w-auto h-auto object-contain"
                    />
                  ) : (
                    <svg
                      className="w-16 h-16 sm:w-20 sm:h-20 text-gray-400"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        fillRule="evenodd"
                        d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z"
                        clipRule="evenodd"
                      />
                    </svg>
                  )}
                </div>
                <div className="p-4 flex-1 flex flex-col">
                  <h3 className="text-lg sm:text-xl font-bold text-[#021E40] mb-1 truncate">
                    {member.name}
                  </h3>
                  <p className="text-sm sm:text-base text-[#021E40] mb-2">
                    {member.designation ?? member.profession ?? '—'}
                  </p>
                  {member.institute_name && (
                    <p className="text-sm text-[#021E40] mb-2">{member.institute_name}</p>
                  )}
                  <div className="space-y-1 mb-3">
                    <p className="text-xs sm:text-sm text-[#021E40]">
                      <span className="text-[#021E40]">Membership No :</span>{' '}
                      <span className="text-[#021E40] font-medium">{member.member_id ?? '—'}</span>
                    </p>
                  </div>
                  <Button
                    className={`${getStatusButtonColor(member.primary_member_type)} text-white text-xs sm:text-sm px-3 py-1.5 h-auto rounded-md font-medium mt-auto w-fit`}
                  >
                    {getStatusLabel(member.primary_member_type)}
                  </Button>
                </div>
              </div>
            ))}
          </div>

          {meta && meta.last_page > 1 && (
            <div className="mt-10 flex flex-col sm:flex-row items-center justify-between gap-4">
              <p className="text-sm text-[#021E40]">
                Showing {(meta.current_page - 1) * meta.per_page + 1}–{Math.min(meta.current_page * meta.per_page, meta.total)} of {meta.total}
              </p>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={!hasPrev}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  Previous
                </Button>
                <span className="text-sm text-[#021E40] px-2">
                  Page {meta.current_page} of {meta.last_page}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={!hasNext}
                  onClick={() => setPage((p) => Math.min(meta.last_page, p + 1))}
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  )
}
