import { createRouter, createRoute, createRootRoute, Outlet, redirect } from '@tanstack/react-router'
import { Toaster } from 'sonner'
import { HomepageLayout } from '@/layouts/HomepageLayout'
import { UserSpaceLayout } from '@/layouts/UserSpaceLayout'
import { ProtectedRoute } from '@/components/ProtectedRoute'
import { setupScrollPosition } from '@/lib/scrollPosition'
import { Homepage } from '@/components/Homepage'
import { Registration } from '@/components/Registration'
import { Login } from '@/components/Login'
import { ForgotPassword } from '@/components/ForgotPassword'
import { About } from '@/components/About'
import { Scholarship } from '@/components/Scholarship'
import { PrivacyPolicy } from '@/components/PrivacyPolicy'
import { MessageFromPresident } from '@/components/MessageFromPresident'
import { History } from '@/components/History'
import { MissionAndVision } from '@/components/MissionAndVision'
import { NewsAndEvents } from '@/components/NewsAndEvents'
import { NewsDetail } from '@/components/NewsDetail'
import { NoticeDetail } from '@/components/NoticeDetail'
import { JobDetail } from '@/components/JobDetail'
import { JobsPage } from '@/components/jobs/JobsPage'
import { Contact } from '@/components/Contact'
import { Membership } from '@/components/Membership'
import { ExecutiveMembers } from '@/components/ExecutiveMembers'
import { Constitution } from '@/components/Constitution'
import { ConveningCommittee } from '@/components/ConveningCommittee'
import { AdvisoryBody } from '@/components/AdvisoryBody'
import { Teachers } from '@/components/Teachers'
import { SubCommittees } from '@/components/SubCommittees'
import { findSubCommittee } from '@/lib/subCommittees'
import { HonorBoard } from '@/components/HonorBoard'
import { BatchRepresentatives } from '@/components/BatchRepresentatives'
import { MembershipInstructions } from '@/components/MembershipInstructions'
import { Downloads } from '@/components/Downloads'
import { EventsList } from '@/components/EventsList'
import { EventDetail } from '@/components/EventDetail'
import { ProgramDetail } from '@/components/ProgramDetail'
import { AdmitCardDownload } from '@/components/AdmitCardDownload'
import { IdCardPage } from '@/components/idCard/IdCardPage'
import { MemberCheckPage } from '@/components/idCard/MemberCheckPage'
import { EventCardDownload } from '@/components/eventCard/EventCardDownload'
import { PhotoCardPage } from '@/components/photoCard/PhotoCardPage'

// Root route
const rootRoute = createRootRoute({
  component: () => (
    <>
      <Outlet />
      <Toaster position="top-right" richColors />
    </>
  ),
})

// Homepage route
const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  component: () => (
    <HomepageLayout>
      <Homepage />
    </HomepageLayout>
  ),
})

// About route
const aboutRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/about',
  component: () => (
    <HomepageLayout>
      <About />
    </HomepageLayout>
  ),
})

// Message from President route
const presidentMessageRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/about/president',
  component: () => (
    <HomepageLayout>
      <MessageFromPresident />
    </HomepageLayout>
  ),
})

// Old Secretary General link: both messages are now on one page
const secretaryMessageRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/about/secretary',
  component: () => (
    <HomepageLayout>
      <MessageFromPresident />
    </HomepageLayout>
  ),
})

// History route
const historyRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/about/history',
  component: () => (
    <HomepageLayout>
      <History />
    </HomepageLayout>
  ),
})

// Mission & Vision route
const missionVisionRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/about/mission-vision',
  component: () => (
    <HomepageLayout>
      <MissionAndVision />
    </HomepageLayout>
  ),
})

// Executive Members route
const executiveMembersRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/about/executive-members',
  validateSearch: (search: Record<string, unknown>) => ({
    term: search?.term ? Number(search.term) || undefined : undefined,
  }),
  component: function ExecutiveMembersPage() {
    const { term } = executiveMembersRoute.useSearch()
    return (
      <HomepageLayout>
        <ExecutiveMembers term={term} />
      </HomepageLayout>
    )
  },
})

