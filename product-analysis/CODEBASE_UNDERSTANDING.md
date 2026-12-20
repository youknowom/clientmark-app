# Clientmark — Codebase Understanding & Technical Architecture

> **Purpose:** Plain-language, source-verified architectural map of how the existing Clientmark SaaS application actually works — from UI interaction to API, business logic, database, real-time events, background jobs, and external services.

---

## 1. Tech Stack Summary

| Layer | Technologies Used | Notes |
| --- | --- | --- |
| **Frontend** | React 18, Vite 6, React Router 6, Redux 5 (minimal shell state), Context API (`Auth`, `Socket`, `Theme`), CoreUI 5, Bootstrap 5, Tailwind CSS 3, custom `components/ui/*`, Framer Motion + Motion, GSAP, Three.js (landing hero), Chart.js / `react-chartjs-2`, AG Charts, React Quill, `react-phone-input-2`, `country-state-city`, Socket.IO Client, Excel/blob downloads | Heavy UI library overlap (CoreUI + Bootstrap + Tailwind + custom UI + 10 icon packs + both `framer-motion` and `motion`). |
| **Backend** | Node.js (ES Modules), Express 5, Mongoose 9 (MongoDB), Socket.IO 4, JWT (`jsonwebtoken`), `bcrypt`, `multer`, `sharp`, `exceljs`, `nodemailer`, `node-cron`, `helmet`, `express-rate-limit`, `axios` | Clean MVC-ish layout: `routers/` → `controllers/` → `services/` → `models/` + `middlewares/` + `workers/`. |
| **Payments** | Dodo Payments (`dodopayments`, `standardwebhooks`), Stripe (`stripe` API v2026-08-26.dahlia), Razorpay (`razorpay`, disabled via flag) | All 3 SDKs coexist in the same controller (`subscriptionController.js`). |
| **AI** | Google Gemini REST API (`axios`, global `GEMINI_API_KEY`) | Hardcoded candidate models `gemini-3.5-flash-lite`, `gemini-3.6-flash` with deterministic fallbacks. |
| **Messaging** | `waclient.com` HTTP GET API (WhatsApp), Nodemailer SMTP (Platform + per-tenant) | **Not** Meta WhatsApp Cloud API. |
| **Storage** | Local filesystem (`LocalStorageAdapter` under `uploads/`) | Storage adapter comment mentions S3/R2, not implemented. |
| **Testing / Deployment** | Jest + `mongodb-memory-server` + `supertest` (backend), Vercel config (`vercel.json` for frontend SPA rewrites) | `package.json` root only runs frontend build. |

---

## 2. How the Backend Is Wired (`server.js` & `config/app.js`)

### Boot Sequence
1. Loads `.env`, validates encryption key (`crypto.js`) and platform SMTP (`mailService.js`).
2. Connects to MongoDB (`process.env.urlDB`) and runs `seedDatabase()` (drops legacy role indexes and upserts the 4 `DEFAULT_PLANS`). *Server starts listening immediately without awaiting DB connection.*
3. Creates HTTP server + Socket.IO server (10 KB max message size, CORS-gated).
4. Registers Socket.IO auth middleware (`config/socket.js`) and stores the `io` reference in `services/realtime.js`.
5. Starts **2** cron workers:
   - `initScheduledNotifications()` (`workers/scheduledNotifications.js`)
   - `initExpiryCron()` (`workers/expiryJob.js`)
   - *(Note: `initDemoResetCron()` and `seedDemoTenant()` are **NOT** called at startup.)*
6. Listens on `PORT || 8080`.

### Request Pipeline (`config/app.js`)
Every HTTP request passes through:
1. `trust proxy` configuration + `helmet` (CSP currently `reportOnly: true`, reports to `POST /csp-report`).
2. CORS checker (`clientmark.app`, `ALLOWED_ORIGINS`, `FRONTEND_URL`, `DOMAIN_URL`, plus localhost in dev).
3. JSON body parser (`2mb` limit, preserves `req.rawBody` for payment webhook signature verification).
4. Rate limiters: `generalLimiter` (100 req/min/IP globally), `authLimiter` (10 req/15min/IP on login/register/OTP sends).
5. Mounted routers (14 routers, 15 controllers — `whatsappCredController` is mounted inside `projectRouter.js`):

