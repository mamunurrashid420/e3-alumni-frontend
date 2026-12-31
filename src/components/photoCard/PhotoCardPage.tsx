import { useParams } from '@tanstack/react-router'
import { apiClient } from '@/api/client'
import type { EventCardData } from '@/types/api'
import { EventCardLinkPage } from '@/components/eventCard/EventCardLinkPage'
import { PhotoCardEditor } from '@/components/photoCard/PhotoCardEditor'
import { formatRegistrationNo } from '@/lib/eventCard'

/** The event's design and the registrant's own photo, ready for the canvas. */
async function loadPictures(token: string, card: EventCardData): Promise<{ design: Blob; photo: Blob | null }> {
  const [design, photo] = await Promise.all([
    apiClient.getPhotoCardDesign(token),
    card.photo ? fetch(card.photo).then((r) => r.blob()) : null,
  ])
  return { design, photo }
}

/** Photo card page behind the private link sent when a registration is approved (/p/$token). */
export function PhotoCardPage() {
  const { token = '' } = useParams({ strict: false })

  return (
    <EventCardLinkPage token={token} load={loadPictures}>
      {(card, { design, photo }) => (
        <>
          <h1 className="text-2xl font-extrabold md:text-3xl">Your photo card</h1>
          <p className="mt-1 mb-6 text-muted-foreground">{card.event.heading}</p>
          <PhotoCardEditor
            design={design}
            photo={photo}
            filename={`JSSAA_Photo_Card_${card.event.id}_${formatRegistrationNo(card.registration_id)}`}
          />
          <p className="mt-4 text-sm text-muted-foreground">
            The picture is made on your phone or computer. A photo you add here is not sent to JSSAA.
          </p>
        </>
      )}
    </EventCardLinkPage>
  )
}
