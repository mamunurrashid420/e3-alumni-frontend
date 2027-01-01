import axios, { AxiosError } from 'axios';
import type { AxiosInstance } from 'axios';
import type {
  EventRegistrationPayload,
  LoginResponse,
  RegisterResponse,
  User,
  LogoutResponse,
  MessageResponse,
  PaginatedResponse,
  Payment,
  ApiError,
  SelfDeclaration,
  MemberType,
  PublicMember,
  ConveningCommitteeMember,
  AdvisoryBodyMember,
  SubCommitteeMember,
  SubCommitteeSlug,
  TeachersResponse,
  HonorBoardEntry,
  BatchRepresentative,
  AboutListResponse,
  CertificateSignatories,
  RegistrationFormData,
  CommitteeTerm,
  ExecutiveCommitteeEntry,
  MySelfDeclaration,
  SelfDeclarationFormData,
  TermRoster,
  Download,
  Event,
  EventListResponse,
  EventDetailResponse,
  ScholarshipListResponse,
  ScholarshipHoldersResponse,
  AdmitCardData,
  EventCardData,
  MemberCheck,
  MemberIdCardData,
  ScholarshipApplicationSubmitResponse,
  HomepageStats,
  GalleryPhotoListResponse,
  NoticeItem,
  NoticeListResponse,
  Program,
  NewsItem,
  NewsListResponse,
  JobListResponse,
  JobListing,
  HomepageResponse,
  SiteSettings,
  ConstitutionPage,
} from '@/types/api';
import { endpoints } from './endpoints';
import { getCookie, setCookie, removeCookie } from '@/lib/cookie';

const AUTH_TOKEN_COOKIE = 'auth_token';
/** Cookie key used by Zustand persist for auth store (must stay in sync with authStore persist name) */
const AUTH_STORAGE_COOKIE = 'auth-storage';

/** Event registration as multipart form data; blank fields are left out. */
function eventRegistrationForm(data: EventRegistrationPayload): FormData {
  const form = new FormData();
  const text: (keyof EventRegistrationPayload)[] = [
    'name', 'father_name', 'gender', 'phone', 'address', 'email', 'ssc_jsc', 'occupation', 'workplace',
    'team_name', 'institute_name', 'guest_details', 'notes',
  ];
  for (const key of text) {
    const value = data[key];
    if (typeof value === 'string' && value.trim() !== '') form.append(key, value.trim());
  }
  if (data.team_member_count != null) form.append('team_member_count', String(data.team_member_count));
  if (data.participant_fee_id != null) form.append('participant_fee_id', String(data.participant_fee_id));
  form.append('guests', String(data.guests));
  data.team_members?.forEach((member, i) => {
    for (const [key, value] of Object.entries(member)) {
      if (value.trim() !== '') form.append(`team_members[${i}][${key}]`, value.trim());
    }
  });
  for (const key of ['photo', 'team_photo', 'institute_photo', 'payment_document'] as const) {
    const file = data[key];
    if (file) form.append(key, file);
  }
  return form;
}

class ApiClient {
  private client: AxiosInstance;
  private baseURL: string;

  constructor(baseURL: string = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000') {
    this.baseURL = baseURL;
    this.client = axios.create({
      baseURL,
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
    });

    // Request interceptor: add auth token; drop Content-Type for FormData so multipart is used
    this.client.interceptors.request.use(
      (config) => {
        const token = this.getToken();
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        if (config.data instanceof FormData) {
          delete config.headers['Content-Type'];
        }
        return config;
      },
      (error) => Promise.reject(error)
    );

    // Response interceptor for error handling
    this.client.interceptors.response.use(
      (response) => response,
      (error: AxiosError<ApiError>) => {
        // Handle 401 - Unauthorized (token expired/invalid)
        if (error.response?.status === 401) {
          this.clearToken();
          removeCookie(AUTH_STORAGE_COOKIE);
          window.location.href = '/login';
        }

        // Transform error to a more usable format
        if (error.response) {
          const apiError: ApiError = {
            message:
              error.response.data?.message ||
              `HTTP error! status: ${error.response.status}`,
            errors: error.response.data?.errors,
            status: error.response.status,
          };
          return Promise.reject(apiError);
        }
        return Promise.reject({
          message: error.message || 'An error occurred',
        } as ApiError);
      }
    );
  }

