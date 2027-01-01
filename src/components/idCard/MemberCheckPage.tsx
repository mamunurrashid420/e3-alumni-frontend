import { useEffect, useState } from 'react'
import { useParams } from '@tanstack/react-router'
import { CheckCircle2, XCircle } from 'lucide-react'
import { apiClient } from '@/api/client'
import type { ApiError, MemberCheck } from '@/types/api'
import { Button } from '@/components/ui/button'

type State = { status: 'loading' | 'unknown' | 'error' } | { status: 'ready'; member: MemberCheck; checkedAt: Date }

const TYPES = { GENERAL: 'General', LIFETIME: 'Lifetime', ASSOCIATE: 'Associate' }
const PROBLEMS = { EXPIRED: 'This membership has expired.', DISABLED: 'This membership is not active.' }

const inDhaka = (date: Date, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Dhaka', day: 'numeric', month: 'long', year: 'numeric', ...options }).format(date)

function Verdict({ valid, text }: { valid: boolean; text: string }) {
  const Icon = valid ? CheckCircle2 : XCircle
  return (
    <div role="status" className={`flex items-center gap-4 rounded-2xl px-5 py-5 text-white ${valid ? 'bg-[#15803D]' : 'bg-[#B91C1C]'}`}>
      <Icon className="h-12 w-12 shrink-0" />
      <div>
        <h1 className="text-2xl font-extrabold">{valid ? 'Valid member' : 'Not valid'}</h1>
        <p>{text}</p>
      </div>
    </div>
  )
}

/** What a partner sees after scanning the QR of a member's ID card (/m/$token). No login. */
export function MemberCheckPage() {
  const { token = '' } = useParams({ strict: false })
  const [state, setState] = useState<State>({ status: 'loading' })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let cancelled = false
    apiClient
      .checkMember(token)
      .then((member) => !cancelled && setState({ status: 'ready', member, checkedAt: new Date() }))
      .catch((err: ApiError) => !cancelled && setState({ status: err.status === 404 ? 'unknown' : 'error' }))
    return () => {
      cancelled = true
    }
  }, [token, attempt])

  return (
    <div className="brand-theme flex w-full justify-center bg-white px-4 py-8 text-foreground md:py-14">
      <div className="w-full max-w-md">
        {state.status === 'loading' && (
          <div className="flex flex-col items-center gap-6 py-10">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-border border-t-primary" />
            <p className="text-muted-foreground">Checking the membership...</p>
          </div>
        )}

        {state.status === 'error' && (
          <div className="text-center">
            <h1 className="text-2xl font-semibold">Could not check the card</h1>
            <p className="mt-3 mb-6 text-muted-foreground">Please check your internet connection and try again.</p>
            <Button
              onClick={() => {
                setState({ status: 'loading' })
                setAttempt((n) => n + 1)
              }}
            >
              Try again
            </Button>
          </div>
        )}

        {state.status === 'unknown' && <Verdict valid={false} text="JSSAA does not recognise this card. It may have been replaced." />}

        {state.status === 'ready' && (
          <>
            <Verdict
              valid={state.member.status === 'VALID'}
              text={state.member.status === 'VALID' ? 'Jahapur Secondary School Alumni Association' : PROBLEMS[state.member.status]}
            />
            <div className="mt-5 flex gap-4">
              {state.member.photo ? (
                <img src={state.member.photo} alt={state.member.name} className="h-40 w-32 shrink-0 rounded-xl border border-border object-cover" />
              ) : (
                <div className="flex h-40 w-32 shrink-0 items-center justify-center rounded-xl border border-border text-sm text-muted-foreground">
                  No photo
                </div>
              )}
              <div className="min-w-0">
                <p className="text-xl font-bold break-words">{state.member.name}</p>
                <p className="mt-1 font-semibold">{state.member.member_id}</p>
                <p className="mt-1 text-muted-foreground">
                  {[state.member.membership_type && TYPES[state.member.membership_type], state.member.batch_year && `Batch ${state.member.batch_year}`]
                    .filter(Boolean)
                    .join(' · ')}
                </p>
                {state.member.status !== 'DISABLED' && state.member.valid_until && (
                  <p className="mt-3">
                    <span className="block text-sm text-muted-foreground">
                      {state.member.status === 'VALID' ? 'Valid until' : 'Expired on'}
                    </span>
                    <span className="font-semibold">{inDhaka(new Date(state.member.valid_until), {})}</span>
                  </p>
                )}
              </div>
            </div>
            <p className="mt-5 text-sm text-muted-foreground">
              Make sure the photo matches the person. Checked {inDhaka(state.checkedAt, { hour: 'numeric', minute: '2-digit', hour12: true })}.
            </p>
          </>
        )}
      </div>
    </div>
  )
}
