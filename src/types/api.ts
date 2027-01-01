// API Response Types

export type PaymentStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export type SelfDeclarationStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export type PaymentPurpose =
  | 'ASSOCIATE_MEMBERSHIP_FEES'
  | 'GENERAL_MEMBERSHIP_FEES'
  | 'LIFETIME_MEMBERSHIP_FEES'
  | 'YEARLY_SUBSCRIPTION_ASSOCIATE_MEMBER'
  | 'YEARLY_SUBSCRIPTION_GENERAL_MEMBER'
  | 'YEARLY_SUBSCRIPTION_LIFETIME_MEMBER'
  | 'SPECIAL_YEARLY_CONTRIBUTION_EXECUTIVE'
  | 'REUNION_REGISTRATION_FEE'
  | 'PICNIC_REGISTRATION_FEE'
  | 'GET_TOGETHER_REGISTRATION_FEE'
  | 'OTHER_EVENT_FEE'
  | 'DEBATE_COMPETITION_FEE'
  | 'SPORTS_COMPETITION_FEE'
  | 'FAIR_COMPETITION_FEE'
  | 'APPLICATION_PROCESSING_FEE'
  | 'DONATIONS'
  | 'PATRON'
  | 'OTHERS';

export type MembershipType = 'GENERAL' | 'LIFETIME' | 'ASSOCIATE';

export interface MemberType {
  id: number;
  name: string;
  description: string | null;
}

export interface SelfDeclaration {
  id: number;
  user?: {
    id: number;
    name: string;
    email: string | null;
    phone: string | null;
    member_id: string | null;
  };
  name: string;
  signature_file: string | null;
  secondary_member_type?: MemberType;
  date: string;
  status: SelfDeclarationStatus;
  approved_by?: {
    id: number;
    name: string;
  };
  approved_at: string | null;
  rejected_reason: string | null;
  created_at: string;
  updated_at: string;
}

