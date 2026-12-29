import { Link } from '@tanstack/react-router'
import { CalendarDays, CreditCard } from 'lucide-react'
import { useAuthStore } from '@/stores/authStore'

export function WelcomeBanner() {
  const { user } = useAuthStore()
  const userName = user?.name || 'Member'

  return (
    <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#021E40] via-[#103499] to-[#3B60C9] p-6 text-white shadow-sm md:p-8">
      <div className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-white/10" />
      <div className="pointer-events-none absolute -bottom-24 right-24 h-48 w-48 rounded-full bg-white/5" />

      <div className="relative">
        <p className="text-sm font-medium text-[#C9D6EA]">Welcome back</p>
        <h2 className="mt-1 text-2xl font-bold md:text-3xl">Hello, {userName}!</h2>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-white/85 md:text-base">
          Keep your information up to date, register for upcoming events and download your{' '}
          <Link to="/certificate" className="font-semibold text-white underline underline-offset-2 hover:text-white/80">
            membership certificate
          </Link>{' '}
          from here.
        </p>
        <div className="mt-5 flex flex-wrap gap-2">
          <Link
            to="/dashboard/events"
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-white px-4 text-sm font-semibold text-[#021E40] transition-colors hover:bg-[#E8EEFB]"
          >
            <CalendarDays className="h-4 w-4" />
            Upcoming events
          </Link>
          <Link
            to="/make-payment"
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-white/10 px-4 text-sm font-semibold text-white ring-1 ring-white/25 transition-colors hover:bg-white/20"
          >
            <CreditCard className="h-4 w-4" />
            Make Payment / Donate / Sponsor
          </Link>
        </div>
      </div>
    </div>
  )
}