| Prefix | Router | Controller(s) | Core Responsibility |
| --- | --- | --- | --- |
| `/files` | `fileRouter` | `fileController` | Serves private/public uploaded files (timeline images/PDFs) with JWT or portal-token auth |
| `/user` | `userRouter` | `userController` | Login, email OTP reset, users CRUD/export, roles & permissions CRUD, profile, user dropdown |
| `/branch` | `branchRouter` | `branchController` | Multi-branch CRUD + employee counts |
| `/department` | `departmentRouter` | `departmentController` | Department CRUD + member counts *(no dedicated frontend screen yet)* |
| `/invitation` | `invitationRouter` | `invitationController` | Public token verify/accept; protected send/list/revoke *(emails fail due to param mismatch)* |
| `/tenant` | `tenantRouter` | `tenantController` | Public workspace signup (`/register`), read own tenant, update tenant settings/status |
| `/onboarding` | `onboardingRouter` | `onboardingController` | Onboarding status, AI blueprint generation & apply, complete/skip |
| `/subscription` | `subscriptionRouter` | `subscriptionController` | Plans, usage, Dodo/Stripe/Razorpay checkout, webhooks, verify, portal, cancel |
| `/pipeline` | `pipelineRouter` | `pipelineController` | Custom pipelines & stages CRUD, reorder, aggregated lead counts |
| `/lead` | `leadRouter` | `leadController` | Lead CRUD, Excel import/export, duplicate check, dynamic & legacy transfers, reports, WhatsApp send/templates/logs |
| `/project` | `projectRouter` | `projectController`, `whatsappCredController` | Projects CRUD, phases, timeline posts, reports, budget timeline, client portal OTP & read endpoints, WhatsApp creds & link send |
| `/notification` | `notificationRouter` | `notificationController` | Fetch paginated notifications & mark single read |
| `/chatbot` | `chatbotRouter` | `chatbotController` | CRM help assistant chat, history fetch, clear |
| `/software-setting` | `softwareSettingRouter` | `softwareSettingController` | White-label theme colors, logo/favicon, brand name, SMTP, Gemini key |

---

## 3. Multi-Tenancy, Auth & Access Control Model

### Multi-Tenancy Isolation (`tenantMiddleware.js`)
- Every authenticated user belongs to exactly one `tenantId` (always read from the database `UserModel`, never from request body/headers).
- Every business document (`leads`, `projects`, `users`, `roles`, `branches`, `departments`, `pipelines`, `pipeline_stages`, `timelines`, `files`, `notifications`, `themes`, `software_settings`, `whatsapp_*`, `subscriptions`, `invitations`) carries `tenantId`.
- **Tenant Lifecycle Enforcement:**
  - `Suspended` → immediately blocked (`403`).
  - `PastDue` within `GRACE_DAYS` (default `5`) → full CRM access preserved so businesses aren't locked out abruptly.
  - `Cancelled`, `Expired`, or `PastDue` past grace → restricted to `/subscription*`, `/tenant/my-tenant`, and `/user/get-login-user-detail` (`403`, `isBillingRestricted: true`).
  - Demo tenant (`isDemo: true`) → read-only except 4 allowlisted routes (`create-lead`, `update-lead`, `chatbot/message`, `mark-single-read`).

### Authentication Flows
1. **Staff JWT Login (`POST /user/login-by-pass`)**: Matches `userName`, `mobileNo`, or lowercase `email`. 5 failed attempts lock account for 15 minutes. Issues 7-day JWT with `{ userId, role, tenantId, tokenVersion }`.
2. **Session Validation (`validateUserSession`)**: Checks JWT signature, rejects portal tokens (`purpose === "portal"`), verifies user is `Active`, checks `tokenVersion` equality and `iat >= passwordChangedAt`.
   - HTTP `authUser` allows grace-status tenants through so `tenantMiddleware` handles billing restriction.
   - Socket.IO strictly rejects `PastDue`/`Cancelled`/`Expired`/`Suspended` tenants.
