// Typed calls against doc 06 §3/§4/§7's admin-facing endpoints, plus the
// small additive read endpoints this build required (GET /students/count,
// GET /users, the widened GET /batches/:id and GET /payments/pending
// includes) — see the api/ changes made alongside this frontend.

import { apiFetch, ApiError, type ApiErrorBody } from './api';
import { getAccessToken } from './session';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? '/api/v1';

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface Paginated<T> {
  data: T[];
  meta: PaginationMeta;
}

export type BillingType = 'monthly' | 'one_time';
export type CourseStatus = 'active' | 'archived';
export type BatchStatus = 'upcoming' | 'enrolling' | 'running' | 'completed';
export type PeriodStatus = 'unpaid' | 'pending' | 'partially_paid' | 'paid';
export type PaymentMethod = 'gateway' | 'manual';
export type PaymentProvider = 'sslcommerz' | 'manual';
export type GatewayProvider = 'sslcommerz';
export type PaymentStatus = 'pending' | 'verified' | 'rejected' | 'expired';

export interface CoursePart {
  name: string;
  durationMonths: number;
}

export interface Course {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  billingType: BillingType;
  enrollmentFee: string;
  monthlyFee: string;
  parts: CoursePart[] | null;
  featured: boolean;
  featuredOrder: number;
  tagline: string | null;
  category: string | null;
  emphasis: string | null;
  focus: string | null;
  highlights: string[] | null;
  audience: string | null;
  outcomes: string[] | null;
  status: CourseStatus;
  /** True when a cover image is stored on the course row. */
  hasThumbnail: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CourseThumbnailInput {
  mimeType: 'image/jpeg' | 'image/png' | 'image/webp' | 'image/gif' | string;
  /** Raw base64 (no data-URL prefix required). */
  data: string;
}

export interface CreateCourseInput {
  title: string;
  slug?: string;
  description?: string;
  billingType: BillingType;
  enrollmentFee: string;
  monthlyFee: string;
  parts?: CoursePart[];
  featured?: boolean;
  featuredOrder?: number;
  tagline?: string;
  category?: string;
  emphasis?: string;
  focus?: string;
  highlights?: string[];
  audience?: string;
  outcomes?: string[];
  thumbnail?: CourseThumbnailInput;
}

export type UpdateCourseInput = Partial<CreateCourseInput> & {
  clearThumbnail?: boolean;
};

export interface Batch {
  id: string;
  courseId: string;
  name: string;
  enrollmentFee: string;
  monthlyFee: string;
  entryDiscountPercent: number;
  capacity: number;
  courseStartDate: string;
  enrollmentOpensAt: string;
  enrollmentClosesAt: string;
  dueDayStart: number;
  dueDayEnd: number;
  status: BatchStatus;
  classLink: string | null;
  classStartsAt: string | null;
  classEndsAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface BatchTeacherSummary {
  userId: string;
  email: string;
  fullName?: string | null;
}

export type BatchWithSeats = Batch & {
  seatsRemaining: number;
  teachers: BatchTeacherSummary[];
};

export interface CreateBatchInput {
  courseId: string;
  name: string;
  capacity: number;
  entryDiscountPercent?: number;
  courseStartDate: string;
  enrollmentOpensAt: string;
  enrollmentClosesAt: string;
  dueDayStart?: number;
  dueDayEnd?: number;
}

export type UpdateBatchInput = Partial<Omit<CreateBatchInput, 'courseId'>>;

export interface RosterEntry {
  enrollmentId: string;
  studentId: string;
  fullName: string;
  phone: string;
  enrollmentStatus: string;
  inPenalty: boolean;
  enrolledAt: string;
}

export interface Student {
  id: string;
  studentId: string;
  fullName: string;
  phone: string;
}

export interface StudentListItem {
  id: string;
  studentId: string;
  fullName: string;
  phone: string;
  status: 'active' | 'inactive';
  email: string | null;
  activeEnrollments: number;
  createdAt: string;
}

export interface Enrollment {
  id: string;
  batchId: string;
  studentId: string;
  status: string;
  inPenalty: boolean;
  enrolledAt: string;
  updatedAt: string;
}

export type EnrollmentWithBatch = Enrollment & {
  batch: Batch & { course: Course };
};

export interface BillingPeriod {
  id: string;
  enrollmentId: string;
  periodMonth: string;
  amountOwed: string;
  amountPaid: string;
  dueDate: string;
  status: PeriodStatus;
}

export type BillingPeriodWithContext = BillingPeriod & {
  // Computed server-side (Prisma.Decimal) — never derived client-side.
  outstanding: string;
  enrollment: EnrollmentWithBatch;
};

export interface Payment {
  id: string;
  billingPeriodId: string;
  amount: string;
  method: PaymentMethod;
  provider?: PaymentProvider;
  status: PaymentStatus;
  paidBy: 'student' | 'guest';
  transactionReference: string | null;
  proofUrl: string | null;
  verifiedById: string | null;
  verifiedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export type PendingPayment = Payment & {
  billingPeriod: BillingPeriod & {
    enrollment: Enrollment & {
      student: Student;
      batch: Batch & { course: Course };
    };
  };
};

// Same shape as PendingPayment — GET /me/payments now includes the same
// billingPeriod/enrollment/batch/course nesting, just under a name that
// makes sense for a student's full history (not only pending items).
export type PaymentWithContext = PendingPayment;

export interface UserSummary {
  id: string
  email: string
  fullName?: string | null
  phone?: string | null
  roles: RoleName[]
  status?: 'active' | 'disabled'
  isEmailVerified?: boolean
  createdAt?: string
  hasStudentProfile?: boolean
}

export type RoleName = 'admin' | 'teacher' | 'student'

export interface AdminAuditEntry {
  id: string
  actorUserId: string | null
  action: string
  targetType: string
  targetId: string
  createdAt: string
  details: unknown
}

export interface AdminUserDetailBase {
  id: string
  email: string
  status: 'active' | 'disabled'
  fullName: string | null
  phone: string | null
  gender: string | null
  dateOfBirth: string | null
  bloodGroup: string | null
  nationality: string | null
  nationalId: string | null
  addressLine: string | null
  city: string | null
  district: string | null
  postalCode: string | null
  country: string | null
  hasAvatar: boolean
  roles: RoleName[]
  emailVerified: boolean
  phoneVerified: boolean
  createdAt: string
  updatedAt: string
  lastLoginAt: string | null
  createdBy: string | null
  updatedBy: string | null
}

export interface TeacherDetail {
  user: AdminUserDetailBase
  teacher: {
    employeeId: string | null
    designation: string | null
    department: string | null
    bio: string | null
    qualifications: string | null
    experience: string | null
    joiningDate: string | null
    assignedCourses: Array<{ id: string; title: string; slug: string }>
    assignedBatches: Array<{
      id: string
      name: string
      course: { id: string; title: string; slug: string }
      studentCount: number
    }>
    totalStudents: number
  } | null
  recentActivity: AdminAuditEntry[]
  auditLogs: AdminAuditEntry[]
  warnings: string[]
}

export interface StudentDetail {
  student: {
    id: string
    studentId: string
    fullName: string
    phone: string
    status: 'active' | 'inactive'
    guardianName: string | null
    guardianPhone: string | null
    emergencyContact: string | null
    createdAt: string
    updatedAt: string
    enrollmentDate: string | null
    currentCourses: Array<{ id: string; title: string; slug: string }>
    currentBatches: Array<{
      id: string
      name: string
      course: { id: string; title: string; slug: string }
    }>
    attendanceSummary: string | null
    progress: string | null
  }
  user: AdminUserDetailBase | null
  billing: {
    outstandingBalance: string
    paymentStatus: string
    currentBillingPeriod: {
      id: string
      periodMonth: string
      status: string
      amountOwed: string
      amountPaid: string
      outstanding: string
      dueDate: string
      batchName: string
      courseTitle: string
    } | null
    billingHistory: Array<{
      id: string
      periodMonth: string
      status: string
      amountOwed: string
      amountPaid: string
      outstanding: string
      dueDate: string
      batchName: string
      courseTitle: string
      inPenalty: boolean
    }>
    paymentHistory: Array<{
      id: string
      amount: string
      status: string
      method: string
      provider: string
      createdAt: string
      verifiedAt: string | null
      periodMonth: string
      batchName: string
    }>
    outstandingInvoices: Array<{
      id: string
      periodMonth: string
      status: string
      outstanding: string
      dueDate: string
      batchName: string
    }>
    penalties: Array<{
      enrollmentId: string
      batchName: string
      inPenalty: boolean
    }>
    lastPaymentDate: string | null
  }
  recentActivity: AdminAuditEntry[]
  auditLogs: AdminAuditEntry[]
  warnings: string[]
}

export interface SetRoleResult {
  user: UserSummary
  warnings: string[]
}
function toQueryString(
  params: Record<string, string | number | undefined>,
): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined) {
      search.set(key, String(value));
    }
  }
  const query = search.toString();
  return query.length > 0 ? `?${query}` : '';
}

