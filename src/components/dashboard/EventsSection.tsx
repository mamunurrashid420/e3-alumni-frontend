import { useEffect, useState } from 'react'
import { Link } from '@tanstack/react-router'
import { Calendar, Clock, MapPin } from 'lucide-react'
import { apiClient } from '@/api/client'
import type { Event } from '@/types/api'
import { cn } from '@/lib/utils'

function formatEventDate(iso: string) {
  const d = new Date(iso)
  return {
    date: d.getDate().toString(),
    month: d.toLocaleString('en-US', { month: 'short' }),
    time: d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true }),
  }
}

export function EventsSection() {
  const [events, setEvents] = useState<Event[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    apiClient
      .getEvents({ status: 'open', upcoming: true })
      .then((res) => setEvents(res.data))
      .catch(() => setEvents([]))
      .finally(() => setLoading(false))
  }, [])

  return (
    <div className="rounded-2xl border border-border bg-white p-5 shadow-sm">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-lg font-semibold text-[#111827]">Upcoming events</h3>
        <Link to="/dashboard/events" className="text-sm font-medium text-primary hover:underline">
          View all
        </Link>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[0, 1].map((n) => (
            <div key={n} className="h-20 animate-pulse rounded-xl bg-muted" />
          ))}
        </div>
      ) : events.length === 0 ? (
        <div className="flex flex-col items-center gap-2 py-6 text-center">
          <Calendar className="h-8 w-8 text-[#C5CEDC]" />
          <p className="text-sm text-muted-foreground">No upcoming events.</p>
        </div>
      ) : (
        <ul className="space-y-3">
          {events.slice(0, 4).map((event) => {
            const eventDate = formatEventDate(event.event_at)
            return (
              <li
                key={event.id}
                className={cn(
                  'flex items-center gap-3 rounded-xl border p-3 transition-colors',
                  event.is_registered ? 'border-[#BBF7D0] bg-[#F0FDF4]' : 'border-border hover:border-[#C9D6F5] hover:bg-accent/40'
                )}
              >
                <Link
                  to="/dashboard/events/$id"
                  params={{ id: String(event.id) }}
                  search={{ register: undefined }}
                  className="flex min-w-0 flex-1 items-center gap-3 no-underline"
                >
                  <div className="w-12 shrink-0 rounded-lg bg-[#021E40] py-1.5 text-center text-white">
                    <div className="text-lg font-bold leading-none">{eventDate.date}</div>
                    <div className="mt-0.5 text-[10px] font-semibold uppercase text-[#93A9CF]">{eventDate.month}</div>
                  </div>
                  <div className="min-w-0 flex-1">
                    <h4 className="truncate text-sm font-semibold text-[#111827]">{event.title}</h4>
                    <div className="mt-0.5 flex items-center gap-1.5 text-xs text-muted-foreground">
                      <Clock className="h-3 w-3 shrink-0" />
                      <span className="shrink-0">{eventDate.time}</span>
                      {event.location && (
                        <>
                          <MapPin className="ml-1 h-3 w-3 shrink-0" />
                          <span className="truncate">{event.location}</span>
                        </>
                      )}
                    </div>
                  </div>
                </Link>
                {event.is_registered ? (
                  <span className="shrink-0 rounded-full bg-[#DCFCE7] px-2.5 py-1 text-xs font-semibold text-[#166534]">Registered</span>
                ) : (
                  <Link
                    to="/dashboard/events/$id"
                    params={{ id: String(event.id) }}
                    search={{ register: '1' }}
                    className="shrink-0 rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
                  >
                    Register
                  </Link>
                )}
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
