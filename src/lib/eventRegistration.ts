import type { EventFee } from '@/types/api'

export type BatchExam = 'SSC' | 'JSC'

/** Rows the registrant can count: everything except Member for someone not logged in. */
export function visibleFees(fees: EventFee[], asMember: boolean): EventFee[] {
  return asMember ? fees : fees.filter((fee) => fee.type !== 'member')
}

/** Starting counts: a member is 1 on Member, a non-member is 1 on Guest, everything else 0. */
export function initialCounts(fees: EventFee[], asMember: boolean): Record<number, number> {
  const counts: Record<number, number> = {}
  for (const fee of visibleFees(fees, asMember)) {
    if (fee.type === 'member') counts[fee.id] = 1
    else if (fee.type === 'guest') counts[fee.id] = asMember ? 0 : 1
    else counts[fee.id] = 0
  }
  return counts
}

/**
 * Preview of the total the server will charge: a member's Member row always counts 1, the Member
 * row is ignored for non-members. Summed in poisha so decimals don't drift.
 */
export function feeTotal(fees: EventFee[], counts: Record<number, number>, asMember: boolean): number {
  let poisha = 0
  for (const fee of fees) {
    let count = counts[fee.id] ?? 0
    if (fee.type === 'member') count = asMember ? 1 : 0
    poisha += Math.round(fee.amount * 100) * Math.max(0, Math.floor(count))
  }
  return poisha / 100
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

/** Turn what was typed in a count box into a count between `min` and 50 (blank counts as `min`). */
export function clampCount(raw: string, min: number): number {
  const n = Math.floor(Number(raw))
  if (raw.trim() === '' || Number.isNaN(n)) return min
  return Math.max(min, Math.min(50, n))
}
