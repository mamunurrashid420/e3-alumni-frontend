import { useEffect, useState } from 'react'
import { Link } from '@tanstack/react-router'
import { toast } from 'sonner'
import {
  Briefcase,
  LogIn,
  Minus,
  Paperclip,
  Plus,
  Tag,
  Ticket,
  UserRound,
} from 'lucide-react'
import { apiClient } from '@/api/client'
import type { Event, EventRegistrationPayload, EventTeamMember } from '@/types/api'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useAuthStore } from '@/stores/authStore'
import { BATCH_YEAR_OPTIONS } from '@/lib/siteSettings'
import {
  MAX_TEAM_SIZE,
  batchFromProfile,
  batchRequired,
  clampCount,
  formatBatch,
  formatTaka,
  participantTypes,
  registrationTotal,
  teamMemberRows,
  type BatchExam,
} from '@/lib/eventRegistration'
import { preparePhoto, uploadProblem } from '@/lib/photoUpload'
import { TeamFields } from '@/components/events/TeamFields'
import { DocumentField, Field, FormSection, PhotoField, SectionTitle, inputClass } from '@/components/events/registrationFields'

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

/** Payment documents the server accepts; unlike photos, no WebP. */
const PAYMENT_TYPES = ['application/pdf', 'image/jpeg', 'image/png']

/**
 * The one event registration form (event page and homepage pop-ups). The person picks what they
 * register as, sees that fee only, and can add guests; competitions add the team. The total is a
 * preview of what the server charges.
 */
