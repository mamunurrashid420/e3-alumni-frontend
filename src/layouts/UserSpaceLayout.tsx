import { useState, type ReactNode } from 'react'
import { Navigation } from '@/components/Navigation'
import { DashboardHeader } from '@/components/DashboardHeader'

interface UserSpaceLayoutProps {
  children: ReactNode
  title?: string
  subtitle?: string
}

export function UserSpaceLayout({
  children,
  title = 'Dashboard',
  subtitle = 'User Information And Details',
}: UserSpaceLayoutProps) {
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <div className="brand-theme min-h-screen bg-background text-foreground">
      <Navigation open={menuOpen} onOpenChange={setMenuOpen} />
      <div className="lg:pl-64 flex min-h-screen flex-col min-w-0">
        <DashboardHeader title={title} subtitle={subtitle} onMenuClick={() => setMenuOpen(true)} />
        <main className="flex-1 w-full max-w-[1500px] mx-auto p-4 md:p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  )
}
