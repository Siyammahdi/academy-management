# 10 — Current State

**Purpose:** an honest inventory of what exists, what's tested, what's verified, and what's known-broken or unverified. This is the map for anyone building on top of the system.

**Product scope reminder:** This is **not** a learning platform. Classes run on Telegram and Zoom. The website has two jobs: **take payment** and **keep student records**.

---

## 1. Status legend

| Mark | Meaning |
|---|---|
| ✅ Built + tested | Implemented, has automated tests, behaviour verified |
| 🟡 Built, thin coverage | Implemented, compiles, limited automated tests |
| 🌐 Needs live browser/sandbox check | Backend contract verified; needs manual click-through or live SSLCommerz sandbox round-trip |
| ⛔ Out of scope / hidden | Hidden from navigation and UI (or not built) |
| ⚠️ Known issue | A defect or risk that needs attention before production |

---

## 2. Backend modules

| Module | State | Notes |
|---|---|---|
| Auth | ✅ | Register with email OTP, login, JWT + refresh rotation (SHA-256 hashed), argon2 passwords, password reset |
| Profile | 🟡 | `GET/PATCH /me/profile`, password change; UI trimmed to name, phone, email, and guardian name/phone (students) |
| Users / Roles | ✅ | `GET /users`, `GET /users/paginated`, `POST /users` (name/phone/email/role), `POST /users/:id/verify-email` (admin override), `POST /users/:id/resend-access` (verification code or password reset link), role assign/remove/replace |
| Students | ✅ | Paginated directory + `GET /students/:id` detail (billing + humanized audit logs) |
| Courses | ✅ | CRUD, archive, template default fees, optional marketing fields & descriptive `parts` (inert for billing) |
| Batches | ✅ | CRUD with optional fee/discount/window/due-day overrides (Advanced), template defaults from Course & AcademySettings, **date-derived status** (`upcoming` / `enrolling` / `running`), manual `completed` confirmation only |
| Settings | ✅ | `AcademySettings` singleton (`GET /settings`, admin `PATCH /settings`) for default due window; penalty day derived as `dueDayEnd + 1` (00:00 Asia/Dhaka) |
| Enrollment | ✅ | Self-enroll, **auto-calculated late joiner due periods** from batch start month through current Dhaka month, withdrawal, reinstate; concurrency-safe capacity (`FOR UPDATE` + Serializable + retry); Active + Pending both hold seats |
| Billing | ✅ | Period generation, amount-derived status, `/me/billing-periods` |
| Payments | ✅ | SSLCommerz (primary online) + manual payment (fallback with method, amount, transaction reference, proof URL, optional note). Verify/reject/refund/expiry. Reject never modifies `amountPaid`. |
| Gateway (SSLCommerz) | 🟡 🌐 | **SSLCommerz only** (PayStation removed from registry, DTOs, and UI). Needs one live sandbox round-trip with configured env credentials and public IPN URL (H-01). |
| Guest payments | ✅ | `POST /guest/lookup` & guest pay endpoints, **rate-limited (10 req/min/IP via ThrottlerGuard)**; exposes only student name and outstanding dues (GST-05) |
| Jobs (BullMQ) | ✅ | Monthly billing generation, penalty sweep (aligned with `AcademySettings.defaultDueDayEnd + 1`), gateway expiry; `GET /jobs/status` reports schedule, last run, next run; manual triggers retained as emergency actions |
| Audit | ✅ | Append-only; raw action/target keys humanized in UI via `web/lib/audit-labels.ts` |
| Homework / Recordings / Class links | ⛔ | Backend tables/modules kept on disk to avoid risky removal, but **hidden from all navigation and UI** (routes redirect to portal homes) |

---

## 3. Frontend

| Area | State |
|---|---|
| Design tokens (`globals.css`) | ✅ Purple palette, type, spacing per doc 09 |
| Modals / Dialogs | ✅ Generous sizing (`max-w-2xl`), internal custom scroll area, sticky header and footer actions |
| Auth pages | ✅ Demo quick-fill login removed; logout navigates cleanly to `/login` (`router.replace('/login')` + refresh) in every role |
| Public: landing page | ✅ Hero always visible even if GSAP never runs; respects `prefers-reduced-motion`; duplicate marquee, repeated rule sections, and hardcoded "Two programs" copy removed; live stats hidden when 0 open batches; batch prices shown as single source of truth |
| Public: course details (`/courses/[slug]`) | ✅ Shows active batch fee (including entry discount) and derived batch status |
| Public: guest payment (`/pay`) | ✅ SSLCommerz primary, manual fallback (method, ref, proof URL, note), rate-limit error message |
| Admin console | ✅ Paginated Students & Accounts/Roles; create Student/Teacher/Admin with explicit role choice (no Teacher default); admin email verify & resend access; simplified Batch Form with live timing summary & warnings + Advanced overrides; Settings page with due window, derived penalty day, job last/next run; humanized audit labels; no duplicate quick-action grids |
| Teacher console | ✅ Assigned batches, roster, and pending payment verification only; standalone Class Links, Homework, Recordings, and Teacher Students pages hidden/redirected |
| Student portal | ✅ Pending enrollments clearly labeled **Pending** (never Active); SSLCommerz primary + manual fallback payment modal; Homework, Recordings, Classroom hidden/redirected |
| Timezone consistency | ✅ All date/time display and form inputs use `Asia/Dhaka` helpers in `web/lib/format.ts` |

---

## 4. Cleanup / pre-launch checklist

Test/seed data has **not** been deleted. Run the read-only inventory script first:

```bash
cd api
node scripts/cleanup-test-data.mjs
node scripts/cleanup-test-data.mjs --help
```

---

## 5. Known gaps remaining

1. **Live SSLCommerz sandbox round-trip (H-01)** — requires sandbox credentials and a reachable public IPN URL (tunnel or staging host) to prove the real callback signature and settlement end-to-end.
2. **Browser visual/mobile click-through (H-03)** — automated typecheck, lint, unit tests, and production builds pass; manual mobile viewport review (home, login, student dashboard, payment dialog, admin batch form) should still be performed before launch.
3. **Auth cookies (`H-02`)** — tokens are still stored in client-readable cookies; moving to `httpOnly` server-set cookies remains recommended before real-money launch.
4. **3 pre-existing stale unit specs** (`recordings.service.spec.ts`, `homework.service.spec.ts`, `auth.service.spec.ts`) have outdated mock assertions from prior commits and were outside the core billing/enrollment changes.
5. **Proof file uploads** — no object storage is configured in this repo, so manual payments continue to accept validated `https://` proof URLs.
6. **Next 16 `middleware.ts` deprecation warning** — functional today; migrate to `proxy.ts` when convenient.