// Courses (doc 06 §3) — GET /courses is "active only" by design, so
// archived courses simply stop appearing here once archived.
export function listCourses(
  page?: number,
  limit?: number,
  options?: { featured?: boolean },
): Promise<Paginated<Course>> {
  return apiFetch(
    `/courses${toQueryString({
      page,
      limit,
      featured: options?.featured ? 'true' : undefined,
    })}`,
  );
}

export function createCourse(input: CreateCourseInput): Promise<Course> {
  return apiFetch('/courses', { method: 'POST', body: JSON.stringify(input) });
}

export function updateCourse(
  id: string,
  input: UpdateCourseInput,
): Promise<Course> {
  return apiFetch(`/courses/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(input),
  });
}

export function archiveCourse(id: string): Promise<Course> {
  return apiFetch(`/courses/${id}/archive`, { method: 'POST' });
}

/** Course plus currently enrolling batches (fee snapshots; seats via GET /batches/:id). */
export type CourseDetail = Course & {
  batches: Batch[];
};

export function getCourse(idOrSlug: string): Promise<CourseDetail> {
  return apiFetch(`/courses/${idOrSlug}`);
}

/** Public binary cover — use in <img src>. Cache-bust with updatedAt. */
export function courseThumbnailUrl(
  courseId: string,
  updatedAt?: string,
): string {
  const base = `${API_BASE_URL}/courses/${courseId}/thumbnail`;
  if (!updatedAt) return base;
  return `${base}?v=${encodeURIComponent(updatedAt)}`;
}

// Batches (doc 06 §4)
export function listBatches(params: {
  status?: BatchStatus;
  courseId?: string;
  /** ENR-02 — within enrollment window (includes `running` if still open). */
  open?: boolean;
  page?: number;
  limit?: number;
}): Promise<Paginated<Batch>> {
  return apiFetch(
    `/batches${toQueryString({
      status: params.status,
      courseId: params.courseId,
      open: params.open ? 'true' : undefined,
      page: params.page,
      limit: params.limit,
    })}`,
  );
}

/** True when now is inside the batch enrollment window (ENR-02). */
export function isEnrollmentWindowOpen(
  batch: { enrollmentOpensAt: string; enrollmentClosesAt: string },
  now: Date = new Date(),
): boolean {
  const opens = new Date(batch.enrollmentOpensAt).getTime();
  const closes = new Date(batch.enrollmentClosesAt).getTime();
  const t = now.getTime();
  return opens <= t && t <= closes;
}

export function getBatch(id: string): Promise<BatchWithSeats> {
  return apiFetch(`/batches/${id}`);
}

export function createBatch(input: CreateBatchInput): Promise<Batch> {
  return apiFetch('/batches', { method: 'POST', body: JSON.stringify(input) });
}

export function updateBatch(
  id: string,
  input: UpdateBatchInput,
): Promise<Batch> {
  return apiFetch(`/batches/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(input),
  });
}