// Convening Committee route
const conveningCommitteeRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/about/convening-committee',
  component: () => (
    <HomepageLayout>
      <ConveningCommittee />
    </HomepageLayout>
  ),
})

// Teachers & Staff route
const teachersRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/about/teachers',
  component: () => (
    <HomepageLayout>
      <Teachers />
    </HomepageLayout>
  ),
})

// Advisory Body route
const advisoryBodyRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/about/advisory-body',
  validateSearch: (search: Record<string, unknown>) => ({
    term: search?.term ? Number(search.term) || undefined : undefined,
  }),
  component: function AdvisoryBodyPage() {
    const { term } = advisoryBodyRoute.useSearch()
    return (
      <HomepageLayout>
        <AdvisoryBody term={term} />
      </HomepageLayout>
    )
  },
})

// Organising committee and sub-committees: one tab per committee
const subCommitteesIndexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/committees/sub-committees',
  beforeLoad: () => {
    throw redirect({ to: '/committees/sub-committees/$committee', params: { committee: 'organising' }, search: { term: undefined } })
  },
})

const subCommitteeRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/committees/sub-committees/$committee',
  validateSearch: (search: Record<string, unknown>) => ({
    term: search?.term ? Number(search.term) || undefined : undefined,
  }),
  beforeLoad: ({ params }) => {
    if (!findSubCommittee(params.committee)) {
      throw redirect({ to: '/committees/sub-committees/$committee', params: { committee: 'organising' }, search: { term: undefined } })
    }
  },
  component: function SubCommitteePage() {
    const { committee } = subCommitteeRoute.useParams()
    const { term } = subCommitteeRoute.useSearch()
    const info = findSubCommittee(committee)
    return (
      <HomepageLayout>
        {info && <SubCommittees committee={info.slug} term={term} />}
      </HomepageLayout>
    )
  },
})

// Honor Board route
const honorBoardRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/about/honor-board',
  component: () => (
    <HomepageLayout>
      <HonorBoard />
    </HomepageLayout>
  ),
})

// Batch Representatives route
const batchRepresentativesRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/about/batch-representatives',
  component: () => (
    <HomepageLayout>
      <BatchRepresentatives />
    </HomepageLayout>
  ),
})

// Membership Instructions route
const membershipInstructionsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/about/membership-instructions',
  component: () => (
    <HomepageLayout>
      <MembershipInstructions />
    </HomepageLayout>
  ),
})

// Constitution routes: the start page, a page and a subpage all render the same continuous document
const constitutionPage = () => (
  <HomepageLayout>
    <Constitution />
  </HomepageLayout>
)

const constitutionRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/constitution',
  component: constitutionPage,
})

const constitutionPageRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/constitution/$slug',
  component: constitutionPage,
})

const constitutionSubpageRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/constitution/$slug/$childSlug',
  component: constitutionPage,
})

// Login route (optional search: ?redirect=/path to go after login)
const loginRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/login',
  validateSearch: (search: Record<string, unknown>) => ({
    redirect: typeof search?.redirect === 'string' ? search.redirect : undefined,
  }),
  component: () => <Login />,
})

// Forgot password route (SMS code, then new password)
const forgotPasswordRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/forgot-password',
  component: () => <ForgotPassword />,
})

// Register route
const registerRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/register',
  component: () => <Registration />,
})

import { Dashboard } from '@/components/Dashboard'
import { Profile } from '@/components/Profile'
import { Payment } from '@/components/Payment'
import { MakePayment } from '@/components/MakePayment'
import { SelfDeclaration } from '@/components/SelfDeclaration'
import { Certificate } from '@/components/Certificate'
import { ScholarshipApplicationFormPage } from '@/components/ScholarshipApplicationFormPage'

// Dashboard route
const dashboardRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/dashboard',
  component: () => (
    <ProtectedRoute>
      <UserSpaceLayout title="Dashboard" subtitle="User Information And Details">
        <Dashboard />
      </UserSpaceLayout>
    </ProtectedRoute>
  ),
})

