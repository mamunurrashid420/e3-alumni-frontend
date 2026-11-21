import { createElement } from 'react'
import { apiClient } from '@/api/client'
import { MEMBERSHIP_FORM_ROOT_ID, MembershipFormPage } from '@/components/membershipForm/MembershipFormPage'
import { renderToPdf } from '@/lib/pdfFromElement'

const safe = (text: string | null): string =>
  (text ?? '')
    .replace(/[^A-Za-z0-9-]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 60)

/** Downloads the signed-in member's filled-in membership form as a PDF. */
export async function downloadMyMembershipForm(): Promise<void> {
  const form = await apiClient.getMyRegistrationForm()
  const name = [safe(form.membership_no), safe(form.full_name)].filter(Boolean).join('_') || 'Member'
  await renderToPdf(createElement(MembershipFormPage, { form }), MEMBERSHIP_FORM_ROOT_ID, `JSSAA_Membership_Form_${name}.pdf`)
}
