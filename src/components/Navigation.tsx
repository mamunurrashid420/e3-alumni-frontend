import { useEffect } from 'react'
import { Link, useLocation, useNavigate } from '@tanstack/react-router'
import { Award, CalendarDays, CreditCard, FileText, IdCard, LayoutDashboard, LogOut, User, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useAuthStore } from '@/stores/authStore'
import { toast } from 'sonner'
import logoImage from '@/assets/alumni/logo.jpg'

interface NavigationItem {
  icon: React.ComponentType<{ className?: string }>
  label: string
  href: string
  /** Other paths that belong to this item (it shows as current on them too). */
  matches?: (pathname: string) => boolean
}

const navigationItems: NavigationItem[] = [
  { icon: LayoutDashboard, label: 'Dashboard', href: '/dashboard' },
  {
    icon: CalendarDays,
    label: 'Events',
    href: '/dashboard/events',
    matches: (pathname) => pathname.startsWith('/dashboard/events'),
  },
  { icon: User, label: 'Profile', href: '/profile' },
  {
    icon: CreditCard,
    label: 'Payments',
    href: '/payment',
    matches: (pathname) => pathname === '/payment' || pathname === '/make-payment',
  },
  { icon: IdCard, label: 'ID Card', href: '/id-card' },
  { icon: Award, label: 'Certificate', href: '/certificate' },
  { icon: FileText, label: 'Self Declaration', href: '/self-declaration' },
]

interface NavigationProps {
  /** Mobile drawer state (the sidebar is always shown from `lg` up). */
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function Navigation({ open, onOpenChange }: NavigationProps) {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const { logout } = useAuthStore()

  // Close the mobile drawer whenever the page changes.
  useEffect(() => {
    onOpenChange(false)
  }, [pathname, onOpenChange])

  const handleLogout = async () => {
    try {
      await logout()
      toast.success('Logged out successfully')
      navigate({ to: '/login' })
    } catch {
      toast.error('Failed to logout')
    }
  }

  return (
    <>
      {open && (
        <div
          className="lg:hidden fixed inset-0 bg-black/50 z-40"
          onClick={() => onOpenChange(false)}
          aria-hidden="true"
        />
      )}

      <aside
        className={cn(
          'fixed left-0 top-0 z-50 flex h-screen w-64 flex-col bg-[#021E40] text-[#C9D6EA] transition-transform duration-300',
          open ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        )}
      >
        <div className="flex h-[72px] shrink-0 items-center gap-3 border-b border-white/10 px-5">
          <Link to="/" className="flex min-w-0 flex-1 items-center gap-3 transition-opacity hover:opacity-90">
            <span className="h-10 w-10 shrink-0 overflow-hidden rounded-full bg-white p-0.5">
              <img src={logoImage} alt="JSSAA logo" className="h-full w-full rounded-full object-cover" />
            </span>
            <span className="min-w-0 text-[11px] font-semibold uppercase leading-tight tracking-wide text-white">
              Jahapur Secondary School
              <br />
              <span className="text-[#93A9CF]">Alumni Association</span>
            </span>
          </Link>
          <button
            type="button"
            onClick={() => onOpenChange(false)}
            className="lg:hidden rounded-md p-1.5 text-[#C9D6EA] hover:bg-white/10 hover:text-white"
          >
            <X className="h-5 w-5" />
            <span className="sr-only">Close menu</span>
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-5">
          <p className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-wider text-[#7F93B5]">Member area</p>
          <ul className="space-y-1">
            {navigationItems.map((item) => {
              const Icon = item.icon
              const isActive = item.matches ? item.matches(pathname) : pathname === item.href

              return (
                <li key={item.href}>
                  <Link
                    to={item.href}
                    className={cn(
                      'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors',
                      isActive
                        ? 'bg-[#3B60C9] font-medium text-white shadow-sm shadow-black/20'
                        : 'hover:bg-white/[0.07] hover:text-white'
                    )}
                  >
                    <Icon className="h-[18px] w-[18px] shrink-0" />
                    <span>{item.label}</span>
                  </Link>
                </li>
              )
            })}
          </ul>
        </nav>

        <div className="border-t border-white/10 p-3">
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-[#FCA5A5] transition-colors hover:bg-red-500/10 hover:text-[#FECACA]"
          >
            <LogOut className="h-[18px] w-[18px]" />
            <span>Logout</span>
          </button>
        </div>
      </aside>
    </>
  )
}
