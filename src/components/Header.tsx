import { useId, useState } from 'react'
import { Menu, X, ChevronDown } from 'lucide-react'
import { Link, useNavigate } from '@tanstack/react-router'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { SUB_COMMITTEES } from '@/lib/subCommittees'
import { useAuthStore } from '@/stores/authStore'
import logoImage from '@/assets/alumni/logo.jpg'

/** A dropdown entry: a link, or a submenu of further entries. */
type MenuEntry = { label: string; href: string } | { label: string; children: MenuEntry[] }

interface NavItem {
  label: string
  href: string
  /** Shown as a dropdown instead of a link. */
  menu?: MenuEntry[]
}

const subCommitteesMenu: MenuEntry[] = SUB_COMMITTEES.map((committee) => ({
  label: committee.shortLabel,
  href: `/committees/sub-committees/${committee.slug}`,
}))

const aboutMenu: MenuEntry[] = [
  { label: 'About Us', href: '/about' },
  { label: 'Our History', href: '/about/history' },
  { label: 'Mission & Vision', href: '/about/mission-vision' },
  { label: 'Messages from the President & Secretary General', href: '/about/president' },
  { label: 'Executive Members', href: '/about/executive-members' },
  { label: 'Advisory Body', href: '/about/advisory-body' },
  { label: 'Founding Convening Committee', href: '/about/convening-committee' },
  { label: 'Sub-Committees', children: subCommitteesMenu },
  { label: 'Teachers & Staff', href: '/about/teachers' },
  { label: 'Honor Board', href: '/about/honor-board' },
  { label: 'Batch Representatives', href: '/about/batch-representatives' },
]

const membershipMenu: MenuEntry[] = [
  { label: 'Our Members', href: '/membership' },
  { label: 'Instructions to apply for membership', href: '/about/membership-instructions' },
  { label: 'Apply for Membership', href: '/register' },
]

const navItems: NavItem[] = [
  { label: 'Home', href: '/' },
  { label: 'About', href: '/about', menu: aboutMenu },
  { label: 'Constitution', href: '/constitution' },
  { label: 'Scholarship & Competition', href: '/scholarship' },
  { label: 'News & Events', href: '/news-events' },
  { label: 'Membership', href: '/membership', menu: membershipMenu },
  { label: 'Notification', href: '/downloads' },
  { label: 'Contact Us', href: '/contact' },
]

/** Dropdown entries, with nested submenus for entries that have children. */
function MenuEntries({ entries, onSelect }: { entries: MenuEntry[]; onSelect: (href: string) => void }) {
  return (
    <>
      {entries.map((entry) =>
        'children' in entry ? (
          <DropdownMenuSub key={entry.label}>
            <DropdownMenuSubTrigger className="cursor-pointer text-[#3B60C9]">{entry.label}</DropdownMenuSubTrigger>
            <DropdownMenuSubContent className="min-w-[200px] max-w-[calc(100vw-2rem)]">
              <MenuEntries entries={entry.children} onSelect={onSelect} />
            </DropdownMenuSubContent>
          </DropdownMenuSub>
        ) : (
          <DropdownMenuItem
            key={entry.href}
            onClick={() => onSelect(entry.href)}
            className="cursor-pointer text-[#3B60C9]"
          >
            {entry.label}
          </DropdownMenuItem>
        )
      )}
    </>
  )
}

/**
 * A menu group in the phone menu: tapping it expands its entries below, indented, and nested groups expand the same
 * way. Side flyouts do not fit on a phone screen.
 */
