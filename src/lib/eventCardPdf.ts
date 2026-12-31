import { createElement } from 'react'
import { EVENT_CARD_ROOT_ID, EventCard } from '@/components/eventCard/EventCard'
import { formatRegistrationNo } from '@/lib/eventCard'
import { renderToPdf } from '@/lib/pdfFromElement'
import type { EventCardData } from '@/types/api'

/** Downloads a registrant's event card as a PDF. */
export async function downloadEventCard(card: EventCardData): Promise<void> {
  await renderToPdf(
    createElement(EventCard, { card }),
    EVENT_CARD_ROOT_ID,
    `JSSAA_Event_Card_${card.event.id}_${formatRegistrationNo(card.registration_id)}.pdf`,
  )
}
