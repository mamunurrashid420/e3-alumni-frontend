import { CalendarDays, Menu } from 'lucide-react'
import { Link } from '@tanstack/react-router'
import { useAuthStore } from '@/stores/authStore'
import { AuthenticatedImage } from '@/components/AuthenticatedImage'

interface DashboardHeaderProps {
  title: string
  subtitle?: string
  /** Opens the sidebar drawer on small screens. */
  onMenuClick: () => void
}

/** "21st November, 2026" */
function formatToday(date: Date): string {
  const day = date.getDate()
  const suffix =
    day === 1 || day === 21 || day === 31
      ? 'st'
      : day === 2 || day === 22
        ? 'nd'
        : day === 3 || day === 23
          ? 'rd'
          : 'th'
  const month = date.toLocaleDateString('en-GB', { month: 'long' })
  return `${day}${suffix} ${month}, ${date.getFullYear()}`
}

function initialsOf(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0])
    .join('')
    .toUpperCase()
}

export function DashboardHeader({ title, subtitle, onMenuClick }: DashboardHeaderProps) {
  const user = useAuthStore((s) => s.user)
  const name = user?.name || 'Member'
  const photoUrl = user?.profile?.photo ?? null

  return (
    <header className="sticky top-0 z-30 border-b border-border bg-white/90 backdrop-blur supports-[backdrop-filter]:bg-white/75">
      <div className="flex h-[72px] items-center gap-3 px-4 md:px-6 lg:px-8">
        <button
          type="button"
          onClick={onMenuClick}
          className="lg:hidden -ml-1 rounded-md p-2 text-foreground hover:bg-muted"
        >
          <Menu className="h-5 w-5" />
          <span className="sr-only">Open menu</span>
        </button>

        <div className="min-w-0 flex-1">
          <h1 className="truncate text-lg font-bold text-foreground md:text-xl">{title}</h1>
          {subtitle && <p className="hidden truncate text-sm text-muted-foreground sm:block">{subtitle}</p>}
        </div>

        <div className="hidden items-center gap-2 rounded-full bg-muted px-3 py-1.5 text-sm text-muted-foreground md:flex">
          <CalendarDays className="h-4 w-4" />
          <span>{formatToday(new Date())}</span>
        </div>

        <Link
          to="/profile"
          className="flex shrink-0 items-center gap-2.5 rounded-full py-1 pl-1 pr-1 transition-colors hover:bg-muted sm:pr-3"
          title="Your profile"
        >
          <span className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-full bg-accent text-sm font-semibold text-accent-foreground ring-2 ring-white">
            {photoUrl ? (
              <AuthenticatedImage src={photoUrl} alt="" className="h-full w-full object-cover" />
            ) : (
              initialsOf(name)
            )}
          </span>
          <span className="hidden max-w-[160px] truncate text-sm font-medium text-foreground sm:block">{name}</span>
        </Link>
      </div>
    </header>
  )
}
