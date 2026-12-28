import { createElement } from 'react'
import { ADMIT_CARD_ROOT_ID, AdmitCard } from '@/components/admitCard/AdmitCard'
import { formatRollNumber } from '@/lib/admitCardFormat'
import { renderToPdf } from '@/lib/pdfFromElement'
import type { AdmitCardData } from '@/types/api'

/** Downloads an applicant's admit card as a PDF. */
export async function downloadAdmitCard(card: AdmitCardData): Promise<void> {
  await renderToPdf(
    createElement(AdmitCard, { card }),
    ADMIT_CARD_ROOT_ID,
    `JSSAA_Admit_Card_${formatRollNumber(card.roll_number)}.pdf`,
  )
}