3. **Password Reset (Email OTP)**: 6-digit HMAC-hashed OTP (`10 min` TTL, `60s` cooldown, `3/hr/subject`, `5` attempts max, `200/day/tenant` cap) → exchanges for single-use SHA-256 `PasswordResetToken` → resets password, increments `tokenVersion`, disconnects all active sockets.
4. **Client Portal Auth (`portalAuthMiddleware.js`)**:
   - External clients visit `/project-preview/:portalKey` (legacy `slug` lookup gated behind `PORTAL_LEGACY_SLUG_ENABLED`).
   - Sends 6-digit OTP over WhatsApp (requires tenant `whatsappEnabled` plan flag + WhatsApp creds).
   - Issues 12-hour **Portal JWT** (`purpose: "portal"`, `projectId`, `tenantId`, `portalVersion`).
   - Rotating the link increments `portalVersion`, instantly invalidating all prior client portal JWTs (`PORTAL_ROTATED`).
   - Logged-in staff from the same tenant bypass OTP.

### RBAC Model (10 Permission Groups, 35 Codes)
Seeded per tenant at registration (`tenantController.js`) and demo seed (`seedDemoTenant.js`):
- **Dashboard:** `view:dashboard-master`
- **Lead:** `add:lead`, `view:lead-master`, `view:lead`, `update:lead`, `delete:lead`
- **Project:** `add:project`, `view:project-master`, `view:project`
- **Branch:** `add:branch`, `view:branch`, `update:branch`, `delete:branch`
- **Role:** `add:role`, `view:role`, `update:role`, `delete:role`
- **User:** `view:user-master`, `add:user`, `view:user`, `update:user`, `delete:user`
- **Profile:** `view:profile`
- **Settings:** `view:setting-master`, `view:theme-setting`, `update:theme-setting`, `view:site-setting`, `update:site-setting`, `view:whatsapp-setting`
- **Reports:** `view:report-master`, `view:telecaller-lead-report`, `view:bde-lead-report`, `view:lead-status-report`, `view:project-status-report`
- **WhatsApp:** `view:whatsapp-chat-record`

*Notable RBAC nuance:* Roles also store `priority` (unique per tenant), optional `departmentId`, `defaultDashboard` (`admin`, `sales`, `telecalling`, `developer`, `workspace`, `custom`), and `isSystemRole`. However, `RolePermission.jsx` currently disables creating new roles in the UI, and several backend/frontend checks still rely on hardcoded role name strings (`"Admin"`, `"TeleCaller"` vs `"Telecaller"`, `"BDE"`, `"Developer"`).

---

## 4. Database Schema Map (30 MongoDB Models)

### Tenancy, Billing & Onboarding
- **`Tenant`** (`tenants`): Workspace root (`companyName`, `slug`, `status`, `planId`, `isTrialActive`, `trialEndsAt`, `subscriptionEnd`, `gracePeriodStartedAt`, `isDemo`, `settings.{logo, favicon, projectName}`).
- **`Plan`** (`plans`): Global SaaS tiers (`Free`, `Starter`, `Professional`, `Enterprise`), `price`/`yearlyPrice` (INR), `limits.{maxUsers, maxLeads, maxBranches, maxProjects, whatsappEnabled, reportsEnabled, apiAccessEnabled}`, provider price/product IDs.
- **`Subscription`** (`subscriptions`): Links `tenantId → planId`, stores Dodo/Stripe/Razorpay IDs, `billingProvider` (default `"dodo"`), `status` (`trial`/`active`/`past_due`/`cancelled`/`expired`), `cancelAtPeriodEnd`, embedded `paymentHistory[]`.
- **`WorkspacePreferences`** (`workspace_preferences`): 1:1 per tenant onboarding state (`ownerRole`, `teamSize`, `primaryUseCases`, `industry`, `brandColor`, `setupMode`, `appliedBlueprint`, `onboardingComplete`).
- **`WebhookEvent`** (`webhook_events`): Idempotency log for Stripe/Dodo webhooks (`eventId` unique, `status`).

