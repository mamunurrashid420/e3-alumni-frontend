import { useEffect, useState, type ReactNode } from 'react'
import { Link, useParams, useNavigate, useSearch } from '@tanstack/react-router'
import { ArrowLeft, CalendarDays, CheckCircle2, Clock, MapPin, Users, XCircle } from 'lucide-react'
import { apiClient } from '@/api/client'
import type { Event as EventType } from '@/types/api'
import { Button } from '@/components/ui/button'
import { toast } from 'sonner'
import { useAuthStore } from '@/stores/authStore'
import { PhotoViewer } from '@/components/PhotoViewer'
import { EventRegistrationForm } from '@/components/events/EventRegistrationForm'

/** "Sat, 20 Feb 2027" and "4:00 PM" */
function formatWhen(iso: string) {
  const d = new Date(iso)
  return {
    date: d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }),
    time: d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true }),
  }
}

interface EventDetailProps {
  dashboardContext?: boolean
}

export function EventDetail({ dashboardContext = false }: EventDetailProps) {
  const params = useParams({ strict: false })
  const id = params?.id
  const navigate = useNavigate()
  const search = useSearch({ strict: false }) as { register?: string }
  const wantsRegister = search?.register === '1'
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated)
  const [event, setEvent] = useState<EventType | null>(null)
  const [loading, setLoading] = useState(true)
  const [registering, setRegistering] = useState(false)
  const [showRegistrationForm, setShowRegistrationForm] = useState(wantsRegister)
  const [photoViewerOpen, setPhotoViewerOpen] = useState(false)
  const [photoViewerSrc, setPhotoViewerSrc] = useState<string | null>(null)
  const [photoViewerAlt, setPhotoViewerAlt] = useState('')

  const eventsBasePath = dashboardContext ? '/dashboard/events' : '/events'

  useEffect(() => {
    if (!id) return
    const n = parseInt(id, 10)
    if (Number.isNaN(n)) {
      setLoading(false)
      return
    }
    apiClient
      .getEvent(n)
      .then((res) => setEvent(res.data))
      .catch(() => setEvent(null))
      .finally(() => setLoading(false))
  }, [id])

  // Logged-in users who open the public page with ?register=1 register from the dashboard.
  useEffect(() => {
    if (dashboardContext || !isAuthenticated || !id || !wantsRegister) return
    navigate({ to: '/dashboard/events/$id', params: { id }, search: { register: '1' } })
  }, [dashboardContext, isAuthenticated, id, wantsRegister, navigate])

  useEffect(() => {
    if (wantsRegister) setShowRegistrationForm(true)
  }, [wantsRegister])

  const handleRegistered = async () => {
    if (!event) return
    setShowRegistrationForm(false)
    const res = await apiClient.getEvent(event.id)
    setEvent(res.data)
  }

  const handleUnregister = async () => {
    if (!event || registering) return
    setRegistering(true)
    try {
      await apiClient.unregisterFromEvent(event.id)
      toast.success('Unregistered.')
      const res = await apiClient.getEvent(event.id)
      setEvent(res.data)
    } catch (err: unknown) {
      const msg = err && typeof err === 'object' && 'message' in err ? (err as { message: string }).message : 'Failed to unregister'
      toast.error(msg)
    } finally {
      setRegistering(false)
    }
  }

  if (loading) {
    return (
      <div className="brand-theme mx-auto max-w-5xl px-4 py-8">
        <div className="animate-pulse space-y-4">
          <div className="h-4 w-28 rounded bg-[#E2E7EF]" />
          <div className="h-56 rounded-2xl bg-[#E2E7EF]" />
          <div className="h-6 w-2/3 rounded bg-[#E2E7EF]" />
        </div>
      </div>
    )
  }

  if (!event) {
    return (
      <div className="brand-theme container mx-auto px-4 py-16 text-center">
        <p className="mb-4 text-[#5B6475]">Event not found.</p>
        <Link to={eventsBasePath} className="font-medium text-primary hover:underline">
          Back to events
        </Link>
      </div>
    )
  }

  const when = formatWhen(event.event_at)
  const closes = formatWhen(event.registration_closes_at)
  const isOpen = event.status === 'open'
  const isClosed = event.status === 'closed'
  const registrationStillOpen = isOpen && new Date(event.registration_closes_at) > new Date()
  // After registration closes, a member still sees their status until the event, and their cards for good.
  const showMyStatus =
    event.my_registration !== undefined &&
    (event.my_registration.status === 'APPROVED' || new Date(event.event_at) > new Date())
  const formMode = isAuthenticated ? 'member' : 'guest'

  return (
    <div className={`brand-theme mx-auto max-w-5xl text-foreground ${dashboardContext ? '' : 'px-4 py-8'}`}>
      <Link
        to={eventsBasePath}
        search={{}}
        className="mb-5 inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to events
      </Link>

      <article className="overflow-hidden rounded-2xl border border-border bg-white shadow-sm">
        {event.cover_photo && (
          <button
            type="button"
            onClick={() => {
              setPhotoViewerSrc(event.cover_photo ?? null)
              setPhotoViewerAlt(event.title)
              setPhotoViewerOpen(true)
            }}
            className="block w-full text-left"
            aria-label="View full size photo"
          >
            <img src={event.cover_photo} alt={event.title} className="h-56 w-full cursor-zoom-in object-cover md:h-72" />
          </button>
        )}

        <div className="p-5 md:p-8">
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-accent px-2.5 py-0.5 text-xs font-semibold text-accent-foreground">{event.kind_label}</span>
            <span
              className={
                isOpen
                  ? 'rounded-full bg-[#DCFCE7] px-2.5 py-0.5 text-xs font-semibold text-[#166534]'
                  : 'rounded-full bg-muted px-2.5 py-0.5 text-xs font-semibold text-muted-foreground'
              }
            >
              {isOpen ? 'Registration open' : 'Closed'}
            </span>
          </div>
          <h1 className="text-2xl font-bold leading-tight md:text-3xl">{event.title}</h1>

          <dl className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
            <Fact icon={CalendarDays} label="Date">{when.date}</Fact>
            <Fact icon={Clock} label="Time">{when.time}</Fact>
            {event.location && <Fact icon={MapPin} label="Venue">{event.location}</Fact>}
            {event.registration_count !== undefined && (
              <Fact icon={Users} label="Registered">{event.registration_count}</Fact>
            )}
          </dl>

          {event.description && (
            <p className="mt-6 whitespace-pre-wrap text-[15px] leading-relaxed text-[#374151]">{event.description}</p>
          )}
        </div>
      </article>

      <PhotoViewer open={photoViewerOpen} onClose={() => setPhotoViewerOpen(false)} src={photoViewerSrc} alt={photoViewerAlt} />

      {(isOpen || showMyStatus) && (
        <section className="mt-6">
          {isAuthenticated && event.is_registered ? (
            <MyRegistration
              event={event}
              date={when.date}
              busy={registering}
              // A rejected member removes their registration only to send a new one, so only while that is possible.
              canChange={event.my_registration?.status === 'REJECTED' ? registrationStillOpen : isOpen}
              onUnregister={handleUnregister}
            />
          ) : showRegistrationForm ? (
            <div className="rounded-2xl border border-border bg-white shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-5 py-4 md:px-8">
                <h2 className="text-lg font-semibold">Register for this event</h2>
                {registrationStillOpen && (
                  <span className="text-sm text-muted-foreground">
                    Closes {closes.date}, {closes.time}
                  </span>
                )}
              </div>
              <div className="p-5 md:p-8">
                <EventRegistrationForm
                  event={event}
                  mode={formMode}
                  onRegistered={handleRegistered}
                  onCancel={() => setShowRegistrationForm(false)}
                />
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-4 rounded-2xl bg-[#021E40] p-5 text-white sm:flex-row sm:items-center md:p-6">
              <div className="flex-1">
                <p className="text-lg font-semibold">Join this event</p>
                <p className="text-sm text-[#C9D6EA]">
                  {registrationStillOpen ? `Registration closes ${closes.date}, ${closes.time}.` : 'Registration is open.'}
                </p>
              </div>
              <Button onClick={() => setShowRegistrationForm(true)} className="h-11 bg-white px-6 text-[#021E40] hover:bg-[#E8EEFB]">
                Register now
              </Button>
            </div>
          )}
        </section>
      )}

      {isClosed && event.photos && event.photos.length > 0 && (
        <section className="mt-8">
          <h2 className="mb-4 text-lg font-semibold">Event gallery</h2>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
            {event.photos.map((photo) => (
              <button
                key={photo.id}
                type="button"
                onClick={() => {
                  setPhotoViewerSrc(photo.url)
                  setPhotoViewerAlt('')
                  setPhotoViewerOpen(true)
                }}
                className="w-full overflow-hidden rounded-xl text-left"
              >
                <img src={photo.url} alt="" className="h-48 w-full cursor-zoom-in object-cover transition-transform hover:scale-[1.02]" />
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}

const REGISTRATION_LOOKS = {
  PENDING: { box: 'border-[#FDE68A] bg-[#FFFBEB]', text: 'text-[#78350F]', icon: Clock, title: 'Waiting for approval' },
  APPROVED: { box: 'border-[#BBF7D0] bg-[#F0FDF4]', text: 'text-[#14532D]', icon: CheckCircle2, title: "You're registered for this event" },
  REJECTED: { box: 'border-[#FECACA] bg-[#FEF2F2]', text: 'text-[#7F1D1D]', icon: XCircle, title: 'Registration not approved' },
}

/** The signed-in member's registration: its status and, once approved, their cards. */
function MyRegistration({
  event,
  date,
  busy,
  canChange,
  onUnregister,
}: {
  event: EventType
  date: string
  busy: boolean
  canChange: boolean
  onUnregister: () => void
}) {
  const status = event.my_registration?.status ?? 'PENDING'
  const token = event.my_registration?.card_token
  const look = REGISTRATION_LOOKS[status]
  const Icon = look.icon

  return (
    <div className={`flex flex-col gap-4 rounded-2xl border p-5 sm:flex-row sm:items-center md:p-6 ${look.box} ${look.text}`}>
      <Icon className="h-8 w-8 shrink-0" />
      <div className="min-w-0 flex-1">
        <p className="font-semibold">{look.title}</p>
        <p className="text-sm">
          {status === 'PENDING' && 'We have your registration. You will get a message when it is approved.'}
          {status === 'APPROVED' && `See you on ${date}.`}
          {status === 'REJECTED' &&
            (event.my_registration?.rejected_reason || 'Please contact JSSAA for details.')}
        </p>
      </div>
      <div className="flex flex-wrap gap-2">
        {token && (
          <Button asChild>
            <Link to="/e/$token" params={{ token }}>Event card</Link>
          </Button>
        )}
        {token && event.has_photo_card && (
          <Button asChild variant="outline">
            <Link to="/p/$token" params={{ token }}>Photo card</Link>
          </Button>
        )}
        {canChange && (
          <Button variant="outline" onClick={onUnregister} disabled={busy}>
            {busy ? 'Please wait...' : status === 'REJECTED' ? 'Remove and register again' : 'Unregister'}
          </Button>
        )}
      </div>
    </div>
  )
}

function Fact({ icon: Icon, label, children }: { icon: typeof CalendarDays; label: string; children: ReactNode }) {
  return (
    <div className="flex items-start gap-2.5 rounded-xl bg-muted px-3 py-3 sm:gap-3 sm:px-4">
      <Icon className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
      <div className="min-w-0">
        <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{label}</dt>
        <dd className="text-sm font-semibold">{children}</dd>
      </div>
    </div>
  )
}
