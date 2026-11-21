import { useEffect, useMemo, useState } from 'react'
import { Link } from '@tanstack/react-router'
import { toast } from 'sonner'
import { apiClient } from '@/api/client'
import type { Event, EventRegistrationPayload } from '@/types/api'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useAuthStore } from '@/stores/authStore'
import { BATCH_YEAR_OPTIONS } from '@/lib/siteSettings'
import {
  batchFromProfile,
  clampCount,
  feeTotal,
  formatBatch,
  formatTaka,
  initialCounts,
  visibleFees,
  type BatchExam,
} from '@/lib/eventRegistration'

interface EventRegistrationFormProps {
  event: Event
  /** `member`: logged-in member (Member fee, details from profile). `guest`: anyone else. */
  mode: 'member' | 'guest'
  onRegistered: () => void
  onCancel: () => void
  /** Prefix for input ids so two forms on one page never share ids. */
  idPrefix?: string
}

const fieldClass =
  'flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2'
const labelClass = 'block text-sm font-medium text-black-700 mb-1'

function Required() {
  return <span className="text-red-600"> *</span>
}

/**
 * The one event registration form (event page and homepage pop-ups). Shows gathering or
 * competition fields from the event's kind and a count per fee row; the total is a preview of
 * what the server charges.
 */