export interface MembershipApplication {
  id: number;
  membership_type: MembershipType | null;
  full_name: string;
  name_bangla: string | null;
  father_name: string | null;
  mother_name: string | null;
  gender: 'MALE' | 'FEMALE' | 'OTHER' | null;
  jsc_year: number | null;
  ssc_year: number | null;
  studentship_proof_type: string | null;
  studentship_proof_file: string | null;
  highest_educational_degree: string | null;
  present_address: string | null;
  permanent_address: string | null;
  email: string;
  mobile_number: string | null;
  lives_abroad?: boolean;
  foreign_phone?: string | null;
  profession: string | null;
  designation: string | null;
  institute_name: string | null;
  t_shirt_size: string | null;
  blood_group: string | null;
  comments: string | null;
  entry_fee: number | null;
  yearly_fee: number | null;
  payment_years: number | string | null;
  total_paid_amount: number | null;
  receipt_file: string | null;
  status: 'PENDING' | 'APPROVED' | 'REJECTED' | null;
  approved_by: number | null;
  approved_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface MemberProfile {
  id: number;
  name_bangla: string | null;
  father_name: string | null;
  mother_name: string | null;
  gender: string | null;
  jsc_year: number | null;
  ssc_year: number | null;
  highest_educational_degree: string | null;
  present_address: string | null;
  permanent_address: string | null;
  profession: string | null;
  designation: string | null;
  institute_name: string | null;
  t_shirt_size: string | null;
  blood_group: string | null;
  comments: string | null;
  photo: string | null;
  signature: string | null;
  created_at: string;
  updated_at: string;
}

export interface User {
  id: number;
  name: string;
  email: string | null;
  phone: string | null;
  /** Lives abroad: contacted by email only, never by SMS. */
  lives_abroad?: boolean;
  foreign_phone?: string | null;
  role: 'super_admin' | 'member';
  primary_member_type: MembershipType | null;
  secondary_member_type_id: number | null;
  secondary_member_type?: MemberType | null;
  latest_self_declaration?: SelfDeclaration | null;
  /** Post(s) held in the current committee term, serving today. */
  current_posts?: string[];
  member_id: string | null;
  membership_expires_at: string | null;
  email_verified_at: string | null;
  created_at: string;
  updated_at: string;
  profile: MemberProfile | null;
}

/** What scanning a member's ID card shows. */
export interface MemberCheck {
  status: 'VALID' | 'EXPIRED' | 'DISABLED';
  name: string;
  member_id: string;
  membership_type: MembershipType | null;
  batch_year: number | null;
  /** Data URL. */
  photo: string | null;
  /** Null for lifetime members. */
  valid_until: string | null;
}

/** Everything printed on a member's ID card, with the member's current status. */
export interface MemberIdCardData extends MemberCheck {
  blood_group: string | null;
  /** The link in the QR. */
  verify_url: string;
  president: { name: string | null; signature: string | null };
}

export interface LoginResponse {
  user: User;
  token: string;
}

export interface RegisterResponse {
  user: User;
  token: string;
}

export interface LogoutResponse {
  message: string;
}

export interface MessageResponse {
  message: string;
}

export interface Payment {
  id: number;
  member_id: string | null;
  name: string;
  address: string;
  mobile_number: string;
  payment_purpose: PaymentPurpose;
  payment_purpose_details: string | null;
  payment_amount: number;
  remarks: string | null;
  payment_proof_file: string | null;
  status: PaymentStatus;
  approved_by: number | null;
  approved_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface PaginationLinks {
  first: string | null;
  last: string | null;
  prev: string | null;
  next: string | null;
}

export interface PaginationMeta {
  current_page: number;
  from: number;
  last_page: number;
  path: string;
  per_page: number;
  to: number;
  total: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  links: PaginationLinks;
  meta: PaginationMeta;
}

export interface ApiError {
  message: string;
  errors?: Record<string, string[]>;
  status?: number;
}

// Scholarships (public)
export interface Scholarship {
  id: number;
  title: string;
  description: string | null;
  category: string | null;
  is_active: boolean;
  sort_order: number;
  has_admit_card: boolean;
  exam_title: string | null;
  exam_centre: string | null;
  exam_year: number | null;
  exam_date: string | null;
  exam_subjects: string[] | null;
  exam_instructions: string | null;
  results_published_on: string | null;
  convener_name: string | null;
  created_at: string;
  updated_at: string;
}

export interface AdmitCardSignatory {
  name: string | null;
  /** Signature image as a data URL, or null for a blank line. */
  signature: string | null;
}

/** Everything printed on an admit card; images are data URLs. */
export interface AdmitCardData {
  roll_number: number;
  applicant_name: string;
  school_name: string | null;
  eiin: string | null;
  class_or_grade: string | null;
  father_name: string | null;
  mother_name: string | null;
  date_of_birth: string | null;
  gender: 'MALE' | 'FEMALE' | 'OTHER' | null;
  photo: string | null;
  /** The student's uploaded signature, or null for a blank line. */
  applicant_signature: string | null;
  scholarship_name: string;
  exam_title: string | null;
  exam_centre: string | null;
  exam_year: number | null;
  exam_subjects: string[];
  exam_instructions: string | null;
  signatories: {
    convener: AdmitCardSignatory;
    secretary_general: AdmitCardSignatory;
    president: AdmitCardSignatory;
  };
}

export interface ScholarshipHolder {
  name: string;
  school_name: string | null;
  class_or_grade: string | null;
  scholarship_title: string;
  scholarship_grade: string;
}

export interface ScholarshipHolderYear {
  year: number;
  holders: ScholarshipHolder[];
}

export interface ScholarshipHoldersResponse {
  data: ScholarshipHolderYear[];
}

export interface ScholarshipListResponse {
  data: Scholarship[];
}

export interface ScholarshipApplicationSubmitResponse {
  data: {
    id: number;
    scholarship_id: number;
    applicant_name: string;
    status: string;
    created_at: string;
  };
}

// About Us (public)
export type HonorBoardRole = 'President' | 'GeneralSecretary';

export interface ConveningCommitteeMember {
  id: number;
  name: string;
  mobile_number: string | null;
  designation: string | null;
  occupation: string | null;
  photo: string | null;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

/** URL slug of one of the ten standing committees (backend enum App\Enums\SubCommittee). */
export type SubCommitteeSlug =
  | 'organising'
  | 'education-technology-research'
  | 'sports'
  | 'health-treatment'
  | 'career-employment'
  | 'member-registration'
  | 'tax-vat-bank-economic'
  | 'international'
  | 'women'
  | 'social-welfare';

export interface SubCommitteeMember {
  id: number;
  committee_term_id: number;
  committee: SubCommitteeSlug;
  name: string;
  photo: string | null;
  ssc_batch: number | null;
  village: string | null;
  designation: string | null;
  mobile_number: string | null;
  duties: string | null;
  occupation: string | null;
  sort_order: number;
}

export interface AdvisoryBodyMember {
  id: number;
  committee_term_id: number;
  name: string;
  mobile_number: string | null;
  designation: string | null;
  occupation: string | null;
  photo: string | null;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface HonorBoardEntry {
  id: number;
  role: HonorBoardRole;
  name: string;
  member_id: string | null;
  durations: string | null;
  photo: string | null;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface BatchRepresentative {
  id: number;
  name: string;
  mobile_number: string | null;
  ssc_batch: string | null;
  photo: string | null;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface AboutListResponse<T> {
  data: T[];
}

export interface CommitteeTerm {
  id: number;
  label: string;
  starts_on: string;
  ends_on: string;
  is_current: boolean;
}

/** A committee list for one term; `term` is null when no terms exist. */
export interface TermRoster<T> {
  term: CommitteeTerm | null;
  data: T[];
}

export interface Signatory {
  name: string | null;
  /** Signature image as a data URL, or null when none is uploaded. */
  signature: string | null;
}

/** GET /user/certificate-signatories: who signs the member's certificate, by its issued-on date. */
/** Data printed on the membership form PDF (constitution Appendix 04). */
export interface RegistrationFormData {
  membership_no: string | null;
  status: 'PENDING' | 'APPROVED' | 'REJECTED' | null;
  membership_type: MembershipType | null;
  full_name: string | null;
  name_bangla: string | null;
  father_name: string | null;
  mother_name: string | null;
  gender: 'MALE' | 'FEMALE' | 'OTHER' | null;
  jsc_year: number | null;
  ssc_year: number | null;
  studentship_proof_type: string | null;
  highest_educational_degree: string | null;
  present_address: string | null;
  permanent_address: string | null;
  email: string | null;
  mobile_number: string | null;
  profession: string | null;
  designation: string | null;
  institute_name: string | null;
  t_shirt_size: string | null;
  blood_group: string | null;
  entry_fee: string | number | null;
  yearly_fee: string | number | null;
  payment_years: string | number | null;
  total_paid_amount: string | number | null;
  submitted_at: string | null;
  approved_at: string | null;
  /** Data URL. */
  photo: string | null;
  /** Data URL. */
  signature: string | null;
}

export interface CertificateSignatories {
  date: string;
  president: Signatory;
  secretary_general: Signatory;
}

/** GET /user/self-declarations/{id}/form: data printed on the self-declaration PDF. */
export interface SelfDeclarationFormData {
  id: number;
  name: string;
  /** The declared post. */
  designation: string | null;
  member_no: string | null;
  committee_term: string | null;
  date: string | null;
  status: 'PENDING' | 'APPROVED' | 'REJECTED' | null;
  approved_at: string | null;
  /** Data URL. */
  signature: string | null;
}

/** GET /user/self-declaration: the term open for filing and the member's latest declaration in it. */
export interface MySelfDeclaration {
  term: CommitteeTerm | null;
  declaration: SelfDeclaration | null;
}

export interface ExecutiveCommitteeEntry {
  id: number;
  committee_term_id: number;
  user_id: number | null;
  name: string | null;
  photo: string | null;
  post: { id: number; name: string } | null;
  member_id: string | null;
  profession: string | null;
  institute: string | null;
  served_from: string;
  served_to: string;
  show_in_archive: boolean;
  sort_order: number;
}

export type EventStatus = 'draft' | 'open' | 'closed';

export interface EventPhoto {
  id: number;
  url: string;
  sort_order: number;
}

export type EventKind =
  | 'reunion'
  | 'get_together'
  | 'picnic'
  | 'study_tour'
  | 'other_gathering'
  | 'sports'
  | 'debate'
  | 'fair'
  | 'other_competition';

export type EventFeeType = 'member' | 'guest' | 'extra';

export interface EventFee {
  id: number;
  type: EventFeeType;
  name: string;
  amount: number;
  /** This participant type must give an SSC/JSC batch (gatherings only). */
  needs_batch: boolean;
}

/** A person in a competition team besides the leader, who fills in the form. */
export interface EventTeamMember {
  name: string;
  phone: string;
  father_name: string;
  email: string;
}

export interface Event {
  id: number;
  title: string;
  description: string | null;
  short_description: string | null;
  location: string | null;
  event_at: string;
  registration_opens_at: string;
  registration_closes_at: string;
  status: EventStatus;
  cover_photo: string | null;
  kind: EventKind;
  kind_label: string;
  is_competition: boolean;
  /** What this event calls a team (e.g. House); null means Team. */
  team_label: string | null;
  fees: EventFee[];
  photos?: EventPhoto[];
  registration_count?: number;
  is_registered?: boolean;
  /** The signed-in member's registration; the code opens their cards once approved. */
  my_registration?: {
    status: EventRegistrationStatus;
    rejected_reason: string | null;
    card_token: string | null;
  };
  /** The event has a photo card design (event page only). */
  has_photo_card?: boolean;
  created_at: string;
  updated_at: string;
}

export type EventRegistrationStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export interface EventCardSignatory {
  name: string | null;
  /** Signature image as a data URL, or null for a blank line. */
  signature: string | null;
}

/** Everything printed on one registration's event card. */
export interface EventCardData {
  registration_id: number;
  registered_at: string | null;
  name: string | null;
  father_name: string | null;
  gender: string | null;
  ssc_jsc: string | null;
  /** Null for guests (registrations not linked to a member account). */
  member_id: string | null;
  participant_type: string;
  /** The photo sent with the registration, else the member's profile photo, as a data URL; null when missing. */
  photo: string | null;
  /** The event has a photo card design. */
  has_photo_card: boolean;
  event: { id: number; heading: string; location: string | null; event_at: string };
  signatories: {
    convener: EventCardSignatory;
    secretary_general: EventCardSignatory;
    president: EventCardSignatory;
  };
}

/** What the registration form sends; the server works out the fees. */
export interface EventRegistrationPayload {
  /** Fee row the registrant chose; members are always charged the Member fee. */
  participant_fee_id?: number;
  guests: number;
  photo?: File | null;
  name?: string;
  father_name?: string;
  gender?: 'MALE' | 'FEMALE' | 'OTHER' | '';
  phone?: string;
  address?: string;
  email?: string;
  ssc_jsc?: string;
  occupation?: string;
  workplace?: string;
  team_name?: string;
  institute_name?: string;
  team_member_count?: number | null;
  team_members?: EventTeamMember[];
  team_photo?: File | null;
  institute_photo?: File | null;
  guest_details?: string;
  notes?: string;
  payment_document?: File | null;
}

export interface EventListResponse {
  data: Event[];
}

export interface EventDetailResponse {
  data: Event;
}

export interface Download {
  id: number;
  title: string;
  description: string | null;
  file_url: string | null;
  sort_order: number;
  created_at: string;
}

/** Public member list item (no sensitive data) */
export interface PublicMember {
  id: number;
  name: string;
  member_id: string | null;
  primary_member_type: MembershipType | null;
  secondary_member_type?: MemberType | null;
  designation: string | null;
  profession: string | null;
  institute_name: string | null;
  photo: string | null;
}

/** Homepage stats (public) */
export interface HomepageStats {
  members: number;
  events: number;
  photos: number;
  awards: number;
}

/** Gallery photo (public) */
export interface GalleryPhoto {
  id: number;
  url: string | null;
  category: string;
  sort_order: number;
}

export interface GalleryPhotoListResponse {
  data: GalleryPhoto[];
}

/** Notice (scrolling bar / detail page) */
export interface NoticeItem {
  id: number;
  title: string;
  body: string | null;
  is_active: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface NoticeListResponse {
  data: NoticeItem[];
}

/** News item (public list / detail) */
export interface NewsItem {
  id: number;
  slug: string;
  title: string;
  description: string | null;
  body: string | null;
  image: string | null;
  author: string | null;
  published_at: string | null;
  is_published?: boolean;
  sort_order?: number;
  created_at: string;
  updated_at: string;
}

export interface NewsListResponse {
  data: NewsItem[];
}

/** Job listing (public) */
export interface JobListing {
  id: number;
  title: string;
  description: string | null;
  company_name: string | null;
  logo: string | null;
  status: 'active' | 'expired';
  application_url: string | null;
  closes_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface JobListResponse {
  data: JobListing[];
}

/** Combined response for GET /api/homepage (all data needed for the public homepage). */
export interface HomepageResponse {
  notices: NoticeListResponse;
  events: EventListResponse;
  gallery_photos: GalleryPhotoListResponse;
  jobs: JobListResponse;
  news: NewsListResponse;
  stats: HomepageStats;
  programs: { data: Program[] };
}

// Site settings (GET /api/site-settings; edited by super admins in the admin)
export interface LeadershipMessage {
  name: string | null;
  title: string | null;
  closing: string | null;
  message_html: string | null;
  photo_url: string | null;
  /** Signature of today's holder of the post, only when the holder is the person named here. */
  signature_url: string | null;
}

export interface SiteSettings {
  leadership: {
    president: LeadershipMessage;
    secretary_general: LeadershipMessage;
  };
  notice_ticker: {
    speed: number;
  };
  payment: {
    bkash_number: string | null;
    /** Admin-uploaded QR picture, or null when there is none. */
    bkash_qr_url: string | null;
    bank_name: string | null;
    bank_branch: string | null;
    bank_account_name: string | null;
    bank_account_number: string | null;
  };
  footer: {
    sponsor_line: string | null;
  };
  social: {
    facebook_url: string | null;
    linkedin_url: string | null;
    youtube_url: string | null;
    twitter_url: string | null;
  };
}

// Homepage "Our Programs" cards
export type ProgramIconKey =
  | 'graduation-cap'
  | 'a-plus'
  | 'heart'
  | 'book-open'
  | 'phone'
  | 'trophy'
  | 'users'
  | 'laptop';

export interface Program {
  id: number;
  title: string;
  description: string;
  /** Rich-text HTML for the program page; null when the card has no page. */
  details: string | null;
  icon: ProgramIconKey;
  photo_url: string | null;
  is_visible: boolean;
  sort_order: number;
}

// Admin-managed constitution pages (public tree; `content` is sanitized HTML)
export interface ConstitutionPage {
  id: number;
  parent_id: number | null;
  title: string;
  slug: string;
  content: string | null;
  sort_order: number;
  is_hidden: boolean;
  children?: ConstitutionPage[];
}

/** A teacher as the public sees them: only these fields ever leave the server. */
export interface PublicTeacher {
  id: number
  name: string
  name_bangla: string | null
  photo: string | null
  post: string | null
  class_teacher_of: string | null
  department: string | null
  highest_educational_degree: string | null
  is_deceased: boolean
}

/** The Teachers & Staff page: serving staff, then retired and deceased teachers. */
export interface TeachersResponse {
  current: PublicTeacher[]
  former: PublicTeacher[]
}