### Organization & Identity
- **`Branch`** (`branches`): Office locations (`branchName`, `branchCode`, `address`).
- **`Department`** (`departments`): Logical teams (`departmentName`, `departmentCode`, `headOfDepartmentId`, `isActive`).
- **`Permission`** (`permissions`): Tenant-scoped catalog of groups and `subPermission[{ subName, code }]`.
- **`Role`** (`roles`): `roleName`, sequential `priority`, `permissions[]`, `departmentId`, `defaultDashboard`.
- **`User`** (`users`): `fullName`, `userName`, `email`, `mobileNo`, `password` (bcrypt), `roleId`, `branchId`, `departmentId`, `reportToId`, `status`, `failedLoginAttempts`, `lockUntil`, `tokenVersion`. *(Note: unique indexes on `userName`/`email`/`mobileNo` are global across all tenants, not per-tenant!)*
- **`Invitation`** (`invitations`): Email invite tokens (`token`, `status`: `PENDING|ACCEPTED|REVOKED|EXPIRED`, `expiresAt`, `roleId`, `departmentId`, `branchId`).
- **`Otp`** / **`OtpRateLimit`** / **`TenantDailyOtp`** / **`PasswordResetToken`**: TTL-indexed OTP verification, cooldown/rate-limit, and password reset token collections.

### CRM & Pipelines
- **`Pipeline`** (`pipelines`): Named sales pipelines (`isDefault`, `isActive`, `createdById`).
- **`Stage`** (`pipeline_stages`): Ordered stages per pipeline (`name`, `slug`, `order`, `category`: `open|in_progress|won|lost`, `color.{bg, tx}`, `allowedAssigneeRoles[]`, `isSystemStage`).
- **`Lead`** (`leads`): Contact & company fields, `serviceRequirement`, `remark`, `leadSource`, `followUpDate`, **dual legacy + dynamic fields** (`leadStage`/`leadStatus`/`callStatus` free-form strings + `pipelineId`/`stageId` refs; `assignedToTelecaller`/`assignedToBDE` + generic `assignedTo`).
- **`LeadHistory`** (`lead_histories`): Transfer/assignment audit trail (`fromStage`, `toStage`, `fromStageId`, `toStageId`, `assignById`, `assignToId`, `remark`).

### Delivery, Files & Client Portal
- **`Project`** (`projects`): `ProjectId` (`PRJ-000001`), client details, `ProjectType`, `ProjectPriority`, `ProjectStatus`, `ProjectCost`, `EstimatedHours`, `TechnologyStack`, `AssignedProjectManagerId`, `AssignedDevelopers[]`, embedded `PhaseDetails[]`, `slug`, `portalKey`, `portalVersion`, embedded `statusHistory[]` (`budgetAtChange`).
- **`Timeline`** (`timelines`): Progress posts per project (`moduleName`, `phase`, `description`, `attachements[]` — typo preserved in schema).
- **`File`** (`files`): Metadata pointing to local disk (`fileId`, `storagePath`, `mimeType`, `size`, `fileCategory`, `isPublic`, `projectId`).

### Comms, AI, Settings & Ops
- **`WhatsappCred`** (`whatsappcreds`): Encrypted `instanceId` and `token` (`waclient.com`).
- **`WhatsappTemplate`** (`whatsapp_templates`): Reusable message templates (`templateName`, `templateText`).
- **`WhatsappChat`** (`whatsapp_chats`): Outbound sent message audit log (`leadId`, `whatsappNo`, `message`, `sentBy`).
- **`Notification`** (`notifications`): Per-user inbox items (`notificationType`, `title`, `message`, `redirectUrl`, `isRead`, `jobName`, `idempotencyKey`, `dedupKey`).
- **`ChatbotConversation`** (`chatbot_conversations`): Persistent chat sessions (`sessionId`, `messages[]`).
- **`Theme`** (`themes`): 4 brand hex colors (`primaryColor`, `secondaryColor`, `backgroundColor`, `textColor`).
- **`SoftwareSetting`** (`software_settings`): Logo, favicon, logo dimensions, `projectName`, tenant SMTP creds (encrypted), encrypted `geminiApiKey` (unused).
- **`Lock`** (`locks`): MongoDB distributed lock with TTL expiry for cron coordination.

---

## 5. Real-Time Architecture & Background Workers

