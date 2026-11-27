import { useEffect, useState } from 'react'
import { Link, useParams } from '@tanstack/react-router'
import { ArrowLeft, ChevronRight } from 'lucide-react'
import { apiClient } from '@/api/client'
import type { Program } from '@/types/api'
import { Button } from '@/components/ui/button'
import { SafeHtml } from '@/components/SafeHtml'
import { ProgramIcon } from '@/components/ui/homepage/ProgramIcon'
import { DEFAULT_PROGRAM_IMAGE } from '@/components/ui/homepage/programImages'

const PAGE_PADDING = 'px-4 sm:px-8 md:px-12 lg:px-16 xl:px-20 2xl:px-[320px]'

/** Public page for one homepage program: photo, title, short description and the admin-written details. */
export function ProgramDetail() {
  const params = useParams({ strict: false })
  const id = params?.id != null ? Number(params.id) : NaN
  const validId = Number.isInteger(id) && id > 0
  // Keyed by id, so moving to another program shows the spinner again instead of the old page.
  const [result, setResult] = useState<{ id: number; program: Program | null } | null>(null)
  const [allPrograms, setAllPrograms] = useState<Program[]>([])

  useEffect(() => {
    if (!validId) {
      return
    }
    let cancelled = false
    apiClient
      .getProgram(id)
      .then((res) => !cancelled && setResult({ id, program: res.data }))
      .catch(() => !cancelled && setResult({ id, program: null }))
    window.scrollTo(0, 0)
    return () => {
      cancelled = true
    }
  }, [id, validId])

  useEffect(() => {
    apiClient
      .getPrograms()
      .then((res) => setAllPrograms(res.data))
      .catch(() => setAllPrograms([]))
  }, [])

  const loading = validId && result?.id !== id
  const program = validId && result?.id === id ? result.program : null
  const others = allPrograms.filter((item) => item.id !== id)

  if (loading) {
    return (
      <div className={`w-full py-12 md:py-16 ${PAGE_PADDING} flex flex-col items-center gap-6`}>
        <div className="w-8 h-8 border-4 border-[#E5E5E5] border-t-[#7166F5] rounded-full animate-spin" />
        <p style={{ color: '#737092' }}>Loading...</p>
      </div>
    )
  }

  if (!program) {
    return (
      <div className={`w-full py-12 md:py-16 ${PAGE_PADDING} flex flex-col items-center gap-6`}>
        <h1 className="text-2xl font-semibold" style={{ color: '#211F38' }}>
          Program not found
        </h1>
        <Link to="/">
          <Button variant="outline">Back to Home</Button>
        </Link>
      </div>
    )
  }

  return (
    <article className="w-full" style={{ background: '#FFFFFF' }}>
      <div className={`w-full py-8 md:py-12 ${PAGE_PADDING}`}>
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm font-medium mb-6 no-underline transition opacity-90 hover:opacity-100"
          style={{ color: '#211F38' }}
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Home
        </Link>

        <img
          src={program.photo_url ?? DEFAULT_PROGRAM_IMAGE}
          alt={program.title}
          className="w-full h-48 sm:h-64 md:h-80 lg:h-[360px] object-cover rounded-[10px]"
        />

        <div className="flex items-center gap-4 mt-6 md:mt-8">
          <div
            className="shrink-0 w-12 h-12 md:w-14 md:h-14 rounded-[10px] p-2.5 text-white flex items-center justify-center"
            style={{ background: '#7166F5' }}
          >
            <ProgramIcon icon={program.icon} />
          </div>
          <h1 className="text-2xl md:text-3xl lg:text-4xl font-extrabold leading-tight" style={{ color: '#211F38' }}>
            {program.title}
          </h1>
        </div>

        <p className="mt-4 md:mt-6 text-base md:text-lg font-semibold leading-7 md:leading-8" style={{ color: '#737092' }}>
          {program.description}
        </p>

        <div className="w-full h-[2px] my-6 md:my-8" style={{ background: '#D0CCFF' }} />

        {program.details && <SafeHtml html={program.details} className="text-[#211F38]" />}

        {others.length > 0 && (
          <section className="mt-10 md:mt-14">
            <h2 className="text-xl md:text-2xl font-extrabold mb-4" style={{ color: '#211F38' }}>
              Other programs
            </h2>
            <ul className="grid gap-3 sm:grid-cols-2">
              {others.map((item) => (
                <li key={item.id}>
                  <Link
                    to="/programs/$id"
                    params={{ id: String(item.id) }}
                    className="flex items-center gap-3 rounded-[10px] border p-3 transition-colors hover:border-[#7166F5]"
                    style={{ borderColor: '#E5E5E5', color: '#211F38' }}
                  >
                    <span
                      className="shrink-0 w-10 h-10 rounded-[8px] p-2 text-white flex items-center justify-center"
                      style={{ background: '#7166F5' }}
                    >
                      <ProgramIcon icon={item.icon} />
                    </span>
                    <span className="font-bold flex-1">{item.title}</span>
                    <ChevronRight className="w-4 h-4 shrink-0" style={{ color: '#737092' }} />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </article>
  )
}
