import { useEffect, useState } from 'react'
import { apiClient } from '@/api/client'
import type { ScholarshipHolderYear } from '@/types/api'

/** Public list of scholarship winners, one year at a time (newest first), like the committee pages. */
export function ScholarshipHolders() {
  const [years, setYears] = useState<ScholarshipHolderYear[]>([])
  const [selectedYear, setSelectedYear] = useState<number | null>(null)

  useEffect(() => {
    apiClient
      .getScholarshipHolders()
      .then((res) => setYears(res.data))
      .catch(() => setYears([]))
  }, [])

  if (years.length === 0) {
    return null
  }

  const shown = years.find((y) => y.year === selectedYear) ?? years[0]

  return (
    <section className="w-full py-12 md:py-16 lg:py-20 bg-white">
      <div className="container mx-auto px-4 sm:px-8 md:px-12 lg:px-16 xl:px-20 max-w-7xl">
        <div className="flex flex-col gap-8">
          <div className="flex flex-col gap-2 text-center">
            <p className="text-sm md:text-base font-semibold" style={{ color: '#999898' }}>
              Our Scholars
            </p>
            <h2 className="text-2xl md:text-3xl lg:text-4xl font-semibold" style={{ color: '#021E40' }}>
              Scholarship Holders
            </h2>
          </div>

          {years.length > 1 && (
            <div className="flex flex-wrap justify-center gap-2" role="tablist" aria-label="Year">
              {years.map((y) => {
                const active = y.year === shown.year
                return (
                  <button
                    key={y.year}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setSelectedYear(y.year)}
                    className={`rounded-md border px-4 py-1.5 text-sm font-medium ${
                      active ? 'border-[#3B60C9] bg-[#3B60C9] text-white' : 'border-gray-300 text-black hover:bg-gray-50'
                    }`}
                  >
                    {y.year}
                  </button>
                )
              })}
            </div>
          )}

          <h3 className="text-lg font-semibold text-center" style={{ color: '#021E40' }}>
            {shown.year}
          </h3>

          {/* Table on wider screens */}
          <div className="hidden md:block overflow-x-auto rounded-lg border border-gray-200">
            <table className="w-full text-left text-sm">
              <thead style={{ background: '#F5F7F9', color: '#021E40' }}>
                <tr>
                  <th className="px-4 py-3 font-semibold">Name</th>
                  <th className="px-4 py-3 font-semibold">School</th>
                  <th className="px-4 py-3 font-semibold">Class</th>
                  <th className="px-4 py-3 font-semibold">Scholarship</th>
                  <th className="px-4 py-3 font-semibold">Grade</th>
                </tr>
              </thead>
              <tbody>
                {shown.holders.map((h, i) => (
                  <tr key={i} className="border-t border-gray-200">
                    <td className="px-4 py-3 font-medium text-black">{h.name}</td>
                    <td className="px-4 py-3" style={{ color: '#696868' }}>{h.school_name ?? '—'}</td>
                    <td className="px-4 py-3" style={{ color: '#696868' }}>{h.class_or_grade ?? '—'}</td>
                    <td className="px-4 py-3" style={{ color: '#696868' }}>{h.scholarship_title}</td>
                    <td className="px-4 py-3" style={{ color: '#696868' }}>{h.scholarship_grade}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Cards on phones */}
          <ul className="md:hidden flex flex-col gap-3">
            {shown.holders.map((h, i) => (
              <li key={i} className="rounded-lg border border-gray-200 p-4">
                <p className="font-semibold text-black">{h.name}</p>
                <p className="text-sm" style={{ color: '#696868' }}>
                  {[h.school_name, h.class_or_grade].filter(Boolean).join(' · ')}
                </p>
                <p className="mt-1 text-sm" style={{ color: '#021E40' }}>
                  {h.scholarship_title} — {h.scholarship_grade}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
