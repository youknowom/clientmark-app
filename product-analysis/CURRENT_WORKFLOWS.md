# Clientmark — Current Workflows (As-Built)

> **Companion Visual Tool:** Open [`workflow-studio/index.html`](./workflow-studio/index.html) in any browser to inspect, zoom, drag, edit, rearrange, and export all **10 existing workflow diagrams** interactively (plus 4 proposed future workflows).

This document explains the **actual, currently implemented** end-to-end, user-journey, module-level, and technical data workflows of Clientmark, derived strictly from the source code.

---

## A. Overall Product Workflow (End-to-End)

```
Visitor (/)
  → Tenant Registration (/register) [Free plan + 14-day Trial + Default Roles/Pipeline]
  → AI Onboarding Wizard (Gemini / Archetype) [Creates Depts, Roles, Brand Color]
  → Role Dashboard + SetupGuide
      ├── Organization & Settings (Branches, Users/Invites, Roles, Theme, Site/SMTP, WA Creds)
      ├── Pre-Sales Lead Module (Add / Excel Import → Call/WA → Transfer → Pipeline Board)
      │     └── Manual "Convert" Button (Table view only → pre-fills /add-project)
      ├── Post-Sales Project Module (Phases, Devs, Timeline Posts + Private Files)
      │     └── Branded Client Portal (/project-preview/:portalKey + WhatsApp OTP)
      ├── Dashboards, 4 Excel Reports & WA Chat Log
      └── Subscription & Billing (Usage Quotas → Dodo/Stripe → Expiry Cron → 5-Day Grace)
```

---

## B. User Journey Workflows

### 1. Registration, AI Onboarding & First Workspace
- **Starting Point:** Public landing page (`/`) → clicks Register (`/register`).
- **User Actions:** Submits company name, email, phone, admin username, password.
- **System Response:** `POST /tenant/register` checks global uniqueness, generates slug, assigns `Free` plan + **14-day trial**, seeds 10 permission groups (35 codes), 4 roles (`Admin`, `BDE`, `Telecaller`, `Developer`), admin user, theme, clean `SoftwareSetting`, and `"Default Sales Pipeline"` (5 stages). Returns 7-day JWT and redirects to `/dashboard`.
- **Automatic Wizard Trigger:** `DefaultLayout.js` calls `GET /onboarding/status`. When `!onboardingComplete && leadCount === 0 && projectCount === 0`, `OnboardingWizard` opens automatically.
- **Decision Point:** User completes Industry/Team/Goals (AI-assisted) **or** clicks **Skip**.
  - *AI Path:* `POST /onboarding/ai-recommendation` calls Gemini (or falls back to `INDUSTRY_ARCHETYPES`). User adds/removes departments, removes roles, picks brand color, clicks **Apply** (`POST /onboarding/apply-blueprint`) → creates departments, roles, updates theme color, marks onboarding complete → **full page reload** (`window.location.reload()`).
  - *Skip Path:* `POST /onboarding/skip` → enters dashboard directly.
- **Known Gap:** AI-recommended `blueprint.leadPipeline` stages are silently discarded on apply.
- **Final Outcome:** User lands on `AdminDashboard` with `SetupGuide` checklist card.

### 2. Login, Password Reset & Invitation Acceptance
- **Login Flow:** `/login` → `POST /user/login-by-pass` (accepts `userName`, `mobileNo`, or `email`). 5 failures trigger 15-min lockout. Success sets `token` cookie, redirects to `/dashboard`, opens Socket.IO connection.
- **Forgot Password Flow:** `/forgot-password` → Step 1: Enter email (`POST /user/send-mail-otp`, sends 6-digit OTP via Platform SMTP, 60s cooldown / 3 per hr / 200 per day per tenant) → Step 2: Verify OTP (`POST /user/verify-email-otp`, max 5 tries, returns single-use `resetToken`) → Step 3: Set new password (`min 8 chars`, `POST /user/reset-password`) → increments `tokenVersion`, kills existing Socket.IO sessions → redirects to `/login`.
- **Invitation Acceptance Flow:** Admin opens `InviteUserModal` → `POST /invitation/send` creates 7-day token and returns `inviteLink` *(email send currently fails due to `usePlatformMail` vs `isPlatform` parameter bug — admin must copy the link manually)*. Invitee opens `/accept-invitation?token=...` → `GET /invitation/verify/:token` → fills username/password/phone → `POST /invitation/accept` → activates user, issues 7-day JWT → reloads `/dashboard`.