export function updateClassLink(
  id: string,
  input: {
    classLink: string
    classStartsAt?: string
    classEndsAt?: string
    clearSchedule?: boolean
  },
): Promise<Batch> {
  return apiFetch(`/batches/${id}/class-link`, {
    method: 'PATCH',
    body: JSON.stringify(input),
  });
}

export function changeBatchStatus(
  id: string,
  status: BatchStatus,
): Promise<Batch> {
  return apiFetch(`/batches/${id}/status`, {
    method: 'POST',
    body: JSON.stringify({ status }),
  });
}

export function assignTeacher(batchId: string, userId: string): Promise<void> {
  return apiFetch(`/batches/${batchId}/teachers`, {
    method: 'POST',
    body: JSON.stringify({ userId }),
  });
}

export function removeTeacher(
  batchId: string,
  userId: string,
): Promise<void> {
  return apiFetch(`/batches/${batchId}/teachers/${userId}`, {
    method: 'DELETE',
  });
}

export function getRoster(batchId: string): Promise<RosterEntry[]> {
  return apiFetch(`/batches/${batchId}/roster`);
}

/** Admin-only — ENR-08. `studentId` is the Student row id (cuid), not ANA-####. */
export function addLateJoiner(
  batchId: string,
  studentId: string,
): Promise<{
  enrollment: { id: string; status: string };
  generatedPeriodCount?: number;
}> {
  return apiFetch(`/batches/${batchId}/late-joiner`, {
    method: 'POST',
    body: JSON.stringify({ studentId }),
  });
}

