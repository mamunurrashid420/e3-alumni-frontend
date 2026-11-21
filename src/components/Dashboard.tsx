import { useEffect, useState } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { Award, ClipboardList, FileText, Receipt } from 'lucide-react'
import { toast } from 'sonner'
import { downloadMyMembershipForm } from '@/lib/membershipFormPdf'
import { WelcomeBanner } from './dashboard/WelcomeBanner'
import { InfoCard } from './dashboard/InfoCard'
import { NotificationsSection } from './dashboard/NotificationsSection'
import { ProfileCard } from './dashboard/ProfileCard'
import { EventsSection } from './dashboard/EventsSection'
import { useAuthStore } from '@/stores/authStore'

export function Dashboard() {
  const navigate = useNavigate()
  const { fetchUser, isAuthenticated, isLoading } = useAuthStore()
  const [downloadingForm, setDownloadingForm] = useState(false)

  const handleDownloadForm = async () => {
    setDownloadingForm(true)
    try {
      await downloadMyMembershipForm()
    } catch {
      toast.error('Could not prepare your membership form. Please try again.')
    } finally {
      setDownloadingForm(false)
    }
  }

  useEffect(() => {
    const loadUser = async () => {
      if (!isAuthenticated) {
        try {
          await fetchUser()
        } catch {
          navigate({ to: '/login' })
        }
      }
    }

    loadUser()
  }, [fetchUser, isAuthenticated, navigate])

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-[#3B60C9]"></div>
          <p className="mt-4 text-[#5B6475]">Loading dashboard...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-6 xl:flex-row">
      <div className="min-w-0 flex-1 space-y-6">
        <WelcomeBanner />

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <InfoCard
            icon={<Award className="h-6 w-6" />}
            iconClassName="bg-[#FEF3C7] text-[#B45309]"
            title="Membership certificate"
            description="View and download your official JSSAA membership certificate."
            actionIcon="arrow"
            onAction={() => navigate({ to: '/certificate' })}
          />
          <InfoCard
            icon={<Receipt className="h-6 w-6" />}
            iconClassName="bg-accent text-primary"
            title="Payment history"
            description="See your payments and their approval status, or make a new payment."
            actionIcon="arrow"
            onAction={() => navigate({ to: '/payment' })}
          />
          <InfoCard
            icon={<ClipboardList className="h-6 w-6" />}
            iconClassName="bg-[#D1FAE5] text-[#047857]"
            title="Membership form"
            description="Download your filled-in membership form as a PDF, with your photo and signature."
            actionIcon="download"
            onAction={handleDownloadForm}
            isLoading={downloadingForm}
          />
          <InfoCard
            icon={<FileText className="h-6 w-6" />}
            iconClassName="bg-[#EDE9FE] text-[#6D28D9]"
            title="Self declaration"
            description="Submit or review your self-declaration form."
            actionIcon="arrow"
            onAction={() => navigate({ to: '/self-declaration' })}
          />
        </div>

        <NotificationsSection />
      </div>

      <aside className="w-full space-y-6 xl:w-[380px] xl:shrink-0">
        <ProfileCard />
        <EventsSection />
      </aside>
    </div>
  )
}