### Socket.IO (`config/socket.js` & `services/realtime.js`)
- Authenticated strictly via `handshake.auth.token` (never query strings).
- Joins `tenant:<tenantId>` and `user:<userId>` rooms; ignores client-to-server events.
- Max `5` concurrent sockets/user (`200` for demo users), re-validates session every `10 min`, disconnects at JWT expiry.
- Emitted server events (payload keys strictly allowlisted): `lead:created`, `lead:updated`, `lead:deleted`, `lead:transferred`, `project:created`, `project:updated`, `project:deleted`, `leaderboard:updated`, `site-setting:updated`, `notification:new`.
- **Important nuance:** `notification:new` is **only** emitted by `scheduledNotifications.js` (quotes/EOD reminders) — business events like lead transfers and project assignments write to MongoDB without pushing `notification:new`. (Frontend `NotificationsPanel` works around this partially by silently refreshing on `project:created` and `lead:transferred`.)

### Background Workers (`workers/*`)
| Worker | Schedule | Status | Exact Action |
| --- | --- | --- | --- |
| `scheduledNotifications.js` | `10:00`, `15:00`, `17:00`, `23:59` (`Asia/Kolkata`) | Active | Sends motivational quotes & EOD reminders to roles matching developer regex or holding `view:project` (accidentally includes Admin & BDE!), deletes them nightly at 11:59 PM. |
| `expiryJob.js` | `00:00` daily (server TZ) | Active | Moves expired subscriptions to `past_due` for `GRACE_DAYS` (5), then downgrades to Free plan (note: writes hardcoded `currency: "USD"` instead of `"INR"` and queries `name` instead of `planName`!). |
| `demoResetJob.js` | `DEMO_RESET_CRON` (default every 6h) | **NOT wired in `server.js`** | Resets demo workspace if idle > 10 min. |
| `mailWorker.js` | Forked child process | Active | Async welcome email sender triggered by `userController.createUser`. |

---

## 6. Frontend Architecture (`frontend/src/`)

### Routing & Shell
- **`App.js`**: Public routes (`/`, `/register`, `/login`, `/forgot-password`, `/accept-invitation`, `/pagenotfound`, `/project-preview/:slug`) + catch-all `*` wrapped in `ProtectedRoute` → `DefaultLayout`.
- **`DefaultLayout.js`**: Renders `AppSidebar`, `AppHeader`, `AppContent`, `AppFooter`, `BottomSidebar` (mobile ≤767px), `ChatbotWidget`, and triggers `OnboardingWizard` automatically if `GET /onboarding/status` says `shouldShowOnboarding: true`.
- **`AppContent.js`**: Wraps every route from `routes.js` in a **second** `ProtectedRoute` + `PermissionRoute` (causes redundant auth profile fetches). Has no `*` 404 fallback inside the shell.
- **`Dashboard.js`**: Smart role router selecting `AdminDashboard`, `BDEDashboard`, `TeleCallerDashboard`, `DeveloperDashboard`, or `RoleWorkspaceDashboard` via `defaultDashboard` → roleName fuzzy match → permission inference.

### End-to-End Request Trace Examples
- **Transferring a Lead on the Pipeline Board:** `LeadPipelineBoard` modal → `POST /lead/transfer` → `authUser` → `tenantMiddleware` → `authAccess("update:lead")` → `transferLeadsCore` (updates `stageId`/`pipelineId`/`assignedTo` + maps slug back to legacy `leadStage` & `assignedToTelecaller`/`BDE`) → inserts `LeadHistory` + `Notification` (no `notification:new` emit) → emits `lead:transferred` to `tenant:<id>` → `AllLead`/`AdminDashboard`/`BDEDashboard`/`TeleCallerDashboard`/`NotificationsPanel` refresh (note: `LeadPipelineBoard` itself does **not** listen to Socket.IO!).
- **Posting a Project Progress Update:** `ProjectDetails` → `PostModal` → `POST /project/:id/timeline` (`multer`, max 2 files) → `processPrivateUpload` (magic-byte check, Sharp re-encode, `LocalStorageAdapter` saves to `uploads/<tenantId>/<uuid>`, inserts `FileModel`) → saves `Timeline` (`attachements: ["/files/<fileId>"]`) → emits `leaderboard:updated` → visible inside both `ProjectDetails` and OTP-gated `ProjectPreview`.

