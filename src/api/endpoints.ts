// API Endpoint Constants

const API_BASE = '/api';

export const endpoints = {
  // Authentication
  login: `${API_BASE}/login`,
  forgotPassword: `${API_BASE}/forgot-password`,
  resetPassword: `${API_BASE}/reset-password`,
  changePassword: `${API_BASE}/user/password`,
  logout: `${API_BASE}/logout`,
  register: `${API_BASE}/register`,
  currentUser: `${API_BASE}/user`,
  currentUserProfile: `${API_BASE}/user/profile`,

  // Payments
  payments: `${API_BASE}/payments`,
  payment: (id: number) => `${API_BASE}/payments/${id}`,

  // Self Declarations
  selfDeclarations: `${API_BASE}/self-declarations`,
  mySelfDeclaration: `${API_BASE}/user/self-declaration`,
  mySelfDeclarationForm: (id: number) => `${API_BASE}/user/self-declarations/${id}/form`,
  myIdCard: `${API_BASE}/user/id-card`,
  memberCheck: (token: string) => `${API_BASE}/member-cards/${encodeURIComponent(token)}`,
  certificateSignatories: `${API_BASE}/user/certificate-signatories`,
  myRegistrationForm: `${API_BASE}/user/registration-form`,
  selfDeclaration: (id: number) => `${API_BASE}/self-declarations/${id}`,
  selfDeclarationApprove: (id: number) => `${API_BASE}/self-declarations/${id}/approve`,
  selfDeclarationReject: (id: number) => `${API_BASE}/self-declarations/${id}/reject`,

  // Member Types
  memberTypes: `${API_BASE}/member-types`,

  // About Us (public)
  members: `${API_BASE}/about/members`,
  memberBatchYears: `${API_BASE}/about/members/batch-years`,
  conveningCommittee: `${API_BASE}/about/convening-committee`,
  advisoryBody: `${API_BASE}/about/advisory-body`,
  subCommittees: `${API_BASE}/sub-committees`,
  teachers: `${API_BASE}/about/teachers`,
  executiveCommittee: `${API_BASE}/about/executive-committee`,
  committeeTerms: `${API_BASE}/committee-terms`,
  honorBoard: `${API_BASE}/about/honor-board`,
  batchRepresentatives: `${API_BASE}/about/batch-representatives`,

  // Downloads (public)
  downloads: `${API_BASE}/downloads`,

  // Events (public)
  events: `${API_BASE}/events`,
  event: (id: number) => `${API_BASE}/events/${id}`,
  eventRegister: (id: number) => `${API_BASE}/events/${id}/register`,
  eventUnregister: (id: number) => `${API_BASE}/events/${id}/register`,
  eventRegisterGuest: (id: number) => `${API_BASE}/events/${id}/register-guest`,

  // Scholarships (public)
  scholarships: `${API_BASE}/scholarships`,
  scholarshipHolders: `${API_BASE}/scholarship-holders`,
  scholarshipApplications: `${API_BASE}/scholarship-applications`,
  eventCard: (token: string) => `${API_BASE}/event-cards/${encodeURIComponent(token)}`,
  photoCardDesign: (token: string) => `${API_BASE}/event-cards/${encodeURIComponent(token)}/photo-card-design`,
  admitCard: (token: string) => `${API_BASE}/admit-cards/${encodeURIComponent(token)}`,

  // Homepage (public) – combined data for homepage
  homepage: `${API_BASE}/homepage`,

  // Site settings (public): leadership messages, ticker speed, payment details, footer and social links
  siteSettings: `${API_BASE}/site-settings`,
  constitutionPages: `${API_BASE}/constitution-pages`,
  stats: `${API_BASE}/stats`,
  galleryPhotos: `${API_BASE}/gallery-photos`,
  notices: `${API_BASE}/notices`,
  notice: (id: number) => `${API_BASE}/notices/${id}`,
  programs: `${API_BASE}/programs`,
  program: (id: number) => `${API_BASE}/programs/${id}`,
  news: `${API_BASE}/news`,
  newsBySlug: (slug: string) => `${API_BASE}/news/slug/${encodeURIComponent(slug)}`,
  jobs: `${API_BASE}/jobs`,
  job: (id: number) => `${API_BASE}/jobs/${id}`,
} as const;
