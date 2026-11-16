import type { Payment, PaymentPurpose } from '@/types/api'

export const PAYMENT_PURPOSE_LABELS: Record<PaymentPurpose, string> = {
  ASSOCIATE_MEMBERSHIP_FEES: 'Associate Membership Fees',
  GENERAL_MEMBERSHIP_FEES: 'General Membership Fees',
  LIFETIME_MEMBERSHIP_FEES: 'Lifetime Membership Fees',
  YEARLY_SUBSCRIPTION_ASSOCIATE_MEMBER: 'Yearly Subscription for Associate Member',
  YEARLY_SUBSCRIPTION_GENERAL_MEMBER: 'Yearly Subscription for General Member',
  YEARLY_SUBSCRIPTION_LIFETIME_MEMBER: 'Yearly Subscription for Lifetime Member',
  SPECIAL_YEARLY_CONTRIBUTION_EXECUTIVE: 'Special Yearly Contribution for Executive Committee Members',
  REUNION_REGISTRATION_FEE: 'Reunion Registration Fee',
  PICNIC_REGISTRATION_FEE: 'Picnic Registration Fee',
  GET_TOGETHER_REGISTRATION_FEE: 'Get-together Registration Fee',
  OTHER_EVENT_FEE: 'Other Event Fee',
  DEBATE_COMPETITION_FEE: 'Debate Competition Fee',
  SPORTS_COMPETITION_FEE: 'Sports Competition Fee',
  FAIR_COMPETITION_FEE: 'Fair Competition Fee',
  APPLICATION_PROCESSING_FEE: 'Application Processing Fee',
  DONATIONS: 'Donations',
  PATRON: 'Patron',
  OTHERS: 'Others',
}

/**
 * Purposes a payer can choose, in display order. The lifetime yearly subscription
 * is retired: it keeps a label for old payments but is not offered.
 */
export const SELECTABLE_PAYMENT_PURPOSES: PaymentPurpose[] = [
  'ASSOCIATE_MEMBERSHIP_FEES',
  'GENERAL_MEMBERSHIP_FEES',
  'LIFETIME_MEMBERSHIP_FEES',
  'YEARLY_SUBSCRIPTION_ASSOCIATE_MEMBER',
  'YEARLY_SUBSCRIPTION_GENERAL_MEMBER',
  'SPECIAL_YEARLY_CONTRIBUTION_EXECUTIVE',
  'REUNION_REGISTRATION_FEE',
  'PICNIC_REGISTRATION_FEE',
  'GET_TOGETHER_REGISTRATION_FEE',
  'OTHER_EVENT_FEE',
  'DEBATE_COMPETITION_FEE',
  'SPORTS_COMPETITION_FEE',
  'FAIR_COMPETITION_FEE',
  'APPLICATION_PROCESSING_FEE',
  'DONATIONS',
  'PATRON',
  'OTHERS',
]

/** Purposes where the payer must describe what the payment is for (matches the API). */
const PURPOSES_REQUIRING_DETAILS: readonly string[] = ['OTHER_EVENT_FEE', 'OTHERS']

export function purposeRequiresDetails(purpose: string | null | undefined): boolean {
  return !!purpose && PURPOSES_REQUIRING_DETAILS.includes(purpose)
}

export function paymentPurposeLabel(purpose: string | null | undefined): string {
  if (!purpose) {
    return ''
  }
  return PAYMENT_PURPOSE_LABELS[purpose as PaymentPurpose] ?? purpose.replace(/_/g, ' ')
}

/** Label plus the payer's description, e.g. "Others: Library books". */
export function describePaymentPurpose(
  payment: Pick<Payment, 'payment_purpose' | 'payment_purpose_details'>,
): string {
  const label = paymentPurposeLabel(payment.payment_purpose)
  return payment.payment_purpose_details ? `${label}: ${payment.payment_purpose_details}` : label
}