### Known Legacy / Orphaned / Duplicate Files
- `views/sidebarpages/LandingPage.jsx` (1,033-line legacy marketing page with different pricing — unused)
- `views/sidebarpages/UpdateProfile.jsx` (legacy profile form — unused)
- `components/DemoBanner.jsx` (returns `null` — unused)
- `components/AppSidebarNav.js`, `components/LoadingRedirect.js`, `components/AppBreadcrumb.js`, `components/header/AppHeaderDropdown.js`, `components/brand/ClientmarkCopilot.jsx` (unused)
- 11 unused components under `views/landing/` (`FaqSection`, `PricingSection`, `RoiCalculator`, `InteractivePipelineWorkflow`, etc.)
- Legacy lead transfer routes (`manyAdminToTelecaller`, `manyTelecallerToBde`, `manyBdeToAdmin`) still active alongside generic `POST /lead/transfer`.

---

## 7. Notable Technical Debt / Bugs Affecting Product Behavior

*(Strict product impact lens — NOT a security audit.)*

1. **Invitation emails never send:** `invitationController.js` passes `usePlatformMail: true` instead of `isPlatform: true` (and no `tenantId`), so every invite email silently fails; admins must manually copy the link.
2. **`"TeleCaller"` vs `"Telecaller"` casing mismatch:** Default seed creates `"Telecaller"`, while `leadController.js` and `AssignmentModal.jsx` check `"TeleCaller"` — breaking telecaller scoping & reports on new workspaces.
3. **Swapped columns in `TelecallerLeadReport` & `BdeLeadReport`:** Headers show `Total | Pending | Completed` while cells render `totalLeads | completedLeads | pendingLeads`.
4. **`CallingModal` cannot place calls:** `AllLead.jsx` never passes the `sip` prop, and no `/pbx/*` routes exist in the backend.
5. **Sequential N+1 dashboard leaderboard:** `AdminDashboard` and `DeveloperDashboard` loop sequentially over up to 1,000 projects calling `GET /project/:id/timeline` one by one.
6. **`AllProject` date filters ignored:** `fromDate`/`toDate` are passed to Excel export but omitted from `getProjects()`.
7. **`SetupGuide` broken links & branding:** Links to `/settings/whatsapp-setting` and `/settings/site-setting` (404s), drawer header says `"HubSpot Setup Guide"`, and `onOpenWizard` vs `onLaunchWizard` prop mismatch breaks the launch button.
8. **`WhatsAppModal` crashes on template delete:** Renders `<Spinner>` without importing it.
9. **`ProjectPreview` minor mismatches:** Copy says "4-digit code" for a 6-digit OTP; PDF attachments open in an image lightbox; `PhaseDescription` fallback missing; `PostModal` limits file picker to `accept="image/*"`.
10. **Project search overwrites role filter (`projectController.js`):** Non-Admin `filter.$or` gets overwritten when a `search` query is supplied.
11. **Missing `applyWorkspaceBlueprint` pipeline creation:** AI Onboarding recommends custom stages in `blueprint.leadPipeline`, but the backend never creates them.
12. **Billing inconsistencies:** Dodo `verifyDodoSession` doesn't check payment status/ownership; `cancelSubscription` ignores Dodo subscriptions; `expiryJob` creates downgraded Free sub in `"USD"` instead of `"INR"`; `requireBillingAccess` middleware vs `canManageBilling` controller rules conflict.
13. **Demo workspace not wired at startup:** `seedDemoTenant()` and `initDemoResetCron()` are never invoked in `server.js`, and demo lead seeds write `assignedTelecallerId`/`assignedBdeId` (stripped by Mongoose strict mode).
14. **Hard-deleted orphaned files:** `deleteTimelinePost` calls legacy `deleteOldFile` on `/files/<id>`, leaving files orphaned on disk and in `FileModel`.
15. **Empty API lists return HTTP 400** in `getLeads`, `getRoleList`, `exportLead`, `getTelecallerLeadReport`, and `getBdeLeadReport`.
16. **Minor typos/UX bugs:** `handleReset` undefined on `AllLead`/`AllProject` empty states, `LeadStatusReport` exports as `BdeLeadReport.xlsx`, `/lead/get-lead-progess`, `"Craated"` in project export, `attachements` schema typo, `verityEmailOtp` alias.