export function EventRegistrationForm({ event, mode, onRegistered, onCancel, idPrefix = 'reg' }: EventRegistrationFormProps) {
  const asMember = mode === 'member'
  const user = useAuthStore((s) => s.user)
  const fetchUser = useAuthStore((s) => s.fetchUser)
  const fees = useMemo(() => visibleFees(event.fees ?? [], asMember), [event.fees, asMember])

  // What the person typed in each count box; clamped only when used, so clearing a box to type a
  // new number never snaps it back to the minimum.
  const [rawCounts, setRawCounts] = useState<Record<number, string>>(() =>
    Object.fromEntries(Object.entries(initialCounts(event.fees ?? [], asMember)).map(([id, n]) => [id, String(n)])),
  )
  const [name, setName] = useState('')
  const [fatherName, setFatherName] = useState('')
  const [gender, setGender] = useState<'' | 'MALE' | 'FEMALE' | 'OTHER'>('')
  const [phone, setPhone] = useState('')
  const [address, setAddress] = useState('')
  const [email, setEmail] = useState('')
  const [batchExam, setBatchExam] = useState<BatchExam>('SSC')
  const [batchYear, setBatchYear] = useState('')
  const [occupation, setOccupation] = useState('')
  const [workplace, setWorkplace] = useState('')
  const [teamName, setTeamName] = useState('')
  const [teamMemberCount, setTeamMemberCount] = useState('')
  const [guestDetails, setGuestDetails] = useState('')
  const [notes, setNotes] = useState('')
  const [paymentDocument, setPaymentDocument] = useState<File | null>(null)
  const [submitting, setSubmitting] = useState(false)

  // Members: fill the form from the profile (fetch the user once if it was restored without one).
  useEffect(() => {
    if (!asMember || !user) return
    if (!user.profile) {
      fetchUser()
      return
    }
    const profile = user.profile
    setName(user.name ?? '')
    setPhone(user.phone ?? '')
    setAddress(profile.permanent_address ?? '')
    setEmail(user.email ?? '')
    setFatherName(profile.father_name ?? '')
    setGender(profile.gender === 'MALE' || profile.gender === 'FEMALE' || profile.gender === 'OTHER' ? profile.gender : '')
    setOccupation([profile.profession, profile.designation].filter(Boolean).join(', '))
    setWorkplace(profile.institute_name ?? '')
    const batch = batchFromProfile(profile)
    if (batch) {
      setBatchExam(batch.exam)
      setBatchYear(String(batch.year))
    }
  }, [asMember, user, fetchUser])

  const minFor = (type: string) => (type === 'guest' && !asMember ? 1 : 0)
  const counts: Record<number, number> = Object.fromEntries(
    fees.map((fee) => [fee.id, clampCount(rawCounts[fee.id] ?? '', minFor(fee.type))]),
  )
  const total = feeTotal(event.fees ?? [], counts, asMember)
  const isCompetition = event.is_competition

  const setRawCount = (feeId: number, raw: string) => setRawCounts((prev) => ({ ...prev, [feeId]: raw }))

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (submitting) return
    if (!isCompetition && batchYear === '') {
      toast.error('Choose your SSC/JSC batch.')
      return
    }
    const payload: EventRegistrationPayload = {
      counts: Object.fromEntries(
        Object.entries(counts).filter(([feeId]) => fees.find((f) => f.id === Number(feeId))?.type !== 'member'),
      ),
      name,
      father_name: fatherName,
      gender,
      phone,
      address,
      email,
      ssc_jsc: !isCompetition && batchYear !== '' ? formatBatch(batchExam, Number(batchYear)) : undefined,
      occupation: isCompetition ? undefined : occupation,
      workplace: isCompetition ? undefined : workplace,
      team_name: isCompetition ? teamName : undefined,
      team_member_count: isCompetition && teamMemberCount !== '' ? Number(teamMemberCount) : null,
      guest_details: guestDetails,
      notes,
      payment_document: paymentDocument,
    }
    setSubmitting(true)
    try {
      if (asMember) {
        await apiClient.registerForEvent(event.id, payload)
      } else {
        await apiClient.registerGuestForEvent(event.id, payload)
      }
      toast.success('Registered successfully.')
      onRegistered()
    } catch (err: unknown) {
      const msg = err && typeof err === 'object' && 'message' in err ? (err as { message: string }).message : 'Registration failed'
      toast.error(msg)
    } finally {
      setSubmitting(false)
    }
  }

  const id = (field: string) => `${idPrefix}_${field}`
  const guestRequired = !asMember

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {!asMember && (
        <p className="text-sm">
          <Link to="/login" search={{ redirect: `/dashboard/events/${event.id}` }} className="text-primary-custom hover:underline font-medium">
            Member? Log in to register
          </Link>
        </p>
      )}
      {asMember && user?.member_id && (
        <div>
          <span className={labelClass}>Member ID</span>
          <p className="text-sm text-black-600 bg-muted/50 rounded-md px-3 py-2">{user.member_id}</p>
        </div>
      )}
      <div>
        <label htmlFor={id('name')} className={labelClass}>Participant name{guestRequired && <Required />}</label>
        <Input id={id('name')} value={name} onChange={(e) => setName(e.target.value)} required={guestRequired} placeholder="Full name" className="w-full" />
      </div>
      <div>
        <label htmlFor={id('father_name')} className={labelClass}>Father's name</label>
        <Input id={id('father_name')} value={fatherName} onChange={(e) => setFatherName(e.target.value)} className="w-full" />
      </div>
      <div>
        <label htmlFor={id('gender')} className={labelClass}>Gender</label>
        <select id={id('gender')} value={gender} onChange={(e) => setGender(e.target.value as typeof gender)} className={fieldClass}>
          <option value="">Select</option>
          <option value="MALE">Male</option>
          <option value="FEMALE">Female</option>
          <option value="OTHER">Other</option>
        </select>
      </div>
      <div>
        <label htmlFor={id('phone')} className={labelClass}>Mobile number{guestRequired && <Required />}</label>
        <Input id={id('phone')} value={phone} onChange={(e) => setPhone(e.target.value)} required={guestRequired} placeholder="Mobile number" className="w-full" />
      </div>
      <div>
        <label htmlFor={id('email')} className={labelClass}>Email</label>
        <Input id={id('email')} type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email (optional)" className="w-full" />
      </div>
      {isCompetition ? (
        <>
          <div>
            <label htmlFor={id('team_name')} className={labelClass}>Team / Institute name</label>
            <Input id={id('team_name')} value={teamName} onChange={(e) => setTeamName(e.target.value)} className="w-full" />
          </div>
        </>
      ) : (
        <div>
          <label htmlFor={id('batch_year')} className={labelClass}>SSC/JSC batch<Required /></label>
          <div className="flex gap-2">
            <select
              aria-label="Exam"
              value={batchExam}
              onChange={(e) => setBatchExam(e.target.value as BatchExam)}
              className={`${fieldClass} max-w-[100px]`}
            >
              <option value="SSC">SSC</option>
              <option value="JSC">JSC</option>
            </select>
            <select
              id={id('batch_year')}
              value={batchYear}
              onChange={(e) => setBatchYear(e.target.value)}
              required
              className={`${fieldClass} max-w-[140px]`}
            >
              <option value="">Year</option>
              {BATCH_YEAR_OPTIONS.map((year) => (
                <option key={year} value={year}>{year}</option>
              ))}
            </select>
          </div>
        </div>
      )}
      <div>
        <label htmlFor={id('address')} className={labelClass}>Permanent address{guestRequired && <Required />}</label>
        <textarea id={id('address')} rows={2} value={address} onChange={(e) => setAddress(e.target.value)} required={guestRequired} placeholder="Permanent address" className={`${fieldClass} min-h-[60px]`} />
      </div>
      {isCompetition ? (
        <div>
          <label htmlFor={id('team_member_count')} className={labelClass}>Total team members</label>
          <Input id={id('team_member_count')} type="number" min={1} max={500} value={teamMemberCount} onChange={(e) => setTeamMemberCount(e.target.value)} className="max-w-[120px]" />
        </div>
      ) : (
        <>
          <div>
            <label htmlFor={id('occupation')} className={labelClass}>Occupation</label>
            <Input id={id('occupation')} value={occupation} onChange={(e) => setOccupation(e.target.value)} className="w-full" />
          </div>
          <div>
            <label htmlFor={id('workplace')} className={labelClass}>Institute / Workplace</label>
            <Input id={id('workplace')} value={workplace} onChange={(e) => setWorkplace(e.target.value)} placeholder="Institute / workplace (optional)" className="w-full" />
          </div>
        </>
      )}

      <fieldset className="space-y-2">
        <legend className={labelClass}>Event fee</legend>
        {fees.map((fee) => {
          const isOwnMemberRow = fee.type === 'member'
          const min = minFor(fee.type)
          const label = isOwnMemberRow ? 'Member (you)' : fee.type === 'guest' && !asMember ? 'Guest (including you)' : fee.name
          return (
            <div key={fee.id} className="flex items-center gap-2 text-sm">
              <label htmlFor={id(`count_${fee.id}`)} className="flex-1 text-black-700">{label}</label>
              {isOwnMemberRow ? (
                <span className="w-[72px] text-right">1</span>
              ) : (
                <Input
                  id={id(`count_${fee.id}`)}
                  type="number"
                  min={min}
                  max={50}
                  value={rawCounts[fee.id] ?? String(min)}
                  onChange={(e) => setRawCount(fee.id, e.target.value)}
                  onBlur={() => setRawCount(fee.id, String(counts[fee.id]))}
                  className="w-[72px]"
                />
              )}
              <span className="w-[110px] text-right text-black-600">× {formatTaka(fee.amount)}</span>
            </div>
          )
        })}
        <p className="flex justify-between border-t border-gray-200 pt-2 text-sm font-semibold text-black">
          <span>Total</span>
          <span>{formatTaka(total)}</span>
        </p>
      </fieldset>

      <div>
        <label htmlFor={id('guest_details')} className={labelClass}>Guest details</label>
        <textarea id={id('guest_details')} rows={2} value={guestDetails} onChange={(e) => setGuestDetails(e.target.value)} placeholder="Names or details of the people coming with you (optional)" className={`${fieldClass} min-h-[60px]`} />
      </div>
      <div>
        <label htmlFor={id('payment_document')} className={labelClass}>Upload payment documents</label>
        <Input id={id('payment_document')} type="file" accept=".pdf,.jpg,.jpeg,.png" onChange={(e) => setPaymentDocument(e.target.files?.[0] ?? null)} className="w-full" />
      </div>
      <div>
        <label htmlFor={id('notes')} className={labelClass}>Notes (optional)</label>
        <textarea id={id('notes')} rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Dietary requirements, special requests..." className={`${fieldClass} min-h-[60px]`} />
      </div>
      <div className="flex gap-2">
        <Button type="submit" disabled={submitting}>
          {submitting ? 'Submitting...' : 'Submit registration'}
        </Button>
        <Button type="button" variant="outline" onClick={onCancel} disabled={submitting}>
          Cancel
        </Button>
      </div>
    </form>
  )
}
