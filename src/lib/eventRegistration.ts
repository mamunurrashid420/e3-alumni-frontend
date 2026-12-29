import type { EventFee, EventTeamMember } from '@/types/api'

export type BatchExam = 'SSC' | 'JSC'

/** Most people a team can have, leader included (same as the server). */
export const MAX_TEAM_SIZE = 50

/** What someone who is not logged in can register as: the admin's own rows, never Member or Guest. */
export function participantTypes(fees: EventFee[]): EventFee[] {
  return fees.filter((fee) => fee.type === 'extra')
}

/**
 * Preview of the total the server will charge: the registrant's own fee once, plus their guests.
 * Summed in poisha so decimals don't drift.
 */
export function registrationTotal(participant: EventFee | undefined, guestFee: EventFee | undefined, guests: number): number {
  const poisha = (fee: EventFee | undefined) => Math.round((fee?.amount ?? 0) * 100)
  return (poisha(participant) + poisha(guestFee) * guests) / 100
}

/** Gatherings ask members, and the types the admin marked, for their SSC/JSC batch; competitions never do. */
export function batchRequired(participant: EventFee | undefined, isCompetition: boolean): boolean {
  return !isCompetition && (participant?.type === 'member' || participant?.needs_batch === true)
}

const EMPTY_TEAM_MEMBER: EventTeamMember = { name: '', phone: '', father_name: '', email: '' }

/**
 * One row per team member besides the leader. Rows already typed are kept in `typed`, so lowering the
 * number and raising it again brings them back.
 */
export function teamMemberRows(typed: EventTeamMember[], teamSize: number): EventTeamMember[] {
  return Array.from({ length: Math.max(0, teamSize - 1) }, (_, i) => typed[i] ?? EMPTY_TEAM_MEMBER)
}

/** Stored batch value, e.g. `SSC 2005`. */
export function formatBatch(exam: BatchExam, year: number): string {
  return `${exam} ${year}`
}

/** A member's batch from their profile: SSC year first, else JSC year. */
export function batchFromProfile(
  profile: { ssc_year: number | null; jsc_year: number | null } | null | undefined,
): { exam: BatchExam; year: number } | null {
  if (profile?.ssc_year != null) return { exam: 'SSC', year: profile.ssc_year }
  if (profile?.jsc_year != null) return { exam: 'JSC', year: profile.jsc_year }
  return null
}

/** Taka amount for display: `৳2,500`, or `৳999.99` when there are poisha. */
export function formatTaka(amount: number): string {
  const whole = Number.isInteger(amount)
  return `৳${amount.toLocaleString('en-IN', {
    minimumFractionDigits: whole ? 0 : 2,
    maximumFractionDigits: 2,
  })}`
}

/** Turn what was typed in a count box into a count between `min` and `max` (blank counts as `min`). */
export function clampCount(raw: string, min: number, max = 50): number {
  const n = Math.floor(Number(raw))
  if (raw.trim() === '' || Number.isNaN(n)) return min
  return Math.max(min, Math.min(max, n))
}