function MobileMenuGroup({
  label,
  entries,
  onSelect,
  depth = 0,
}: {
  label: string
  entries: MenuEntry[]
  onSelect: (href: string) => void
  depth?: number
}) {
  const [open, setOpen] = useState(false)
  const id = useId()

  return (
    <div className="flex flex-col">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-controls={id}
        className="text-[#3B60C9] font-medium hover:bg-gray-50 flex items-center justify-between py-2 sm:py-2.5 px-2 rounded transition-colors w-full text-left"
      >
        <span className={depth === 0 ? 'text-sm sm:text-base' : 'text-sm'}>{label}</span>
        <ChevronDown className={`w-4 h-4 shrink-0 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div id={id} className="ml-3 pl-2 border-l border-[#3B60C9]/20 flex flex-col">
          {entries.map((entry) =>
            'children' in entry ? (
              <MobileMenuGroup
                key={entry.label}
                label={entry.label}
                entries={entry.children}
                onSelect={onSelect}
                depth={depth + 1}
              />
            ) : (
              <button
                key={entry.href}
                type="button"
                onClick={() => onSelect(entry.href)}
                className="text-[#3B60C9] text-sm hover:bg-gray-50 py-2 px-2 rounded transition-colors w-full text-left"
              >
                {entry.label}
              </button>
            )
          )}
        </div>
      )}
    </div>
  )
}

export function Header() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const navigate = useNavigate()
  const { user, isAuthenticated, logout } = useAuthStore()

  return (
    <header className="sticky top-0 z-50 w-full bg-white">
      {/* Top Blue Bar */}
      <div className="h-7 sm:h-8 bg-[#3B60C9] w-full flex items-center justify-end gap-2 px-3 sm:px-4 md:px-8 lg:px-12 2xl:px-20 min-[120rem]:px-80">
        {!isAuthenticated && (
          <Link to="/register">
            <Button
              variant="outline"
              size="sm"
              className="bg-white text-[#3B60C9] hover:bg-gray-100 border-0 h-5 sm:h-6 text-[10px] sm:text-xs px-2 sm:px-3"
            >
              <span className="hidden sm:inline">Apply for Membership</span>
              <span className="sm:hidden">Apply</span>
            </Button>
          </Link>
        )}
        <Link to="/donate">
          <Button
            variant="outline"
            size="sm"
            className="bg-white text-[#3B60C9] hover:bg-gray-100 border-0 h-5 sm:h-6 text-[10px] sm:text-xs px-2 sm:px-3"
          >
            <span className="hidden sm:inline">Make Payment/Donate</span>
            <span className="sm:hidden">Payment</span>
          </Button>
        </Link>
        {isAuthenticated && user ? (
          <>
            <Link to="/dashboard">
              <span className="text-white text-[10px] sm:text-xs font-medium hover:underline">
                Welcome, {user.name}
              </span>
            </Link>
            <Button
              variant="outline"
              size="sm"
              className="bg-white text-[#3B60C9] hover:bg-gray-100 border-0 h-5 sm:h-6 text-[10px] sm:text-xs px-2 sm:px-3"
              onClick={() => logout()}
            >
              <span className="hidden sm:inline">Log Out</span>
              <span className="sm:hidden">Logout</span>
            </Button>
          </>
        ) : (
          <Link to="/login" search={{ redirect: undefined }}>
            <Button
              variant="outline"
              size="sm"
              className="bg-white text-[#3B60C9] hover:bg-gray-100 border-0 h-5 sm:h-6 text-[10px] sm:text-xs px-2 sm:px-3"
            >
              <span className="hidden sm:inline">Log In</span>
              <span className="sm:hidden">Login</span>
            </Button>
          </Link>
        )}
      </div>

      {/* Main Navigation Bar */}
      <div className="min-h-[70px] sm:h-[90px] lg:h-[100px] bg-white shadow-lg w-full flex items-center justify-between px-3 sm:px-4 md:px-8 lg:px-12 2xl:px-20 min-[120rem]:px-80 gap-4 sm:gap-6">
        {/* Logo and School Name */}
        <Link to="/" className="flex items-center gap-2 sm:gap-3 md:gap-4 shrink-0 no-underline">
          <div className="w-12 h-12 sm:w-14 sm:h-14 md:w-16 md:h-16 rounded-full border-2 sm:border-3 md:border-4 border-[#3B60C9] bg-white flex items-center justify-center shrink-0 overflow-hidden">
            <img 
              src={logoImage} 
              alt="JSSAA Logo" 
              className="w-full h-full object-cover"
            />
          </div>
          <div className="block">
            <h1 className="text-[#3B60C9] font-bold text-xs sm:text-sm md:text-base lg:text-lg leading-tight">
              JAHAPUR SECONDARY SCHOOL
            </h1>
            <p className="text-[#3B60C9] text-[10px] sm:text-xs md:text-sm">ALUMNI ASSOCIATION</p>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden xl:flex items-center gap-4 2xl:gap-5">
          {navItems.map((item) => {
            if (item.menu) {
              return (
                <DropdownMenu key={item.href}>
                  <DropdownMenuTrigger asChild>
                    <button className="text-[#3B60C9] font-medium hover:underline flex items-center gap-1 text-sm 2xl:text-base whitespace-nowrap cursor-pointer">
                      {item.label}
                      <ChevronDown className="w-3 h-3 2xl:w-4 2xl:h-4" />
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="start" className="min-w-[200px] max-w-[250px]">
                    <MenuEntries entries={item.menu} onSelect={(href) => navigate({ to: href })} />
                  </DropdownMenuContent>
                </DropdownMenu>
              )
            }
            return (
              <Link
                key={item.href}
                to={item.href}
                className="text-[#3B60C9] font-medium hover:underline flex items-center gap-1 text-sm 2xl:text-base whitespace-nowrap"
              >
                {item.label}
              </Link>
            )
          })}
        </nav>

        {/* Mobile Menu Button */}
        <button
          className="xl:hidden text-[#3B60C9] p-2 hover:bg-gray-100 rounded transition-colors"
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          aria-label="Toggle menu"
        >
          {isMobileMenuOpen ? (
            <X className="w-5 h-5 sm:w-6 sm:h-6" />
          ) : (
            <Menu className="w-5 h-5 sm:w-6 sm:h-6" />
          )}
        </button>
      </div>

      {/* Mobile Navigation Menu */}
      {isMobileMenuOpen && (
        <div className="xl:hidden absolute top-full left-0 right-0 bg-white shadow-lg z-50 px-3 sm:px-4 py-3 sm:py-4 border-t border-gray-200 max-h-[calc(100vh-7rem)] overflow-y-auto">
          <nav className="flex flex-col gap-2 sm:gap-3">
            {navItems.map((item) => {
              if (item.menu) {
                return (
                  <MobileMenuGroup
                    key={item.href}
                    label={item.label}
                    entries={item.menu}
                    onSelect={(href) => {
                      navigate({ to: href })
                      setIsMobileMenuOpen(false)
                    }}
                  />
                )
              }
              return (
                <Link
                  key={item.href}
                  to={item.href}
                  className="text-[#3B60C9] font-medium hover:bg-gray-50 flex items-center justify-between py-2 sm:py-2.5 px-2 rounded transition-colors"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  <span className="text-sm sm:text-base">{item.label}</span>
                </Link>
              )
            })}
          </nav>
        </div>
      )}
    </header>
  )
}
