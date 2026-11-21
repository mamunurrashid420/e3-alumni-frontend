import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { Link } from '@tanstack/react-router'
import { toast } from 'sonner'
import {
  Briefcase,
  LogIn,
  Minus,
  Paperclip,
  Plus,
  Ticket,
  Trophy,
  Upload,
  UserRound,
  type LucideIcon,
} from 'lucide-react'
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

const fieldBase =
  'flex h-10 rounded-lg border border-input bg-white px-3 py-2 text-sm text-foreground shadow-xs transition-[color,box-shadow] placeholder:text-muted-foreground focus-visible:outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/25'
const fieldClass = `${fieldBase} w-full`
const inputClass = 'h-10 w-full rounded-lg bg-white'
const labelClass = 'mb-1.5 block text-sm font-medium text-[#374151]'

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
  const stepCount = (feeId: number, type: string, delta: number) =>
    setRawCount(feeId, String(clampCount(String(counts[feeId] + delta), minFor(type))))

  return (
    <form onSubmit={handleSubmit} className="brand-theme @container space-y-6 text-foreground">
      {!asMember && (
        <div className="flex items-start gap-3 rounded-lg border border-[#C9D6F5] bg-accent px-4 py-3 text-sm">
          <LogIn className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
          <p className="text-[#374151]">
            Already a member?{' '}
            <Link to="/login" search={{ redirect: `/dashboard/events/${event.id}` }} className="font-semibold text-primary hover:underline">
              Log in to register
            </Link>{' '}
            and your details are filled in for you.
          </p>
        </div>
      )}

      <FormSection icon={UserRound} title="Participant details">
        {asMember && user?.member_id && (
          <div className="@md:col-span-2 flex items-center justify-between gap-3 rounded-lg bg-muted px-3 py-2.5">
            <span className="text-sm text-muted-foreground">Member ID</span>
            <span className="rounded-md bg-white px-2 py-0.5 font-mono text-sm font-semibold text-foreground ring-1 ring-border">
              {user.member_id}
            </span>
          </div>
        )}
        <Field label="Participant name" htmlFor={id('name')} required={guestRequired}>
          <Input id={id('name')} value={name} onChange={(e) => setName(e.target.value)} required={guestRequired} placeholder="Full name" className={inputClass} />
        </Field>
        <Field label="Father's name" htmlFor={id('father_name')}>
          <Input id={id('father_name')} value={fatherName} onChange={(e) => setFatherName(e.target.value)} className={inputClass} />
        </Field>
        <Field label="Mobile number" htmlFor={id('phone')} required={guestRequired}>
          <Input id={id('phone')} value={phone} onChange={(e) => setPhone(e.target.value)} required={guestRequired} placeholder="01XXXXXXXXX" inputMode="tel" className={inputClass} />
        </Field>
        <Field label="Email" htmlFor={id('email')}>
          <Input id={id('email')} type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Optional" className={inputClass} />
        </Field>
        <Field label="Gender" htmlFor={id('gender')}>
          <select id={id('gender')} value={gender} onChange={(e) => setGender(e.target.value as typeof gender)} className={fieldClass}>
            <option value="">Select</option>
            <option value="MALE">Male</option>
            <option value="FEMALE">Female</option>
            <option value="OTHER">Other</option>
          </select>
        </Field>
        {!isCompetition && (
          <Field label="SSC/JSC batch" htmlFor={id('batch_year')} required>
            <div className="flex gap-2">
              <select
                aria-label="Exam"
                value={batchExam}
                onChange={(e) => setBatchExam(e.target.value as BatchExam)}
                className={`${fieldBase} w-[88px] shrink-0`}
              >
                <option value="SSC">SSC</option>
                <option value="JSC">JSC</option>
              </select>
              <select
                id={id('batch_year')}
                value={batchYear}
                onChange={(e) => setBatchYear(e.target.value)}
                required
                className={`${fieldBase} min-w-0 flex-1`}
              >
                <option value="">Year</option>
                {BATCH_YEAR_OPTIONS.map((year) => (
                  <option key={year} value={year}>{year}</option>
                ))}
              </select>
            </div>
          </Field>
        )}
        <Field label="Permanent address" htmlFor={id('address')} required={guestRequired} wide>
          <textarea id={id('address')} rows={2} value={address} onChange={(e) => setAddress(e.target.value)} required={guestRequired} placeholder="Village / road, upazila, district" className={`${fieldClass} h-auto min-h-[64px]`} />
        </Field>
      </FormSection>

      {isCompetition ? (
        <FormSection icon={Trophy} title="Team">
          <Field label="Team / Institute name" htmlFor={id('team_name')}>
            <Input id={id('team_name')} value={teamName} onChange={(e) => setTeamName(e.target.value)} className={inputClass} />
          </Field>
          <Field label="Total team members" htmlFor={id('team_member_count')}>
            <Input id={id('team_member_count')} type="number" min={1} max={500} value={teamMemberCount} onChange={(e) => setTeamMemberCount(e.target.value)} className={inputClass} />
          </Field>
        </FormSection>
      ) : (
        <FormSection icon={Briefcase} title="Work">
          <Field label="Occupation" htmlFor={id('occupation')}>
            <Input id={id('occupation')} value={occupation} onChange={(e) => setOccupation(e.target.value)} className={inputClass} />
          </Field>
          <Field label="Institute / Workplace" htmlFor={id('workplace')}>
            <Input id={id('workplace')} value={workplace} onChange={(e) => setWorkplace(e.target.value)} placeholder="Optional" className={inputClass} />
          </Field>
        </FormSection>
      )}

      <section className="space-y-3">
        <SectionTitle icon={Ticket} title="Event fee" />
        <fieldset className="overflow-hidden rounded-xl border border-border bg-white">
          <legend className="sr-only">Event fee</legend>
          <ul className="divide-y divide-border">
            {fees.map((fee) => {
              const isOwnMemberRow = fee.type === 'member'
              const min = minFor(fee.type)
              const label = isOwnMemberRow ? 'Member (you)' : fee.type === 'guest' && !asMember ? 'Guest (including you)' : fee.name
              const count = counts[fee.id] ?? 0
              return (
                <li key={fee.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3">
                  <div className="w-full min-w-0 @sm:w-auto @sm:flex-1">
                    <label htmlFor={id(`count_${fee.id}`)} className="block text-sm font-medium text-foreground">{label}</label>
                    <span className="text-xs text-muted-foreground">{formatTaka(fee.amount)} each</span>
                  </div>
                  {isOwnMemberRow ? (
                    <span className="inline-flex h-9 w-[118px] items-center justify-center rounded-lg bg-muted text-sm font-semibold">1</span>
                  ) : (
                    <div className="inline-flex h-9 items-center rounded-lg border border-input bg-white">
                      <button
                        type="button"
                        onClick={() => stepCount(fee.id, fee.type, -1)}
                        disabled={count <= min}
                        className="flex h-full w-9 items-center justify-center rounded-l-lg text-muted-foreground hover:bg-muted hover:text-foreground disabled:pointer-events-none disabled:opacity-40"
                        aria-label={`Fewer: ${label}`}
                      >
                        <Minus className="h-4 w-4" />
                      </button>
                      <input
                        id={id(`count_${fee.id}`)}
                        type="number"
                        inputMode="numeric"
                        min={min}
                        max={50}
                        value={rawCounts[fee.id] ?? String(min)}
                        onChange={(e) => setRawCount(fee.id, e.target.value)}
                        onBlur={() => setRawCount(fee.id, String(counts[fee.id]))}
                        className="h-full w-[44px] border-x border-input bg-transparent text-center text-sm font-semibold [appearance:textfield] focus:outline-none focus-visible:bg-accent [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                      />
                      <button
                        type="button"
                        onClick={() => stepCount(fee.id, fee.type, 1)}
                        disabled={count >= 50}
                        className="flex h-full w-9 items-center justify-center rounded-r-lg text-muted-foreground hover:bg-muted hover:text-foreground disabled:pointer-events-none disabled:opacity-40"
                        aria-label={`More: ${label}`}
                      >
                        <Plus className="h-4 w-4" />
                      </button>
                    </div>
                  )}
                  <span className="ml-auto w-[88px] text-right text-sm font-medium tabular-nums text-foreground @sm:ml-0">
                    {formatTaka(fee.amount * (isOwnMemberRow ? 1 : count))}
                  </span>
                </li>
              )
            })}
          </ul>
          <div className="flex items-center justify-between bg-[#021E40] px-4 py-3 text-white">
            <span className="text-sm font-medium text-[#C9D6EA]">Total to pay</span>
            <span className="text-lg font-bold tabular-nums">{formatTaka(total)}</span>
          </div>
        </fieldset>
      </section>

      <FormSection icon={Paperclip} title="Payment and extra details">
        <Field label="Payment document" htmlFor={id('payment_document')} wide>
          <label
            htmlFor={id('payment_document')}
            className="flex cursor-pointer items-center gap-3 rounded-lg border border-dashed border-input bg-white px-4 py-3 transition-colors hover:border-primary hover:bg-accent/60"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent text-primary">
              <Upload className="h-4 w-4" />
            </span>
            <span className="min-w-0 flex-1 text-sm">
              <span className="block truncate font-medium text-foreground">
                {paymentDocument ? paymentDocument.name : 'Upload a receipt or screenshot'}
              </span>
              <span className="text-xs text-muted-foreground">PDF, JPG or PNG</span>
            </span>
            <span className="shrink-0 text-sm font-medium text-primary">{paymentDocument ? 'Change' : 'Browse'}</span>
          </label>
          <input id={id('payment_document')} type="file" accept=".pdf,.jpg,.jpeg,.png" onChange={(e) => setPaymentDocument(e.target.files?.[0] ?? null)} className="sr-only" />
        </Field>
        <Field label="Guest details" htmlFor={id('guest_details')} wide>
          <textarea id={id('guest_details')} rows={2} value={guestDetails} onChange={(e) => setGuestDetails(e.target.value)} placeholder="Names or details of the people coming with you (optional)" className={`${fieldClass} h-auto min-h-[64px]`} />
        </Field>
        <Field label="Notes" htmlFor={id('notes')} wide>
          <textarea id={id('notes')} rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Dietary requirements, special requests... (optional)" className={`${fieldClass} h-auto min-h-[64px]`} />
        </Field>
      </FormSection>

      <div className="flex flex-col-reverse gap-2 border-t border-border pt-5 @sm:flex-row @sm:items-center @sm:justify-end">
        <Button type="button" variant="outline" onClick={onCancel} disabled={submitting} className="h-10">
          Cancel
        </Button>
        <Button type="submit" disabled={submitting} className="h-10 px-6">
          {submitting ? 'Submitting...' : `Submit registration · ${formatTaka(total)}`}
        </Button>
      </div>
    </form>
  )
}

function SectionTitle({ icon: Icon, title }: { icon: LucideIcon; title: string }) {
  return (
    <h4 className="flex items-center gap-2 text-sm font-semibold text-foreground">
      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-accent text-primary">
        <Icon className="h-3.5 w-3.5" />
      </span>
      {title}
    </h4>
  )
}

/** A titled group of fields: one column in narrow places (pop-ups, phones), two when there is room. */
function FormSection({ icon, title, children }: { icon: LucideIcon; title: string; children: ReactNode }) {
  return (
    <section className="space-y-3">
      <SectionTitle icon={icon} title={title} />
      <div className="grid gap-4 @md:grid-cols-2">{children}</div>
    </section>
  )
}

function Field({
  label,
  htmlFor,
  required = false,
  wide = false,
  children,
}: {
  label: string
  htmlFor: string
  required?: boolean
  wide?: boolean
  children: ReactNode
}) {
  return (
    <div className={wide ? '@md:col-span-2' : undefined}>
      <label htmlFor={htmlFor} className={labelClass}>
        {label}
        {required && <Required />}
      </label>
      {children}
    </div>
  )
}
