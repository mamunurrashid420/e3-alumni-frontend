import { useEffect, useState } from 'react'
import { useParams } from '@tanstack/react-router'
import { Download } from 'lucide-react'
import { toast } from 'sonner'
import { apiClient } from '@/api/client'
import type { AdmitCardData, ApiError } from '@/types/api'
import { Button } from '@/components/ui/button'
import { downloadAdmitCard } from '@/lib/admitCardPdf'
import { formatRollNumber } from '@/lib/admitCardFormat'

type State =
  | { status: 'loading' }
  | { status: 'missing' }
  | { status: 'error' }
  | { status: 'ready'; card: AdmitCardData }

/** Public page behind the private link texted to an approved scholarship applicant. */
export function AdmitCardDownload() {
  const { token = '' } = useParams({ strict: false })
  const [state, setState] = useState<State>({ status: 'loading' })
  const [attempt, setAttempt] = useState(0)
  const [downloading, setDownloading] = useState(false)

  useEffect(() => {
    let cancelled = false
    apiClient
      .getAdmitCard(token)
      .then((card) => !cancelled && setState({ status: 'ready', card }))
      .catch((err: ApiError) => !cancelled && setState({ status: err.status === 404 ? 'missing' : 'error' }))
    return () => {
      cancelled = true
    }
  }, [token, attempt])

  const retry = () => {
    setState({ status: 'loading' })
    setAttempt((n) => n + 1)
  }

  const download = async (card: AdmitCardData) => {
    setDownloading(true)
    try {
      await downloadAdmitCard(card)
    } catch {
      toast.error('The admit card could not be prepared. Please try again.')
    } finally {
      setDownloading(false)
    }
  }

  return (
    <div className="w-full px-4 py-10 md:py-16 flex justify-center" style={{ background: '#FFFFFF', color: '#211F38' }}>
      <div className="w-full max-w-lg">
        {state.status === 'loading' && (
          <div className="flex flex-col items-center gap-6 py-10">
            <div className="w-8 h-8 border-4 border-[#E5E5E5] border-t-[#7166F5] rounded-full animate-spin" />
            <p style={{ color: '#737092' }}>Loading your admit card...</p>
          </div>
        )}

        {state.status === 'missing' && (
          <div className="text-center">
            <h1 className="text-2xl font-semibold">Admit card not found</h1>
            <p className="mt-3" style={{ color: '#737092' }}>
              Check that you opened the full link from your SMS. If it still does not work, please contact JSSAA.
            </p>
          </div>
        )}

        {state.status === 'error' && (
          <div className="text-center">
            <h1 className="text-2xl font-semibold">Could not load your admit card</h1>
            <p className="mt-3 mb-6" style={{ color: '#737092' }}>
              Please check your internet connection and try again.
            </p>
            <Button onClick={retry}>Try again</Button>
          </div>
        )}

        {state.status === 'ready' && (
          <>
            <h1 className="text-2xl md:text-3xl font-extrabold">Admit card</h1>
            <p className="mt-1" style={{ color: '#737092' }}>
              {state.card.exam_title}
            </p>
            <dl className="my-6 rounded-[10px] border divide-y" style={{ borderColor: '#E5E5E5' }}>
              {(
                [
                  ['Roll No.', formatRollNumber(state.card.roll_number)],
                  ['Name', state.card.applicant_name],
                  ['School', state.card.school_name],
                  ['Class', state.card.class_or_grade],
                  ['Year', state.card.exam_year],
                  ['Scholarship', state.card.scholarship_name],
                  ['Exam centre', state.card.exam_centre],
                ] as const
              )
                .filter(([, value]) => value !== null && value !== '')
                .map(([label, value]) => (
                  <div key={label} className="flex gap-4 px-4 py-3" style={{ borderColor: '#E5E5E5' }}>
                    <dt className="w-28 shrink-0" style={{ color: '#737092' }}>
                      {label}
                    </dt>
                    <dd className="font-semibold min-w-0 break-words">{value}</dd>
                  </div>
                ))}
            </dl>
            <Button className="w-full" onClick={() => download(state.card)} disabled={downloading}>
              <Download className="w-4 h-4" />
              {downloading ? 'Preparing...' : 'Download admit card'}
            </Button>
            <p className="mt-4 text-sm" style={{ color: '#737092' }}>
              Print the card and bring it to the exam. Keep this link private: anyone who has it can open your card.
            </p>
          </>
        )}
      </div>
    </div>
  )
}
