import { useState } from 'react'
import { Link, useParams } from '@tanstack/react-router'
import { Download, Image } from 'lucide-react'
import { toast } from 'sonner'
import type { EventCardData } from '@/types/api'
import { Button } from '@/components/ui/button'
import { EventCardLinkPage } from '@/components/eventCard/EventCardLinkPage'
import { downloadEventCard } from '@/lib/eventCardPdf'
import { formatRegistrationNo } from '@/lib/eventCard'

const nothingMore = async () => null

/** Event card page behind the private link sent when a registration is approved (/e/$token). */
export function EventCardDownload() {
  const { token = '' } = useParams({ strict: false })
  const [downloading, setDownloading] = useState(false)

  const download = async (card: EventCardData) => {
    setDownloading(true)
    try {
      await downloadEventCard(card)
    } catch {
      toast.error('The event card could not be prepared. Please try again.')
    } finally {
      setDownloading(false)
    }
  }

  return (
    <EventCardLinkPage token={token} load={nothingMore}>
      {(card) => (
        <>
          <h1 className="text-2xl font-extrabold md:text-3xl">Event card</h1>
          <p className="mt-1 text-muted-foreground">{card.event.heading}</p>
          <dl className="my-6 divide-y divide-border rounded-[10px] border border-border">
            {(
              [
                ['Registration', formatRegistrationNo(card.registration_id)],
                ['Name', card.name],
                ['Registered as', card.participant_type],
                ['Member ID', card.member_id],
                ['Batch', card.ssc_jsc],
                ['Date', formatWhen(card.event.event_at)],
                ['Venue', card.event.location],
              ] as const
            )
              .filter(([, value]) => value !== null && value !== '')
              .map(([label, value]) => (
                <div key={label} className="flex gap-4 px-4 py-3">
                  <dt className="w-28 shrink-0 text-muted-foreground">{label}</dt>
                  <dd className="min-w-0 break-words font-semibold">{value}</dd>
                </div>
              ))}
          </dl>
          <Button className="h-11 w-full" onClick={() => download(card)} disabled={downloading}>
            <Download className="h-4 w-4" />
            {downloading ? 'Preparing...' : 'Download event card'}
          </Button>
          {card.has_photo_card && (
            <Button asChild variant="outline" className="mt-3 h-11 w-full">
              <Link to="/p/$token" params={{ token }}>
                <Image className="h-4 w-4" />
                Make your photo card
              </Link>
            </Button>
          )}
          <p className="mt-4 text-sm text-muted-foreground">
            Bring the card to the event. Keep this link private: anyone who has it can open your card.
          </p>
        </>
      )}
    </EventCardLinkPage>
  )
}

function formatWhen(iso: string): string {
  return new Date(iso).toLocaleString('en-GB', {
    timeZone: 'Asia/Dhaka',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  })
}