  getToken(): string | null {
    return getCookie(AUTH_TOKEN_COOKIE);
  }

  setToken(token: string): void {
    setCookie(AUTH_TOKEN_COOKIE, token);
  }

  clearToken(): void {
    removeCookie(AUTH_TOKEN_COOKIE);
    removeCookie(AUTH_STORAGE_COOKIE);
  }

  isAuthenticated(): boolean {
    return !!this.getToken();
  }

  // Authentication methods
  async login(emailOrPhone: string, password: string): Promise<LoginResponse> {
    const response = await this.client.post<LoginResponse>(endpoints.login, {
      email_or_phone: emailOrPhone,
      password,
    });
    
    if (response.data.token) {
      this.setToken(response.data.token);
    }
    return response.data;
  }

  async register(data: {
    name: string;
    email: string;
    password: string;
    password_confirmation: string;
    primary_member_type?: string;
    secondary_member_type_id?: number;
  }): Promise<RegisterResponse> {
    const response = await this.client.post<RegisterResponse>(endpoints.register, data);
    
    if (response.data.token) {
      this.setToken(response.data.token);
    }
    return response.data;
  }

  async forgotPassword(emailOrPhone: string): Promise<MessageResponse> {
    const response = await this.client.post<MessageResponse>(endpoints.forgotPassword, {
      email_or_phone: emailOrPhone,
    });
    return response.data;
  }

  async resetPassword(data: {
    emailOrPhone: string;
    code: string;
    password: string;
    passwordConfirmation: string;
  }): Promise<MessageResponse> {
    const response = await this.client.post<MessageResponse>(endpoints.resetPassword, {
      email_or_phone: data.emailOrPhone,
      code: data.code,
      password: data.password,
      password_confirmation: data.passwordConfirmation,
    });
    return response.data;
  }

  async changePassword(data: {
    currentPassword: string;
    password: string;
    passwordConfirmation: string;
  }): Promise<MessageResponse> {
    const response = await this.client.put<MessageResponse>(endpoints.changePassword, {
      current_password: data.currentPassword,
      password: data.password,
      password_confirmation: data.passwordConfirmation,
    });
    return response.data;
  }

  async logout(): Promise<LogoutResponse> {
    const response = await this.client.post<LogoutResponse>(endpoints.logout);
    this.clearToken();
    return response.data;
  }

  async getCurrentUser(): Promise<User> {
    const response = await this.client.get<User>(endpoints.currentUser);
    return response.data;
  }

  async updateProfile(data: {
    name: string;
    email?: string | null;
    phone: string;
    lives_abroad?: boolean;
    foreign_phone?: string | null;
  }): Promise<User> {
    const response = await this.client.put<User>(endpoints.currentUser, data);
    return response.data;
  }