### 3. Lead Lifecycle (Capture → Outreach → Transfer → Conversion)
- **Starting Point:** `/add-lead` (manual single entry) or `/all-lead` → 3-dot menu → Import `.xls/.xlsx`.
- **Capture Rules:** `checkLeadLimit` enforced. Manual create checks duplicate `mobileNo` per tenant (`409` unless overridden) and attaches default pipeline + `"new"` stage. Bulk import checks batch headroom, skips duplicate check, and skips attaching `pipelineId`/`stageId`.
- **Outreach Options (from Table View `AllLead.jsx`):**
  - *WhatsApp:* Click WhatsApp icon → `WhatsAppModal` (select/create/delete template, max 1,024 chars) → `POST /lead/send-whatsapp` → `waclient.com` HTTP GET → saves to `WhatsappChatModel`.
  - *Calling:* Click Call icon → `CallingModal` opens *(PBX dialer shows "PBX service not active" because `sip` prop isn't passed!)* → rep can still edit lead, pick call disposition (`CONNECTED`, `CALL_BACK`, `NOT_CONNECTED`, `BUSY`, `PENDING`), set `followUpDate`, click `Save & Next Lead`, or `Assign BDE`.
- **Stage Progression (Two Coexisting Paths!):**
  - *Legacy Table Path:* Select checkboxes → `Assign Telecaller` / `Assign BDE` / `Assign Admin` (`AssignmentModal`) → calls `manyAdminToTelecaller` / `manyTelecallerToBde` / `manyBdeToAdmin` → updates uppercase `leadStage` & role fields → **forces automatic `.xlsx` download**.
  - *Dynamic Pipeline Board Path:* Switch toggle to Pipeline Board (`LeadPipelineBoard.jsx`) → click `Advance to <Next Stage>` or dropdown `Move to Stage` → transfer modal → `POST /lead/transfer` → updates `stageId`/`pipelineId`/`assignedTo` + maps back to legacy enums → writes `LeadHistoryModel` & DB notification (no `notification:new` Socket.IO push).
- **Conversion to Project:** Only available in **Table View** (`FaFolderPlus` button). Navigates to `/add-project` pre-filled with client info via `location.state.fromLead`. User must manually fill required phases and save.
- **Final Outcome:** Lead ends in `CLOSED` (`WON`/`LOST`) or spawns a new `Project` record manually.

### 4. Project Delivery, Progress Timeline & Client Portal
- **Starting Point:** `/add-project` (fresh, client autocomplete, or pre-filled from lead).
- **Creation:** User enters project metadata, client details, PM & Developers (strictly filtered to `roleName === 'Developer'`), tech stack, `EstimatedHours` (labeled days), `ProjectCost` (budget), and `PhaseDetails[]`. `POST /project/create-project` checks `checkProjectLimit`, generates `PRJ-000001`, `slug`, `portalKey`, `portalVersion: 1`, writes DB notifications for developers (no live `notification:new` push), emits `project:created`.
- **Execution & Tracking:** `/all-project` → click eye icon → `/project-details` (uses `location.state.projectId`, breaks on browser refresh!).
  - Inline edit project metadata & status (`Created`/`Not assigned`, `Assigned`, `Hold`, `In Progress`, `Testing`, `Client Review`, `Completed`). Only `admin`/`developer` can mark `Completed`. Status changes append to `statusHistory` with `budgetAtChange`.
  - Toggle phase cards (`Not Started` ↔ `Completed`).
  - Click `Add Progress` → `PostModal` → `POST /project/:id/timeline` (rich text + up to 2 attachments via private upload pipeline `/files/<fileId>`) → emits `leaderboard:updated`.
- **Client Portal Sharing:** Admin clicks `Copy Link`, `WhatsApp` (`POST /project/send-link-to-client` via `waclient.com`), or `Regenerate` (`POST /project/regenerate-portal-key` → increments `portalVersion`, invalidating old tokens).
- **External Client View:** Client opens `/project-preview/:portalKey` → `GET /project/lookup-portal` (shows masked phone) → requests 6-digit WhatsApp OTP (requires `whatsappEnabled` plan flag + creds) → verifies OTP → receives 12h Portal JWT → views whitelisted branded project details, phase progress bar, and timeline updates (budgets, emails, and raw phones hidden).

### 5. Billing, Trial Expiry & Grace Window
- **Normal Usage:** `GET /subscription/my-plan` & `GET /subscription/usage` power `BillingPage.jsx` progress bars. Creating users, leads, branches, or projects runs `check*Limit` middleware (`403 limitReached` when full).
- **Upgrade Checkout:** User toggles Monthly/Annual (`Save 17%`) and clicks Upgrade → **Dodo Payments** hosted checkout (`/subscription/dodo/create-checkout-session`, silently mocked if no API key) or **Stripe** plan-change if existing Stripe subscriber → redirect back with `?session_id=...&status=success` → verify endpoint updates `SubscriptionModel` & `TenantModel`.
- **Cancellation:** `POST /subscription/cancel` (currently cancels Stripe only; does not cancel Dodo subscriptions!).
- **Automated Expiry Cron (`00:00` daily):** Checks expired subscriptions / trials:
  - Within `GRACE_DAYS` (`5` days): `status = "past_due"`, `tenant.status = "PastDue"` (full workspace access remains active).
  - Past grace: downgrades to Free plan (`Active`, free limits) — *note: bug queries `plan.name` instead of `planName` and sets `currency: "USD"`. If no Free plan found, sets `Expired` and restricts access to `/billing` only.*

### 6. Organization, RBAC & White-Label Settings
- **Branches:** `/all-branch` → split-screen CRUD (enforces `maxBranches`, blocks delete if users assigned).
- **Users:** `/all-user` → `+ Invite Colleague` or `Add User` (filters out `Admin`, enforces hardcoded `TeleCaller → BDE → Admin` reporting hierarchy, spawns `mailWorker.js` welcome email).
- **Roles:** `/all-role` → edit permission matrix on existing roles only (UI disables creating new roles).
- **Branding & Theme:** `/site-setting` (uploads logo/favicon, saves SMTP & unused `geminiApiKey`, emits `site-setting:updated` to refresh `AppSidebar` live) and `/theme-setting` (5 presets + 4 hex pickers).
- **WhatsApp Config:** `/whatsapp-setting` saves encrypted `waclient.com` `instanceId` and `token`.

---

## C. Module-Level Workflow Summary Table

| Module | Entry Point | Core Actions | Decision Points | Data Written / Updated | Dependencies | Final Outcome |
| --- | --- | --- | --- | --- | --- | --- |
| **Onboarding** | `/register` → `OnboardingWizard` | Answer questionnaire, edit blueprint, apply/skip | `leadCount === 0 && projectCount === 0`; Gemini key available? | `Tenant`, `Subscription`, `WorkspacePreferences`, `Department`, `Role`, `Theme` | `aiSetupService`, `pipelineController` | Configured workspace ready for team |
| **Auth & Invites** | `/login`, `/forgot-password`, `/accept-invitation` | Login, OTP reset, accept invite | Lockout ≥5 fails? OTP valid & <5 tries? Invite unexpired? | `User`, `Otp`, `OtpRateLimit`, `PasswordResetToken`, `Invitation` | `mailService`, `socket.js` | Valid 7d JWT + Socket.IO room |
| **Leads & Pipeline** | `/add-lead`, `/all-lead`, `LeadPipelineBoard` | Create, import, call/WA, assign, transfer, delete | `maxLeads` hit? Duplicate mobile? Table vs Board? `NEW` stage for bulk delete? | `Lead`, `LeadHistory`, `Notification`, `WhatsappChat` | `Pipeline`/`Stage`, `User`, `WhatsappCred` | Qualified/Closed lead or handoff to `/add-project` |
| **WhatsApp** | `WhatsAppModal`, `WhatsappSetting`, `WhatsappchatRecord` | Save creds, manage templates, send msg, view/delete log | Creds configured? Message ≤1,024 chars? Plan allows WA (OTP only)? | `WhatsappCred`, `WhatsappTemplate`, `WhatsappChat` | `waclient.com`, `crypto.js` | Outbound text delivered + audit log saved |
| **Projects & Portal** | `/add-project`, `/all-project`, `/project-details`, `/project-preview/:key` | Create, assign devs, edit status/phases, post timeline, share portal | `maxProjects` hit? Role allows `Completed`? Staff vs OTP client? `portalVersion` match? | `Project`, `Timeline`, `File`, `Notification` | `LocalStorageAdapter`, `whatsappService`, `otpService` | Live client transparency & completed delivery |
| **Dashboards & Reports** | `/dashboard`, `/report-master` | Filter date/branch/status, inspect KPIs, export `.xlsx` | `defaultDashboard` → roleName → permission inference | Read-only (except N+1 timeline fetches) | `Lead`, `Project`, `Timeline`, `User`, `ExcelJS` | Insight metrics & downloadable `.xlsx` |
| **Billing** | `/billing` | View quotas, toggle monthly/annual, checkout, cancel, portal | Provider (Dodo/Stripe/Razorpay)? Mock mode? Expired within 5-day grace? | `Subscription`, `Tenant`, `WebhookEvent` | Dodo/Stripe/Razorpay SDKs, `expiryJob` | Active paid tier or Free downgrade |
| **Copilot Chatbot** | Floating `ChatbotWidget` | Send question, click chip, clear history | `GEMINI_API_KEY` set & reachable? Else 7-topic keyword match | `ChatbotConversation` | Gemini API | General CRM how-to reply |

---

## D. Technical Data Flow (Separate from Business Workflows)

1. **Client Layer (React 18 / Vite):** User interacts with UI view → `axiosClient.js` attaches `Authorization: Bearer <token>` (or `x-portal-token` for external client portal) → `SocketContext` maintains WebSocket with `auth: { token }`.
2. **Edge / Middleware Layer (Express 5):** `helmet` → `cors` → `express.json` (`rawBody` preserved) → `rateLimit` → `authUser` (JWT + DB `User` + `Tenant` + `tokenVersion`) → `tenantMiddleware` (grace/demo/billing rules) → `authAccess` (RBAC permission check) → `usageLimitMiddleware` (plan quota check).
3. **Application Layer:** 14 Routers → 15 Controllers → 16 Services (`crypto`, `mailService`, `whatsappService`, `dodoService`, `stripeService`, `razorpayService`, `aiSetupService`, `otpService`, `portalMessageBuilder`, `fileUploadService`, `fileValidationService`, `lockService`, `realtime`, `LocalStorageAdapter`).
4. **Persistence Layer:** MongoDB (30 Mongoose models) + Local disk (`uploads/<tenantId>/` for private timeline files, `uploads/images/` for legacy logos/favicons).
5. **External Layer:** Dodo Payments, Stripe, Razorpay (disabled), `waclient.com` HTTP API, SMTP servers (Platform + Tenant), Google Gemini REST API.
6. **Outbound Event / Worker Loop:** Controllers call `emitToTenant` (`realtime.js`) → Socket.IO pushes sanitized event payloads to `tenant:<id>` rooms; Cron jobs (`scheduledNotifications`, `expiryJob`) coordinate via MongoDB `locks` collection and emit `notification:new` / update `Tenant`/`Subscription`.

---

## E. Assumptions & Unknowns Explicitly Flagged

- **Unknown (`PBX/SIP`):** `CallingModal.jsx` references `/pbx/create-call-log` and `/pbx/update-call-log` and expects a `sip` object, neither of which exist in this repository. It is unknown whether an external PBX service/branch is planned or deprecated.
- **Unknown (`Demo Environment`):** `seedDemoTenant.js` and `demoResetJob.js` exist but aren't invoked in `server.js`. It is unknown if they are run manually via script in staging/production or left disconnected.
- **Assumption (`Target Market`):** INR pricing, `+91` phone prefixing, and `Asia/Kolkata` cron timezone strongly imply India-first positioning, though landing copy mixes `$` and `₹`.
- **Assumption (`Dodo vs Stripe`):** Router comments and `BillingPage.jsx` default to Dodo Payments, while Stripe has more complete webhook/cancel/proration coverage — suggesting a mid-migration from Stripe/Razorpay to Dodo (or vice versa).