// Profile route
const profileRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/profile',
  component: () => (
    <ProtectedRoute>
      <UserSpaceLayout title="User Profile" subtitle="User Information And Details">
        <Profile />
      </UserSpaceLayout>
    </ProtectedRoute>
  ),
})

// Payment route
const paymentRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/payment',
  component: () => (
    <ProtectedRoute>
      <UserSpaceLayout title="Payment List" subtitle="Payment Information And Details">
        <Payment />
      </UserSpaceLayout>
    </ProtectedRoute>
  ),
})

// Make Payment route (Dashboard Layout - for logged-in users)
const makePaymentRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/make-payment',
  component: () => (
    <ProtectedRoute>
      <UserSpaceLayout title="Payment Page" subtitle="Select your purpose and make your payment">
        <MakePayment showMemberId={false} />
      </UserSpaceLayout>
    </ProtectedRoute>
  ),
})

// Make Payment route (Homepage Layout - for public users)
const makePaymentPublicRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/donate',
  component: () => (
    <HomepageLayout>
      <MakePayment showMemberId={true} />
    </HomepageLayout>
  ),
})

// Self Declaration route
const selfDeclarationRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/self-declaration',
  component: () => (
    <ProtectedRoute>
      <UserSpaceLayout title="Self Declaration" subtitle="Submit your self-declaration form">
        <SelfDeclaration />
      </UserSpaceLayout>
    </ProtectedRoute>
  ),
})

// Member ID card, and the public page its QR opens
const idCardRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/id-card',
  component: () => (
    <ProtectedRoute>
      <UserSpaceLayout title="ID Card" subtitle="View and download your member ID card">
        <IdCardPage />
      </UserSpaceLayout>
    </ProtectedRoute>
  ),
})

const memberCheckRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/m/$token',
  component: () => (
    <HomepageLayout>
      <MemberCheckPage />
    </HomepageLayout>
  ),
})

// Certificate route
const certificateRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/certificate',
  component: () => (
    <ProtectedRoute>
      <UserSpaceLayout title="Membership Certificate" subtitle="View and download your membership certificate">
        <Certificate />
      </UserSpaceLayout>
    </ProtectedRoute>
  ),
})

// Scholarship apply route (member dashboard)
const scholarshipApplyRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/scholarship-apply',
  component: () => (
    <ProtectedRoute>
      <UserSpaceLayout title="Apply for Scholarship &amp; Competition" subtitle="Submit your scholarship application">
        <ScholarshipApplicationFormPage />
      </UserSpaceLayout>
    </ProtectedRoute>
  ),
})

// Dashboard Events list route
const dashboardEventsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/dashboard/events',
  component: () => (
    <ProtectedRoute>
      <UserSpaceLayout title="Events" subtitle="View and register for events">
        <EventsList dashboardContext />
      </UserSpaceLayout>
    </ProtectedRoute>
  ),
})

// Dashboard Event detail route (optional search: ?register=1 to open registration form)
const dashboardEventDetailRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/dashboard/events/$id',
  validateSearch: (search: Record<string, unknown>) => ({
    // '?register=1' parses as the number 1, so keep numbers too.
    register: typeof search?.register === 'string' || typeof search?.register === 'number' ? String(search.register) : undefined,
  }),
  component: () => (
    <ProtectedRoute>
      <UserSpaceLayout title="Event" subtitle="Event details and registration">
        <EventDetail dashboardContext />
      </UserSpaceLayout>
    </ProtectedRoute>
  ),
})

// Scholarship route
const scholarshipRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/scholarship',
  component: () => (
    <HomepageLayout>
      <Scholarship />
    </HomepageLayout>
  ),
})

// News & Events route
const newsEventsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/news-events',
  component: () => (
    <HomepageLayout>
      <NewsAndEvents />
    </HomepageLayout>
  ),
})

// News detail by slug
const newsDetailRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/news-events/$slug',
  component: () => (
    <HomepageLayout>
      <NewsDetail />
    </HomepageLayout>
  ),
})