  async updateMemberProfile(data: {
    name_bangla?: string | null;
    father_name?: string | null;
    mother_name?: string | null;
    gender?: string | null;
    jsc_year?: number | null;
    ssc_year?: number | null;
    highest_educational_degree?: string | null;
    present_address?: string | null;
    permanent_address?: string | null;
    profession?: string | null;
    designation?: string | null;
    institute_name?: string | null;
    t_shirt_size?: string | null;
    blood_group?: string | null;
    comments?: string | null;
    photo?: File | null;
  }): Promise<User> {
    const { photo, ...rest } = data;
    if (photo) {
      const formData = new FormData();
      Object.entries(rest).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
          formData.append(key, String(value));
        }
      });
      formData.append('photo', photo);
      const response = await this.client.post<User>(
        endpoints.currentUserProfile,
        formData
      );
      return response.data;
    }
    const response = await this.client.put<User>(
      endpoints.currentUserProfile,
      rest
    );
    return response.data;
  }

  // Payment methods
  async getPayments(status?: PaymentStatus): Promise<PaginatedResponse<Payment>> {
    const params = status ? { status } : {};
    const response = await this.client.get<PaginatedResponse<Payment>>(
      endpoints.payments,
      { params }
    );
    return response.data;
  }

  async getPayment(id: number): Promise<{ data: Payment }> {
    const response = await this.client.get<{ data: Payment }>(
      endpoints.payment(id)
    );
    return response.data;
  }

  // Self Declaration methods
  async submitSelfDeclaration(data: {
    name: string;
    signature_file: File;
    secondary_member_type_id: number;
    date: string;
  }): Promise<{ data: SelfDeclaration }> {
    const formData = new FormData();
    formData.append('name', data.name);
    formData.append('signature_file', data.signature_file);
    formData.append('secondary_member_type_id', data.secondary_member_type_id.toString());
    formData.append('date', data.date);

    const response = await this.client.post<{ data: SelfDeclaration }>(
      endpoints.selfDeclarations,
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      }
    );
    return response.data;
  }

  // Member Type methods
  async getMemberTypes(): Promise<{ data: MemberType[] }> {
    const response = await this.client.get<{ data: MemberType[] }>(
      endpoints.memberTypes
    );
    return response.data;
  }

  // About Us (public)
  async getConveningCommittee(): Promise<AboutListResponse<ConveningCommitteeMember>> {
    const response = await this.client.get<AboutListResponse<ConveningCommitteeMember>>(
      endpoints.conveningCommittee
    );
    return response.data;
  }

  async getAdvisoryBody(term?: number): Promise<TermRoster<AdvisoryBodyMember>> {
    const response = await this.client.get<TermRoster<AdvisoryBodyMember>>(
      endpoints.advisoryBody,
      { params: term ? { term } : {} }
    );
    return response.data;
  }

  async getTeachers(): Promise<TeachersResponse> {
    const response = await this.client.get<TeachersResponse>(endpoints.teachers)
    return response.data
  }

  async getSubCommittee(committee: SubCommitteeSlug, term?: number): Promise<TermRoster<SubCommitteeMember>> {
    const response = await this.client.get<TermRoster<SubCommitteeMember>>(endpoints.subCommittees, {
      params: term ? { committee, term } : { committee },
    });
    return response.data;
  }

  async getExecutiveCommittee(term?: number): Promise<TermRoster<ExecutiveCommitteeEntry>> {
    const response = await this.client.get<TermRoster<ExecutiveCommitteeEntry>>(
      endpoints.executiveCommittee,
      { params: term ? { term } : {} }
    );
    return response.data;
  }

  /** The signed-in member's ID card. */
  async getMyIdCard(): Promise<MemberIdCardData> {
    const response = await this.client.get<{ data: MemberIdCardData }>(endpoints.myIdCard);
    return response.data.data;
  }

  /** What the QR of a member's ID card shows (no login). */
  async checkMember(token: string): Promise<MemberCheck> {
    const response = await this.client.get<{ data: MemberCheck }>(endpoints.memberCheck(token));
    return response.data.data;
  }

  async getCertificateSignatories(): Promise<CertificateSignatories> {
    const response = await this.client.get<CertificateSignatories>(endpoints.certificateSignatories);
    return response.data;
  }

  async getMyRegistrationForm(): Promise<RegistrationFormData> {
    const response = await this.client.get<{ data: RegistrationFormData }>(endpoints.myRegistrationForm);
    return response.data.data;
  }

  async getMySelfDeclaration(): Promise<MySelfDeclaration> {
    const response = await this.client.get<MySelfDeclaration>(endpoints.mySelfDeclaration);
    return response.data;
  }

  async getMySelfDeclarationForm(id: number): Promise<SelfDeclarationFormData> {
    const response = await this.client.get<{ data: SelfDeclarationFormData }>(endpoints.mySelfDeclarationForm(id));
    return response.data.data;
  }

  async getCommitteeTerms(): Promise<{ data: CommitteeTerm[] }> {
    const response = await this.client.get<{ data: CommitteeTerm[] }>(endpoints.committeeTerms);
    return response.data;
  }

  async getHonorBoard(): Promise<AboutListResponse<HonorBoardEntry>> {
    const response = await this.client.get<AboutListResponse<HonorBoardEntry>>(
      endpoints.honorBoard
    );
    return response.data;
  }

  async getBatchRepresentatives(): Promise<AboutListResponse<BatchRepresentative>> {
    const response = await this.client.get<AboutListResponse<BatchRepresentative>>(
      endpoints.batchRepresentatives
    );
    return response.data;
  }

  /** Public downloads list (no auth required). */
  async getDownloads(): Promise<AboutListResponse<Download>> {
    const response = await this.client.get<AboutListResponse<Download>>(
      endpoints.downloads
    );
    return response.data;
  }

  /** Public events list (no auth required). */
  async getEvents(params?: {
    status?: 'open' | 'closed';
    upcoming?: boolean;
  }): Promise<EventListResponse> {
    const response = await this.client.get<EventListResponse>(
      endpoints.events,
      { params }
    );
    return response.data;
  }

  /** Public event detail (no auth required for open/closed). */
  async getEvent(id: number): Promise<EventDetailResponse> {
    const response = await this.client.get<EventDetailResponse>(
      endpoints.event(id)
    );
    return response.data;
  }

  /** Register current user for event (auth required, member only). */
  async registerForEvent(id: number, data: EventRegistrationPayload): Promise<{ message: string }> {
    const response = await this.client.post<{ message: string }>(
      endpoints.eventRegister(id),
      eventRegistrationForm(data)
    );
    return response.data;
  }

  /** Unregister current user from event (auth required). */
  async unregisterFromEvent(id: number): Promise<void> {
    await this.client.delete(endpoints.eventUnregister(id));
  }

  /** Register a non-member for event (no auth). */
  async registerGuestForEvent(id: number, data: EventRegistrationPayload): Promise<{ message: string }> {
    const response = await this.client.post<{ message: string }>(
      endpoints.eventRegisterGuest(id),
      eventRegistrationForm(data)
    );
    return response.data;
  }

  /** Public paginated member list (no auth required). */
  async getMembers(params?: {
    page?: number;
    per_page?: number;
    search?: string;
    primary_member_type?: string;
    has_secondary_type?: boolean;
    secondary_member_type_id?: number;
    batch_year?: number;
  }): Promise<PaginatedResponse<PublicMember>> {
    const response = await this.client.get<PaginatedResponse<PublicMember>>(
      endpoints.members,
      { params }
    );
    return response.data;
  }

  /** Batch years (SSC, or JSC when there is no SSC) that listed members belong to, newest first. */
  async getMemberBatchYears(): Promise<number[]> {
    const response = await this.client.get<{ data: number[] }>(endpoints.memberBatchYears);
    return response.data.data;
  }

  /** Public scholarships list (active only, no auth required). */
  async getScholarships(): Promise<ScholarshipListResponse> {
    const response = await this.client.get<ScholarshipListResponse>(
      endpoints.scholarships
    );
    return response.data;
  }

  async getScholarshipHolders(): Promise<ScholarshipHoldersResponse> {
    const response = await this.client.get<ScholarshipHoldersResponse>(endpoints.scholarshipHolders);
    return response.data;
  }

  /** Admit card opened with the private link from the applicant's SMS (no login). */
  async getAdmitCard(token: string): Promise<AdmitCardData> {
    const response = await this.client.get<{ data: AdmitCardData }>(endpoints.admitCard(token));
    return response.data.data;
  }

  /** Event card opened with the private link from the approval message (no login). */
  async getEventCard(token: string): Promise<EventCardData> {
    const response = await this.client.get<{ data: EventCardData }>(endpoints.eventCard(token));
    return response.data.data;
  }

  /** The event's photo card design, for the same private link. */
  async getPhotoCardDesign(token: string): Promise<Blob> {
    const response = await this.client.get<Blob>(endpoints.photoCardDesign(token), { responseType: 'blob' });
    return response.data;
  }

  /** Submit scholarship application (public; auth optional for user_id). */
  async submitScholarshipApplication(
    formData: FormData
  ): Promise<ScholarshipApplicationSubmitResponse> {
    const response = await this.client.post<ScholarshipApplicationSubmitResponse>(
      endpoints.scholarshipApplications,
      formData
    );
    return response.data;
  }

  /** Combined homepage data (public). Single request for notices, events, gallery, jobs, news, stats. */
  async getHomepage(): Promise<HomepageResponse> {
    const response = await this.client.get<HomepageResponse>(endpoints.homepage);
    return response.data;
  }

  /** Admin-editable site settings (public). */
  async getSiteSettings(): Promise<{ data: SiteSettings }> {
    const response = await this.client.get<{ data: SiteSettings }>(endpoints.siteSettings);
    return response.data;
  }

  /** Constitution pages as a two-level tree (public, hidden pages omitted). */
  async getConstitutionPages(): Promise<{ data: ConstitutionPage[] }> {
    const response = await this.client.get<{ data: ConstitutionPage[] }>(endpoints.constitutionPages);
    return response.data;
  }

  /** Homepage stats (public). */
  async getStats(): Promise<HomepageStats> {
    const response = await this.client.get<HomepageStats>(endpoints.stats);
    return response.data;
  }

  /** Gallery photos (public). */
  async getGalleryPhotos(params?: { category?: string }): Promise<GalleryPhotoListResponse> {
    const response = await this.client.get<GalleryPhotoListResponse>(
      endpoints.galleryPhotos,
      { params }
    );
    return response.data;
  }

  /** Notices list, active only (public, for scrolling bar). */
  async getNotices(): Promise<NoticeListResponse> {
    const response = await this.client.get<NoticeListResponse>(endpoints.notices);
    return response.data;
  }

  /** Single notice by id (public: active only). */
  async getNotice(id: number): Promise<{ data: NoticeItem }> {
    const response = await this.client.get<{ data: NoticeItem }>(
      endpoints.notice(id)
    );
    return response.data;
  }

  /** Homepage program cards, visible only (public). */
  async getPrograms(): Promise<{ data: Program[] }> {
    const response = await this.client.get<{ data: Program[] }>(endpoints.programs);
    return response.data;
  }

  /** Single program for its page (public: visible only). */
  async getProgram(id: number): Promise<{ data: Program }> {
    const response = await this.client.get<{ data: Program }>(endpoints.program(id));
    return response.data;
  }

  /** News list, published only (public). */
  async getNews(params?: { per_page?: number }): Promise<NewsListResponse> {
    const response = await this.client.get<NewsListResponse>(endpoints.news, {
      params: params ?? {},
    });
    return response.data;
  }

  /** Single news by slug (public: published only). */
  async getNewsBySlug(slug: string): Promise<{ data: NewsItem }> {
    const response = await this.client.get<{ data: NewsItem }>(
      endpoints.newsBySlug(slug)
    );
    return response.data;
  }

  /** Job listings (public). */
  async getJobs(params?: { status?: 'active' | 'expired' }): Promise<JobListResponse> {
    const response = await this.client.get<JobListResponse>(endpoints.jobs, {
      params,
    });
    return response.data;
  }

  /** Single job by id (public). */
  async getJob(id: number): Promise<{ data: JobListing }> {
    const response = await this.client.get<{ data: JobListing }>(
      endpoints.job(id)
    );
    return response.data;
  }
}

export const apiClient = new ApiClient();
