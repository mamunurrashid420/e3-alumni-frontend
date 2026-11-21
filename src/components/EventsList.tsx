import { useEffect, useState } from 'react'
import { Link } from '@tanstack/react-router'
import { ArrowRight, CalendarDays, Clock, MapPin, Users } from 'lucide-react'
import { apiClient } from '@/api/client'
import type { Event } from '@/types/api'
import { useAuthStore } from '@/stores/authStore'
import { RecentNewsSection } from '@/components/ui/homepage/RecentNewsSection'
import { PhotoViewer } from '@/components/PhotoViewer'
import { cn } from '@/lib/utils'

function formatEventDate(iso: string) {
  const d = new Date(iso)
  return {
    date: d.getDate().toString(),
    month: d.toLocaleString('en-US', { month: 'short' }),
    time: d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true }),
  }
}

function eventDetailPath(dashboardContext: boolean, isAuthenticated: boolean): '/dashboard/events/$id' | '/events/$id' {
  return dashboardContext || isAuthenticated ? '/dashboard/events/$id' : '/events/$id'
}

function EventCard({
  event,
  dashboardContext,
  isAuthenticated,
  onViewPhoto,
}: {
  event: Event
  dashboardContext: boolean
  isAuthenticated: boolean
  onViewPhoto?: (src: string, alt: string) => void
}) {
  const eventDate = formatEventDate(event.event_at)
  const isOpen = event.status === 'open'
  const toPath = eventDetailPath(dashboardContext, isAuthenticated)
  return (
    <div className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-white shadow-sm transition-shadow hover:shadow-md">
      <div className="relative">
        {event.cover_photo ? (
          <button
            type="button"
            onClick={() => onViewPhoto?.(event.cover_photo!, event.title)}
            className="block w-full cursor-zoom-in"
            aria-label="View full size photo"
          >
            <span
              className="block aspect-[16/9] w-full bg-cover bg-center"
              style={{ backgroundImage: `url(${event.cover_photo})` }}
            />
          </button>
        ) : (
          <div className="flex aspect-[16/9] w-full items-center justify-center bg-gradient-to-br from-[#021E40] to-[#3B60C9]">
            <CalendarDays className="h-10 w-10 text-white/40" />
          </div>
        )}
        <div className="pointer-events-none absolute left-3 top-3 w-14 rounded-xl bg-white py-1.5 text-center shadow-md">
          <div className="text-xl font-bold leading-none text-[#111827]">{eventDate.date}</div>
          <div className="mt-0.5 text-[11px] font-semibold uppercase text-primary">{eventDate.month}</div>
        </div>
        <span className="pointer-events-none absolute right-3 top-3 rounded-full bg-white/95 px-2.5 py-0.5 text-xs font-semibold text-[#374151] shadow-sm">
          {event.kind_label}
        </span>
      </div>

      <div className="flex flex-1 flex-col gap-3 p-4">
        <Link
          to={toPath}
          params={{ id: String(event.id) }}
          search={{ register: undefined }}
          className="no-underline"
        >
          <h3 className="line-clamp-2 font-semibold leading-snug text-[#111827] transition-colors group-hover:text-primary">
            {event.title}
          </h3>
        </Link>
        <div className="space-y-1 text-sm text-muted-foreground">
          <div className="flex items-center gap-2">
            <Clock className="h-3.5 w-3.5 shrink-0" />
            <span>{eventDate.time}</span>
          </div>
          {event.location && (
            <div className="flex items-center gap-2">
              <MapPin className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">{event.location}</span>
            </div>
          )}
          {event.registration_count !== undefined && isOpen && (
            <div className="flex items-center gap-2">
              <Users className="h-3.5 w-3.5 shrink-0" />
              <span>{event.registration_count} registered</span>
            </div>
          )}
        </div>
        <div className="mt-auto flex items-center gap-2 pt-1">
          {isOpen && (
            <Link
              to={toPath}
              params={{ id: String(event.id) }}
              search={{ register: '1' }}
              className="inline-flex h-9 items-center rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
            >
              Register
            </Link>
          )}
          <Link
            to={toPath}
            params={{ id: String(event.id) }}
            search={{ register: undefined }}
            className="inline-flex h-9 items-center gap-1 rounded-lg px-3 text-sm font-medium text-primary transition-colors hover:bg-accent"
          >
            Details
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </div>
  )
}

interface EventsListProps {
  dashboardContext?: boolean
}

export function EventsList({ dashboardContext = false }: EventsListProps) {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated)
  const [upcoming, setUpcoming] = useState<Event[]>([])
  const [past, setPast] = useState<Event[]>([])
  const [loading, setLoading] = useState(true)
  const [photoViewerOpen, setPhotoViewerOpen] = useState(false)
  const [photoViewerSrc, setPhotoViewerSrc] = useState<string | null>(null)
  const [photoViewerAlt, setPhotoViewerAlt] = useState('')

  const handleViewPhoto = (src: string, alt: string) => {
    setPhotoViewerSrc(src)
    setPhotoViewerAlt(alt)
    setPhotoViewerOpen(true)
  }

  useEffect(() => {
    Promise.all([
      apiClient.getEvents({ status: 'open', upcoming: true }),
      apiClient.getEvents({ status: 'closed' }),
    ])
      .then(([upRes, pastRes]) => {
        setUpcoming(upRes.data)
        setPast(pastRes.data)
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const renderGrid = (events: Event[], emptyText: string) => {
    if (loading) {
      return (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {[0, 1, 2].map((n) => (
            <div key={n} className="h-72 animate-pulse rounded-2xl bg-[#E2E7EF]" />
          ))}
        </div>
      )
    }
    if (events.length === 0) {
      return (
        <p className="rounded-2xl border border-dashed border-border bg-white px-4 py-10 text-center text-sm text-muted-foreground">
          {emptyText}
        </p>
      )
    }
    return (
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {events.map((event) => (
          <EventCard
            key={event.id}
            event={event}
            dashboardContext={dashboardContext}
            isAuthenticated={isAuthenticated}
            onViewPhoto={handleViewPhoto}
          />
        ))}
      </div>
    )
  }

  return (
    <div className="brand-theme relative w-full text-foreground">
      <section className={cn('w-full', !dashboardContext && 'mx-auto max-w-7xl px-4 py-12 md:px-8 md:py-16')}>
        <h2 className="mb-5 text-xl font-bold text-[#111827] md:text-2xl">Upcoming events</h2>
        {renderGrid(upcoming, 'No upcoming events right now.')}

        {!loading && (
          <>
            <h2 className="mb-5 mt-12 text-xl font-bold text-[#111827] md:text-2xl">Past events</h2>
            {renderGrid(past, 'No past events.')}
          </>
        )}
      </section>
      {!dashboardContext && <RecentNewsSection />}
      <PhotoViewer
        open={photoViewerOpen}
        onClose={() => setPhotoViewerOpen(false)}
        src={photoViewerSrc}
        alt={photoViewerAlt}
      />
    </div>
  )
}