/** Admin-only — withdraw an enrollment. */
export function withdrawEnrollment(enrollmentId: string): Promise<Enrollment> {
  return apiFetch(`/enrollments/${enrollmentId}/withdraw`, {
    method: 'POST',
  });
}

export function reinstateEnrollment(enrollmentId: string): Promise<Enrollment> {
  return apiFetch(`/enrollments/${enrollmentId}/reinstate`, {
    method: 'POST',
  });
}

// Self-scoped for a teacher (or an admin who also manages batches) — not in
// doc 06's own endpoint table; added because there was no way at all for a
// teacher to discover which batches they're assigned to.
export function getTaughtBatches(): Promise<BatchWithSeats[]> {
  return apiFetch('/me/taught-batches');
}

export function getAtRiskCount(): Promise<{ count: number }> {
  return apiFetch('/me/taught-batches/at-risk-count');
}

// Payments (doc 06 §7)
export function listPendingPayments(
  page?: number,
  limit?: number,
): Promise<Paginated<PendingPayment>> {
  return apiFetch(`/payments/pending${toQueryString({ page, limit })}`);
}

export function verifyPayment(id: string): Promise<Payment> {
  return apiFetch(`/payments/${id}/verify`, { method: 'POST' });
}

export function rejectPayment(id: string): Promise<Payment> {
  return apiFetch(`/payments/${id}/reject`, { method: 'POST' });
}