export function EventRegistrationForm({ event, mode, onRegistered, onCancel, idPrefix = 'reg' }: EventRegistrationFormProps) {
  const asMember = mode === 'member'
  const user = useAuthStore((s) => s.user)
  const fetchUser = useAuthStore((s) => s.fetchUser)
  const fees = event.fees ?? []
  const memberFee = fees.find((fee) => fee.type === 'member')
  const guestFee = fees.find((fee) => fee.type === 'guest')
  const types = participantTypes(fees)

  // Fee id as text: '' until someone who is not logged in chooses.
  const [chosenType, setChosenType] = useState('')
  const [bringsGuests, setBringsGuests] = useState(false)
  // Kept as typed and clamped only when used, so clearing the box never snaps it back.
  const [rawGuests, setRawGuests] = useState('1')
  const [photo, setPhoto] = useState<File | null>(null)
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
  const [instituteName, setInstituteName] = useState('')
  const [teamPhoto, setTeamPhoto] = useState<File | null>(null)
  const [institutePhoto, setInstitutePhoto] = useState<File | null>(null)
  const [teamSize, setTeamSize] = useState('')
  const [typedMembers, setTypedMembers] = useState<EventTeamMember[]>([])
  const [guestDetails, setGuestDetails] = useState('')
  const [notes, setNotes] = useState('')
  const [paymentDocument, setPaymentDocument] = useState<File | null>(null)
  const [submitting, setSubmitting] = useState(false)
  // Files still being shrunk. Sending waits for them, or the form would go without the file just chosen.
  const [preparing, setPreparing] = useState(0)
  const trackBusy = (busy: boolean) => setPreparing((n) => n + (busy ? 1 : -1))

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

  const id = (field: string) => `${idPrefix}_${field}`
  const participant = asMember ? memberFee : fees.find((fee) => String(fee.id) === chosenType)
  const mustLogIn = !asMember && (participant?.type === 'member' || types.length === 0)
  const guests = bringsGuests && guestFee ? clampCount(rawGuests, 1) : 0
  const total = registrationTotal(participant, guestFee, guests)
  const isCompetition = event.is_competition
  const teamLabel = event.team_label || 'Team'
  const needsBatch = batchRequired(participant, isCompetition)
  const profilePhoto = asMember ? user?.profile?.photo ?? null : null
  const teamMembers = teamMemberRows(typedMembers, clampCount(teamSize, 1, MAX_TEAM_SIZE))

  const updateTeamMember = (index: number, patch: Partial<EventTeamMember>) =>
    setTypedMembers((prev) => {
      const next = teamMemberRows(prev, Math.max(prev.length, index + 1) + 1)
      next[index] = { ...next[index], ...patch }
      return next
    })

  const choosePaymentDocument = async (file: File) => {
    trackBusy(true)
    try {
      const problem = file.type.startsWith('image/') ? null : uploadProblem(file, PAYMENT_TYPES)
      if (problem) throw new Error(problem)
      setPaymentDocument(file.type.startsWith('image/') ? await preparePhoto(file, PAYMENT_TYPES) : file)
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'This file could not be read.')
    } finally {
      trackBusy(false)
    }
  }

  /** The first thing still missing that the browser does not check itself, or null. */
  const missing = (): { message: string; field: string } | null => {
    if (!participant) return { message: 'Choose what you are registering as.', field: 'participant_type' }
    if (!photo && !profilePhoto) return { message: 'Add a formal photo of yourself.', field: 'photo' }
    if (needsBatch && batchYear === '') return { message: 'Choose your SSC/JSC batch.', field: 'batch_year' }
    if (isCompetition && !teamPhoto) return { message: `Add the ${teamLabel.toLowerCase()} photo.`, field: 'team_photo' }
    return null
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (submitting || preparing > 0) return
    const problem = missing()
    if (problem) {
      toast.error(problem.message)
      document.getElementById(id(problem.field))?.focus()
      return
    }
    const payload: EventRegistrationPayload = {
      participant_fee_id: asMember ? undefined : participant?.id,
      guests,
      photo,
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
      institute_name: isCompetition ? instituteName : undefined,
      team_member_count: isCompetition ? teamMembers.length + 1 : null,
      team_members: isCompetition ? teamMembers : undefined,
      team_photo: isCompetition ? teamPhoto : null,
      institute_photo: isCompetition ? institutePhoto : null,
      guest_details: guests > 0 ? guestDetails : undefined,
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
      toast.success('Registration received. You will get a message when it is approved.')
      onRegistered()
    } catch (err: unknown) {
      const msg = err && typeof err === 'object' && 'message' in err ? (err as { message: string }).message : 'Registration failed'
      toast.error(msg)
    } finally {
      setSubmitting(false)
    }
  }

  const guestRequired = !asMember
  const stepGuests = (delta: number) => setRawGuests(String(clampCount(String(guests + delta), 1)))

  return (
    <form onSubmit={handleSubmit} className="brand-theme @container space-y-6 text-foreground">
      <section className="space-y-3">
        <SectionTitle icon={Tag} title="Register as" />
        {asMember ? (
          <div className="flex items-center justify-between gap-3 rounded-lg bg-muted px-3 py-2.5 text-sm">
            <span className="font-medium text-foreground">Member</span>
            <span className="font-semibold tabular-nums text-foreground">{formatTaka(memberFee?.amount ?? 0)}</span>
          </div>
        ) : (
          types.length > 0 && (
            <Field label="Participant type" htmlFor={id('participant_type')} required>
              <select id={id('participant_type')} value={chosenType} onChange={(e) => setChosenType(e.target.value)} required className={fieldClass}>
                <option value="">Choose one</option>
                {memberFee && <option value={memberFee.id}>Member</option>}
                {types.map((fee) => (
                  <option key={fee.id} value={fee.id}>{fee.name}</option>
                ))}
              </select>
              {participant && (
                <p className="mt-2 text-sm text-muted-foreground">
                  Fee: <span className="font-semibold tabular-nums text-foreground">{formatTaka(participant.amount)}</span>
                </p>
              )}
            </Field>
          )
        )}
        {mustLogIn && (
          <div className="flex flex-wrap items-center gap-3 rounded-lg border border-[#C9D6F5] bg-accent px-4 py-3 text-sm">
            <p className="min-w-0 flex-1 basis-56 text-[#374151]">
              {types.length === 0
                ? 'Only members can register for this event. Log in to continue.'
                : 'Members log in to get the Member fee. Your details are filled in for you.'}
            </p>
            <Button asChild className="h-10">
              <Link to="/login" search={{ redirect: `/dashboard/events/${event.id}` }}>
                <LogIn className="h-4 w-4" />
                Log in
              </Link>
            </Button>
          </div>
        )}
      </section>

      {/* Hidden, not removed, so choosing Member by mistake loses nothing typed or uploaded. */}
      <div hidden={mustLogIn} className="space-y-6">
        <FormSection icon={UserRound} title={isCompetition ? `${teamLabel} leader` : 'Participant details'}>
          {asMember && user?.member_id && (
            <div className="@md:col-span-2 flex items-center justify-between gap-3 rounded-lg bg-muted px-3 py-2.5">
              <span className="text-sm text-muted-foreground">Member ID</span>
              <span className="rounded-md bg-white px-2 py-0.5 font-mono text-sm font-semibold text-foreground ring-1 ring-border">
                {user.member_id}
              </span>
            </div>
          )}
          <Field label={isCompetition ? 'Leader name' : 'Participant name'} htmlFor={id('name')} required={guestRequired}>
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
            <Field label="SSC/JSC batch" htmlFor={id('batch_year')} required={needsBatch}>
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
                  required={needsBatch}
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
          <PhotoField
            id={id('photo')}
            label="Formal photo"
            hint="A clear photo of your face"
            value={photo}
            onChange={setPhoto}
            onBusy={trackBusy}
            required
            currentUrl={profilePhoto}
            wide
          />
          <Field label="Permanent address" htmlFor={id('address')} required={guestRequired} wide>
            <textarea id={id('address')} rows={2} value={address} onChange={(e) => setAddress(e.target.value)} required={guestRequired} placeholder="Village / road, upazila, district" className={`${fieldClass} h-auto min-h-[64px]`} />
          </Field>
        </FormSection>

        {isCompetition ? (
          <TeamFields
            label={teamLabel}
            id={id}
            name={teamName}
            onName={setTeamName}
            institute={instituteName}
            onInstitute={setInstituteName}
            teamPhoto={teamPhoto}
            onTeamPhoto={setTeamPhoto}
            institutePhoto={institutePhoto}
            onInstitutePhoto={setInstitutePhoto}
            onPhotoBusy={trackBusy}
            size={teamSize}
            onSize={setTeamSize}
            members={teamMembers}
            onMember={updateTeamMember}
          />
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
          <SectionTitle icon={Ticket} title="Guests and fee" />
          {guestFee && (
            <label className="flex w-fit cursor-pointer items-center gap-2.5 text-sm font-medium text-foreground">
              <input
                type="checkbox"
                checked={bringsGuests}
                onChange={(e) => setBringsGuests(e.target.checked)}
                className="h-4 w-4 accent-primary"
              />
              I am bringing guests
            </label>
          )}
          <div className="overflow-hidden rounded-xl border border-border bg-white">
            <div className="flex items-center justify-between gap-4 px-4 py-3 text-sm font-medium text-foreground">
              <span className="min-w-0">{participant ? participant.name : 'Choose a participant type above'}</span>
              <span className="tabular-nums">{participant ? formatTaka(participant.amount) : '—'}</span>
            </div>
            {bringsGuests && guestFee && (
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-border px-4 py-3">
                <div className="w-full min-w-0 @sm:w-auto @sm:flex-1">
                  <label htmlFor={id('guests')} className="block text-sm font-medium text-foreground">{guestFee.name}</label>
                  <span className="text-xs text-muted-foreground">{formatTaka(guestFee.amount)} each</span>
                </div>
                <div className="inline-flex h-9 items-center rounded-lg border border-input bg-white">
                  <button
                    type="button"
                    onClick={() => stepGuests(-1)}
                    disabled={guests <= 1}
                    className="flex h-full w-9 items-center justify-center rounded-l-lg text-muted-foreground hover:bg-muted hover:text-foreground disabled:pointer-events-none disabled:opacity-40"
                    aria-label="Fewer guests"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <input
                    id={id('guests')}
                    type="number"
                    inputMode="numeric"
                    min={1}
                    max={50}
                    value={rawGuests}
                    onChange={(e) => setRawGuests(e.target.value)}
                    onBlur={() => setRawGuests(String(guests))}
                    className="h-full w-[44px] border-x border-input bg-transparent text-center text-sm font-semibold [appearance:textfield] focus:outline-none focus-visible:bg-accent [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                  />
                  <button
                    type="button"
                    onClick={() => stepGuests(1)}
                    disabled={guests >= 50}
                    className="flex h-full w-9 items-center justify-center rounded-r-lg text-muted-foreground hover:bg-muted hover:text-foreground disabled:pointer-events-none disabled:opacity-40"
                    aria-label="More guests"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
                <span className="ml-auto w-[88px] text-right text-sm font-medium tabular-nums text-foreground @sm:ml-0">
                  {formatTaka(guestFee.amount * guests)}
                </span>
              </div>
            )}
            <div className="flex items-center justify-between bg-[#021E40] px-4 py-3 text-white">
              <span className="text-sm font-medium text-[#C9D6EA]">Total to pay</span>
              <span className="text-lg font-bold tabular-nums">{formatTaka(total)}</span>
            </div>
          </div>
          {guests > 0 && (
            <Field label="Guest details" htmlFor={id('guest_details')}>
              <textarea id={id('guest_details')} rows={2} value={guestDetails} onChange={(e) => setGuestDetails(e.target.value)} placeholder="Names or details of the people coming with you (optional)" className={`${fieldClass} h-auto min-h-[64px]`} />
            </Field>
          )}
        </section>

        <FormSection icon={Paperclip} title="Payment and notes">
          <DocumentField id={id('payment_document')} label="Payment document" value={paymentDocument} onChoose={choosePaymentDocument} />
          <Field label="Notes" htmlFor={id('notes')} wide>
            <textarea id={id('notes')} rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Dietary requirements, special requests... (optional)" className={`${fieldClass} h-auto min-h-[64px]`} />
          </Field>
        </FormSection>
      </div>

      <div className="flex flex-col-reverse gap-2 border-t border-border pt-5 @sm:flex-row @sm:items-center @sm:justify-end">
        <Button type="button" variant="outline" onClick={onCancel} disabled={submitting} className="h-10">
          Cancel
        </Button>
        {!mustLogIn && (
          <Button type="submit" disabled={submitting || preparing > 0} className="h-10 px-6">
            {submitting ? 'Submitting...' : preparing > 0 ? 'Preparing photo...' : `Submit registration · ${formatTaka(total)}`}
          </Button>
        )}
      </div>
    </form>
  )
}
