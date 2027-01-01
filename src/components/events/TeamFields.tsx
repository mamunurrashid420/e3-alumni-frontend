import { Trophy } from 'lucide-react'
import type { EventTeamMember } from '@/types/api'
import { Input } from '@/components/ui/input'
import { MAX_TEAM_SIZE } from '@/lib/eventRegistration'
import { Field, FormSection, PhotoField, inputClass } from '@/components/events/registrationFields'

interface TeamFieldsProps {
  /** What this event calls a team, e.g. House. */
  label: string
  id: (field: string) => string
  name: string
  onName: (value: string) => void
  institute: string
  onInstitute: (value: string) => void
  teamPhoto: File | null
  onTeamPhoto: (file: File | null) => void
  institutePhoto: File | null
  onInstitutePhoto: (file: File | null) => void
  onPhotoBusy: (busy: boolean) => void
  /** Number of people as typed, leader included. */
  size: string
  onSize: (value: string) => void
  /** Everyone besides the leader. */
  members: EventTeamMember[]
  onMember: (index: number, patch: Partial<EventTeamMember>) => void
}

/** Competition part of the registration form: the team, its photos and one block per member. */
export function TeamFields(props: TeamFieldsProps) {
  const { label, id, members, onMember } = props

  return (
    <div className="space-y-4">
      <FormSection icon={Trophy} title={label}>
        <Field label={`${label} name`} htmlFor={id('team_name')} required>
          <Input id={id('team_name')} value={props.name} onChange={(e) => props.onName(e.target.value)} required maxLength={255} className={inputClass} />
        </Field>
        <Field label="Institute name" htmlFor={id('institute_name')}>
          <Input id={id('institute_name')} value={props.institute} onChange={(e) => props.onInstitute(e.target.value)} maxLength={255} placeholder="School or organisation (optional)" className={inputClass} />
        </Field>
        <PhotoField id={id('team_photo')} label={`${label} photo`} hint="Everyone together" value={props.teamPhoto} onChange={props.onTeamPhoto} onBusy={props.onPhotoBusy} required />
        <PhotoField id={id('institute_photo')} label="Institute photo" hint="Optional" value={props.institutePhoto} onChange={props.onInstitutePhoto} onBusy={props.onPhotoBusy} />
        <Field label="Number of people, with the leader" htmlFor={id('team_member_count')} required>
          <Input
            id={id('team_member_count')}
            type="number"
            inputMode="numeric"
            min={1}
            max={MAX_TEAM_SIZE}
            value={props.size}
            onChange={(e) => props.onSize(e.target.value)}
            required
            className={inputClass}
          />
        </Field>
      </FormSection>

      {members.map((member, i) => {
        const field = (key: string) => id(`member_${i}_${key}`)
        return (
          <fieldset key={i} className="rounded-xl border border-border bg-white p-4">
            <legend className="px-1 text-sm font-semibold text-foreground">{label} member {i + 2}</legend>
            <div className="grid gap-4 @md:grid-cols-2">
              <Field label="Name" htmlFor={field('name')} required>
                <Input id={field('name')} value={member.name} onChange={(e) => onMember(i, { name: e.target.value })} required maxLength={255} className={inputClass} />
              </Field>
              <Field label="Phone number" htmlFor={field('phone')} required>
                <Input id={field('phone')} value={member.phone} onChange={(e) => onMember(i, { phone: e.target.value })} required maxLength={50} inputMode="tel" placeholder="01XXXXXXXXX" className={inputClass} />
              </Field>
              <Field label="Father's name" htmlFor={field('father_name')}>
                <Input id={field('father_name')} value={member.father_name} onChange={(e) => onMember(i, { father_name: e.target.value })} maxLength={255} placeholder="Optional" className={inputClass} />
              </Field>
              <Field label="Email" htmlFor={field('email')}>
                <Input id={field('email')} type="email" value={member.email} onChange={(e) => onMember(i, { email: e.target.value })} maxLength={255} placeholder="Optional" className={inputClass} />
              </Field>
            </div>
          </fieldset>
        )
      })}
    </div>
  )
}