export function refundPayment(
  id: string,
  input: { amount: string; reason: string },
): Promise<unknown> {
  return apiFetch(`/payments/${id}/refund`, {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export interface AcademySettings {
  defaultDueDayStart: number;
  defaultDueDayEnd: number;
  penaltyDay: number;
  timezone: 'Asia/Dhaka';
  updatedAt: string;
}

export interface JobStatusItem {
  key: 'penalty' | 'billing' | 'expiry';
  queue: string;
  pattern: string | null;
  timezone: string;
  lastRunAt: string | null;
  lastStatus: 'completed' | 'failed' | 'none';
  nextRunAt: string | null;
}

export function getAcademySettings(): Promise<AcademySettings> {
  return apiFetch('/settings');
}

export function updateAcademySettings(input: {
  defaultDueDayStart: number;
  defaultDueDayEnd: number;
}): Promise<AcademySettings> {
  return apiFetch('/settings', {
    method: 'PATCH',
    body: JSON.stringify(input),
  });
}

export function getJobsStatus(): Promise<{ jobs: JobStatusItem[] }> {
  return apiFetch('/jobs/status');
}

// Admin-only job triggers (api/src/jobs) — same queue path as cron.
export function triggerPenaltySweep(): Promise<{ jobId: string }> {
  return apiFetch('/jobs/penalty-sweep/trigger', { method: 'POST' });
}

export function triggerBillingGeneration(): Promise<{ jobId: string }> {
  return apiFetch('/jobs/billing-generation/trigger', { method: 'POST' });
}

export function triggerGatewayExpiry(): Promise<{ jobId: string }> {
  return apiFetch('/jobs/gateway-expiry/trigger', { method: 'POST' });
}

// Small additive endpoints backing the overview page and the teacher picker.
export function getStudentCount(): Promise<{ count: number }> {
  return apiFetch('/students/count');
}

export function listStudents(params?: {
  page?: number;
  limit?: number;
  q?: string;
  status?: 'active' | 'inactive';
}): Promise<Paginated<StudentListItem>> {
  return apiFetch(
    `/students${toQueryString({
      page: params?.page,
      limit: params?.limit,
      q: params?.q,
      status: params?.status,
    })}`,
  );
}

export function createUser(input: {
  email: string
  password: string
  roles: RoleName[]
  fullName?: string
  phone?: string
  guardianName?: string
  guardianPhone?: string
}): Promise<UserSummary> {
  return apiFetch('/users', {
    method: 'POST',
    body: JSON.stringify(input),
  })
}

export function listUsers(
  role?: string,
  q?: string,
): Promise<UserSummary[]> {
  return apiFetch(`/users${toQueryString({ role, q })}`);
}

export function listUsersPaginated(query: {
  role?: string;
  q?: string;
  page?: number;
  limit?: number;
}): Promise<Paginated<UserSummary>> {
  return apiFetch(`/users/paginated${toQueryString(query)}`);
}

export function verifyUserEmail(userId: string): Promise<UserSummary> {
  return apiFetch(`/users/${userId}/verify-email`, {
    method: 'POST',
  });
}

export function resendUserAccess(
  userId: string,
): Promise<{ mode: 'verification' | 'reset'; message: string }> {
  return apiFetch(`/users/${userId}/resend-access`, {
    method: 'POST',
  });
}

export function assignUserRole(
  userId: string,
  role: RoleName,
): Promise<UserSummary> {
  return apiFetch(`/users/${userId}/roles`, {
    method: 'POST',
    body: JSON.stringify({ role }),
  });
}

export function removeUserRole(
  userId: string,
  role: RoleName,
): Promise<UserSummary> {
  return apiFetch(`/users/${userId}/roles/${role}`, {
    method: 'DELETE',
  });
}

export function getUserDetail(userId: string): Promise<TeacherDetail> {
  return apiFetch(`/users/${userId}`);
}

export function getStudentDetail(studentId: string): Promise<StudentDetail> {
  return apiFetch(`/students/${studentId}`);
}

/** Replace the user's role set with exactly one role. */
export function setUserRole(
  userId: string,
  role: RoleName,
): Promise<SetRoleResult> {
  return apiFetch(`/users/${userId}/roles`, {
    method: 'PUT',
    body: JSON.stringify({ role }),
  });
}

export async function fetchUserAvatarObjectUrl(
  userId: string,
): Promise<string | null> {
  const token = getAccessToken();
  if (!token) return null;
  try {
    const response = await fetch(`${API_BASE_URL}/users/${userId}/avatar`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!response.ok) return null;
    const blob = await response.blob();
    return URL.createObjectURL(blob);
  } catch {
    return null;
  }
}

// Student self-service (doc 06 §5/§6/§7) — every one of these is scoped by
// the API from the token; none takes a client-supplied student id (doc 04 §6).
export function listMyEnrollments(
  page?: number,
  limit?: number,
): Promise<Paginated<EnrollmentWithBatch>> {
  return apiFetch(`/me/enrollments${toQueryString({ page, limit })}`);
}

export function listMyBillingPeriods(
  status?: PeriodStatus,
  page?: number,
  limit?: number,
): Promise<Paginated<BillingPeriodWithContext>> {
  return apiFetch(`/me/billing-periods${toQueryString({ status, page, limit })}`);
}

export function listMyPayments(
  page?: number,
  limit?: number,
): Promise<Paginated<PaymentWithContext>> {
  return apiFetch(`/me/payments${toQueryString({ page, limit })}`);
}

export function payGateway(
  billingPeriodId: string,
  provider: GatewayProvider = 'sslcommerz',
): Promise<{ redirectUrl: string; provider: GatewayProvider }> {
  return apiFetch(`/billing-periods/${billingPeriodId}/pay/gateway`, {
    method: 'POST',
    body: JSON.stringify({ provider }),
  });
}

/** Public — confirms gateway success via provider status API (ENR-06). */
export function confirmGatewayPayment(input: {
  transactionReference: string;
  provider?: GatewayProvider;
  valId?: string;
  trxId?: string;
}): Promise<{ status: string; enrollmentActivated: boolean }> {
  return apiFetch('/payments/gateway/confirm', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

/** Public — mark a cancelled/failed gateway attempt so payment can be retried. */
export function abandonGatewayPayment(
  transactionReference: string,
): Promise<{ status: string }> {
  return apiFetch('/payments/gateway/abandon', {
    method: 'POST',
    body: JSON.stringify({ transactionReference }),
  });
}

export interface PayManualInput {
  amount: string;
  manualMethod?: string;
  transactionReference: string;
  proofUrl: string;
  note?: string;
}

export function payManual(
  billingPeriodId: string,
  input: PayManualInput,
): Promise<Payment> {
  return apiFetch(`/billing-periods/${billingPeriodId}/pay/manual`, {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export interface EnrollResult {
  enrollment: { id: string; status: string };
  firstPeriod: {
    id: string;
    periodMonth: string;
    amountOwed: string;
    dueDate: string;
  };
}

export function enrollInBatch(batchId: string): Promise<EnrollResult> {
  return apiFetch(`/batches/${batchId}/enroll`, { method: 'POST' });
}

export interface Homework {
  id: string;
  batchId: string;
  title: string;
  /** Rich-text HTML. */
  description: string;
  dueDate: string;
  hasPdf: boolean;
  createdAt: string;
}

export type HomeworkWithContext = Homework & {
  batch: { id: string; name: string; course: { title: string } };
};

export interface HomeworkPdfInput {
  mimeType: 'application/pdf' | string;
  data: string;
}

export interface CreateHomeworkInput {
  title: string;
  description: string;
  dueDate: string;
  pdf?: HomeworkPdfInput;
}

export type UpdateHomeworkInput = Partial<CreateHomeworkInput> & {
  clearPdf?: boolean;
};

export function listBatchHomework(batchId: string): Promise<Homework[]> {
  return apiFetch(`/batches/${batchId}/homework`);
}

export function createHomework(
  batchId: string,
  input: CreateHomeworkInput,
): Promise<Homework> {
  return apiFetch(`/batches/${batchId}/homework`, {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export function updateHomework(
  id: string,
  input: UpdateHomeworkInput,
): Promise<Homework> {
  return apiFetch(`/homework/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(input),
  });
}

export function deleteHomework(id: string): Promise<void> {
  return apiFetch(`/homework/${id}`, { method: 'DELETE' });
}

export function homeworkPdfUrl(homeworkId: string): string {
  return `${API_BASE_URL}/homework/${homeworkId}/pdf`;
}

export function listMyHomework(): Promise<HomeworkWithContext[]> {
  return apiFetch('/me/homework');
}

export interface Recording {
  id: string;
  batchId: string;
  title: string;
  youtubeVideoId: string;
  recordedFor: string;
  createdAt: string;
}

export type RecordingWithContext = Recording & {
  batch: Batch & { course: Course };
};

export interface CreateRecordingInput {
  title: string;
  youtubeVideoId: string;
  recordedFor: string;
}

export type UpdateRecordingInput = Partial<CreateRecordingInput>;

export function listBatchRecordings(batchId: string): Promise<Recording[]> {
  return apiFetch(`/batches/${batchId}/recordings`);
}

export function createRecording(
  batchId: string,
  input: CreateRecordingInput,
): Promise<Recording> {
  return apiFetch(`/batches/${batchId}/recordings`, {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export function updateRecording(
  id: string,
  input: UpdateRecordingInput,
): Promise<Recording> {
  return apiFetch(`/recordings/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(input),
  });
}

export function deleteRecording(id: string): Promise<void> {
  return apiFetch(`/recordings/${id}`, { method: 'DELETE' });
}

export function listMyRecordings(): Promise<RecordingWithContext[]> {
  return apiFetch('/me/recordings');
}

// Reporting (doc 06 §11) — revenue, outstanding, enrollment capacity, ledger, audit logs.
// These are admin/teacher read-only endpoints.

export interface RevenueByMonth {
  periodMonth: string
  revenue: string
}

export interface RevenueReport {
  totalRevenue: string
  byMonth: RevenueByMonth[]
}

export interface OutstandingItem {
  billingPeriodId: string
  periodMonth: string
  courseTitle: string
  batchName: string
  amountOutstanding: string
}

export interface OutstandingReport {
  totalOutstanding: string
  dueCount: number
  items: OutstandingItem[]
  meta: PaginationMeta
}

export interface EnrollmentBatchReport {
  batchId: string
  batchName: string
  courseTitle: string
  capacity: number
  filled: number
  pendingCount: number
  seatRemaining: number
  status: string
}

export interface EnrollmentReport {
  batches: EnrollmentBatchReport[]
  totals: { filled: number; pending: number; fullBatches: number }
}

export type LedgerEntryKind = 'payment' | 'refund'

export interface LedgerEntry {
  kind: LedgerEntryKind
  id: string
  createdAt: string
  periodMonth: string
  courseTitle: string
  batchName: string
  amount: string
  status?: string
  method?: PaymentMethod
  transactionReference?: string | null
  refundReason?: string
}

export interface LedgerReport {
  entries: LedgerEntry[]
  meta: PaginationMeta
}

export interface AuditLogEntry {
  id: string
  actorUserId: string | null
  action: string
  targetType: string
  targetId: string
  createdAt: string
  details: unknown | null
}

export function listReportsRevenue(query: {
  from?: string
  to?: string
  batchId?: string
}): Promise<RevenueReport> {
  return apiFetch(
    `/reports/revenue${toQueryString({ from: query.from, to: query.to, batchId: query.batchId })}`,
  )
}

export function listReportsOutstanding(query: {
  from?: string
  to?: string
  batchId?: string
  page?: number
  limit?: number
}): Promise<OutstandingReport> {
  return apiFetch(
    `/reports/outstanding${toQueryString({ from: query.from, to: query.to, batchId: query.batchId, page: query.page, limit: query.limit })}`,
  )
}

export function listReportsEnrollments(query: { batchId?: string }): Promise<EnrollmentReport> {
  return apiFetch(`/reports/enrollments${toQueryString({ batchId: query.batchId })}`)
}

export function listReportsLedger(query: {
  from?: string
  to?: string
  batchId?: string
  page?: number
  limit?: number
}): Promise<LedgerReport> {
  return apiFetch(
    `/reports/ledger${toQueryString({ from: query.from, to: query.to, batchId: query.batchId, page: query.page, limit: query.limit })}`,
  )
}

export function listAuditLogs(query: {
  actorUserId?: string
  action?: string
  targetType?: string
  targetId?: string
  page?: number
  limit?: number
}): Promise<Paginated<AuditLogEntry>> {
  return apiFetch(
    `/audit-logs${toQueryString({
      actorUserId: query.actorUserId,
      action: query.action,
      targetType: query.targetType,
      targetId: query.targetId,
      page: query.page,
      limit: query.limit,
    })}`,
  )
}

/** Admin-only CSV download of the ledger for the selected month range. */
export async function downloadReportsExport(query: {
  from?: string
  to?: string
  batchId?: string
}): Promise<void> {
  const token = getAccessToken()
  const path = `/reports/export${toQueryString({
    from: query.from,
    to: query.to,
    batchId: query.batchId,
  })}`
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  })
  if (!response.ok) {
    const text = await response.text()
    let body: unknown
    try {
      body = text.length > 0 ? JSON.parse(text) : undefined
    } catch {
      body = undefined
    }
    if (body && typeof body === 'object' && body !== null && 'error' in body) {
      throw new ApiError(body as ApiErrorBody)
    }
    throw new Error('Export failed')
  }
  const blob = await response.blob()
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `ledger_${query.from ?? 'from'}_${query.to ?? 'to'}.csv`
  document.body.appendChild(a)
  a.click()
  a.remove()
  URL.revokeObjectURL(url)
}