// Notice detail by id
const noticeDetailRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/notice/$id',
  component: () => (
    <HomepageLayout>
      <NoticeDetail />
    </HomepageLayout>
  ),
})

// All jobs
const jobsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/jobs',
  component: () => (
    <HomepageLayout>
      <JobsPage />
    </HomepageLayout>
  ),
})

// Job detail by id
const jobDetailRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/jobs/$id',
  component: () => (
    <HomepageLayout>
      <JobDetail />
    </HomepageLayout>
  ),
})

// Events list route
const eventsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/events',
  component: () => (
    <HomepageLayout>
      <EventsList />
    </HomepageLayout>
  ),
})

// Event detail route (optional search: ?register=1 to open registration form)
const eventDetailRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/events/$id',
  validateSearch: (search: Record<string, unknown>) => ({
    // '?register=1' parses as the number 1, so keep numbers too.
    register: typeof search?.register === 'string' || typeof search?.register === 'number' ? String(search.register) : undefined,
  }),
  component: () => (
    <HomepageLayout>
      <EventDetail />
    </HomepageLayout>
  ),
})

// Program detail by id (the "Read more" link on a homepage program card)
const programDetailRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/programs/$id',
  component: () => (
    <HomepageLayout>
      <ProgramDetail />
    </HomepageLayout>
  ),
})

// Membership route
const membershipRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/membership',
  component: () => (
    <HomepageLayout>
      <Membership />
    </HomepageLayout>
  ),
})

// Downloads route
const downloadsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/downloads',
  component: () => (
    <HomepageLayout>
      <Downloads />
    </HomepageLayout>
  ),
})

// Contact route
const contactRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/contact',
  component: () => (
    <HomepageLayout>
      <Contact />
    </HomepageLayout>
  ),
})

// Privacy Policy route
const privacyPolicyRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/privacy-policy',
  component: () => (
    <HomepageLayout>
      <PrivacyPolicy />
    </HomepageLayout>
  ),
})

// Admit card route (private link sent by SMS, no login)
const admitCardRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/admit-card/$token',
  component: () => (
    <HomepageLayout>
      <AdmitCardDownload />
    </HomepageLayout>
  ),
})

// Event card and photo card routes (private links sent on approval, no login). Short, to fit in one SMS.
const eventCardRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/e/$token',
  component: () => (
    <HomepageLayout>
      <EventCardDownload />
    </HomepageLayout>
  ),
})

const photoCardRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/p/$token',
  component: () => (
    <HomepageLayout>
      <PhotoCardPage />
    </HomepageLayout>
  ),
})

// Create route tree
const routeTree = rootRoute.addChildren([
  indexRoute,
  aboutRoute,
  presidentMessageRoute,
  secretaryMessageRoute,
  historyRoute,
  missionVisionRoute,
  executiveMembersRoute,
  conveningCommitteeRoute,
  advisoryBodyRoute,
  teachersRoute,
  subCommitteesIndexRoute,
  subCommitteeRoute,
  honorBoardRoute,
  batchRepresentativesRoute,
  membershipInstructionsRoute,
  constitutionRoute,
  constitutionPageRoute,
  constitutionSubpageRoute,
  scholarshipRoute,
  admitCardRoute,
  eventCardRoute,
  photoCardRoute,
  newsEventsRoute,
  newsDetailRoute,
  noticeDetailRoute,
  jobsRoute,
  jobDetailRoute,
  eventsRoute,
  eventDetailRoute,
  programDetailRoute,
  membershipRoute,
  downloadsRoute,
  contactRoute,
  privacyPolicyRoute,
  loginRoute,
  forgotPasswordRoute,
  registerRoute,
  dashboardRoute,
  dashboardEventsRoute,
  dashboardEventDetailRoute,
  profileRoute,
  paymentRoute,
  makePaymentRoute,
  makePaymentPublicRoute,
  selfDeclarationRoute,
  certificateRoute,
  idCardRoute,
  memberCheckRoute,
  scholarshipApplyRoute,
])

// Create router
export const router = createRouter({ routeTree })

setupScrollPosition(router)

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}
