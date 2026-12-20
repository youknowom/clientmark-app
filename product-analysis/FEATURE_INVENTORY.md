# Clientmark — Complete Feature Inventory

Every feature below is classified strictly by what exists in the repository right now:
- **✅ Implemented** — Working end-to-end across UI and API.
- **⚠️ Partial / Buggy** — Exists in code, but has a notable defect, missing UI/wiring, or incomplete flow.
- **🔌 Backend Only** — API/model/service exists, with no corresponding frontend UI.
- **🎨 UI Shell / Orphaned** — Frontend component exists without working backend wiring or route.
- **❌ Advertised / Not Built** — Mentioned in marketing copy, README, or schema flags, but absent from execution code.

---

## 1. Public Marketing, Signup & Onboarding

| Feature | Status | Details / Source |
| --- | --- | --- |
| Public Marketing Landing Page | ✅ Implemented | `views/landing/LandingPage.jsx` with Three.js hero, scroll story, onboarding stepper, bento grid, architecture diagram. *(Note: mixes INR & USD copy; 11 sibling landing components are unused.)* |
| Legacy Duplicate Landing Page | 🎨 Orphaned | `views/sidebarpages/LandingPage.jsx` (1,033 lines, conflicting pricing ₹1,499/₹2,999). |
| Self-Serve Tenant Registration | ✅ Implemented | `POST /tenant/register` — creates workspace, slug, 14-day Free trial, 10 permission groups, 4 roles, default pipeline, theme, admin user, auto-login. *(No email verification.)* |
| Interactive Demo Sandbox | ⚠️ Partial / Unwired | `seedDemoTenant.js`, `demoResetJob.js`, and `tenantMiddleware.js` allowlist exist, but neither seeder nor reset cron runs at startup; `DemoBanner.jsx` returns `null`; demo lead assignment field names don't match schema. |
| AI-Assisted Onboarding Wizard | ⚠️ Partial | `OnboardingWizard.jsx` + `POST /onboarding/ai-recommendation` (Gemini or archetype fallback) creates departments, roles, and brand color. **Ignores AI-recommended `leadPipeline` stages.** Manual mode toggle missing. |
| Setup Guide Checklist | ⚠️ Partial / Buggy | `SetupGuide.jsx` inline & header drawer with 6 checklist items. Bugs: header says `"HubSpot Setup Guide"`, hardcoded `portalId`, broken `/settings/*` links, prop mismatch breaks "Launch Questionnaire" button. |

---

## 2. Authentication, Access & Multi-Tenancy

| Feature | Status | Details / Source |
| --- | --- | --- |
| Username / Email / Mobile Login | ✅ Implemented | `POST /user/login-by-pass` with 5-attempt / 15-min lockout and 7-day JWT. |
| Session Revocation (`tokenVersion`) | ✅ Implemented | Password changes/resets and admin deactivation increment `tokenVersion` and disconnect Socket.IO rooms. *(Not checked on `fileController` or `optionalAuthUser`.)* |
| 3-Step Email OTP Password Reset | ✅ Implemented | `ForgotPass.jsx` → HMAC-hashed 6-digit OTP → SHA-256 single-use reset token → resets password & revokes sessions. |
| Staff Workspace Invitations | ⚠️ Partial / Buggy | Invite modal (`InviteUserModal`), token verify, and `AcceptInvitation.jsx` work, **but outbound invite email always fails** (`usePlatformMail` vs `isPlatform` typo). No pending invitations list/revoke UI (backend `GET /invitation/list` & `POST /invitation/revoke` exist!). |
| Multi-Tenant Isolation | ✅ Implemented | Strict DB-derived `tenantId` scoping across all 30 models. *(Global unique indexes on user email/mobile/username prevent same email across two workspaces.)* |
| Multi-Branch Management | ✅ Implemented | `AllBranch.jsx` + `/branch/*` CRUD with employee counts and plan limit enforcement. |
| Department Management | 🔌 Backend Only | `departmentModel.js`, `departmentRouter.js`, `departmentController.js` provide full CRUD; onboarding creates departments and invites assign them, **but no standalone Departments page exists in UI**. |
| User Directory & Excel Export | ✅ Implemented | `AllUser.jsx` + `AddUser.jsx` CRUD, role/branch/date filters, `export-user-list`, welcome email via `mailWorker.js` (no password-setup link). |
| Self-Profile Editor | ✅ Implemented | `UserProfile.jsx` (`PUT /user/update-self-profile`). *(Legacy `UpdateProfile.jsx` is orphaned.)* |
| Role & Permission Matrix (RBAC) | ⚠️ Partial | 10 groups / 35 codes configurable on existing roles in `RolePermission.jsx`. **Creating new roles is disabled in UI**; `updateRole` doesn't refresh/disconnect active user sessions; hardcoded role-name checks still exist. |

---

## 3. Lead Management, Calling & Sales Pipeline

| Feature | Status | Details / Source |
| --- | --- | --- |
| Manual Lead Creation & Editing | ✅ Implemented | `AddLead.jsx` — name, mobile/WhatsApp (`PhoneInput`), email, gender, location (`country-state-city`), business, requirement, remark. Duplicate mobile warning (`409` unless overridden). **No deal value, probability, source, or priority fields in UI.** |
| Excel Lead Import & Sample Template | ⚠️ Partial | `/lead/down-sample` & `/lead/import-lead` (ExcelJS, enforces `maxLeads`). **Skips duplicate check, skips `pipelineId`/`stageId`, gives zero per-row error report**, no CSV column mapper. |
| Lead Export (Excel) | ✅ Implemented | `/lead/export-lead` with active filters. |
| Lead Table View & Smart Filters | ⚠️ Partial | `AllLead.jsx` — search, date range, stage, call status, lead status, expandable rows, pagination limit (`10–1000`). Bugs: `handleReset` undefined on EmptyState; unguarded color lookups; row-click expands even on some buttons. |
| Dynamic Pipelines & Stages | 🔌 Backend Only (UI Read-Only) | `/pipeline/*` supports full create/edit/reorder/delete of custom pipelines & stages. Frontend (`LeadPipelineBoard.jsx`) can only **view & switch** pipelines and transfer leads via modal — **no drag-and-drop and no pipeline/stage builder UI**. |
| Legacy Stage Transfers (Bulk) | ⚠️ Partial | `AssignmentModal.jsx` — Admin→Telecaller, Telecaller→BDE, BDE→Admin. Each triggers an automatic `.xlsx` download instead of inline summary. |
| Dynamic Stage Transfer (`POST /lead/transfer`) | ✅ Implemented | Used by `LeadPipelineBoard` modal; updates `stageId`, `pipelineId`, `assignedTo`, maps legacy uppercase enums, logs `LeadHistoryModel`. *(Board does not listen to Socket.IO for live updates.)* |
| Lead Interaction / Transfer History | ✅ Implemented | `AssignAndProgress.jsx` (`GET /lead/get-lead-progess`, typo in URL). Crashes if accessed without `sessionStorage.editData`. |
| Bulk Lead Delete | ⚠️ Partial | `DELETE /lead/delete-many-lead` silently skips any lead whose `leadStage !== "NEW"`. No soft delete/restore. |
| In-App Calling Modal (SIP/PBX) | 🎨 UI Shell / Broken | `CallingModal.jsx` renders dialer, mute, timer, disposition pills, `followUpDate`, and `Save & Next Lead` queue — **but `AllLead.jsx` never passes the `sip` prop, and no `/pbx/*` backend routes exist**. |
| Follow-Up Date Tracking | ⚠️ Partial | `followUpDate` is stored via `CallingModal` / API, **but no cron job, alert, dashboard queue, or calendar view reminds reps when follow-ups are due/overdue**. |
| Automated Lead Allocation | ❌ Not Built | README claims custom allocation rules; actual code requires manual bulk or single assignment. |
| Deal Value / Win Probability / Quotes | ❌ Not Built | Marketing claims pipeline value & probability; `LeadModel` has zero financial fields. |
| Lead → Project Conversion | ⚠️ Partial (Manual) | Table view row button (`FaFolderPlus`) navigates to `/add-project` pre-filled via `location.state.fromLead`. **No automated 1-click backend endpoint**, and missing from `LeadPipelineBoard`. |

---

## 4. WhatsApp Communication

| Feature | Status | Details / Source |
| --- | --- | --- |
| Per-Tenant WhatsApp Credentials | ✅ Implemented | `WhatsappSetting.jsx` + encrypted storage in `WhatsappCredModel` (`waclient.com` `instanceId` + `token`). No connection test button. |
| Reusable WhatsApp Templates | ⚠️ Partial / Buggy | Create, list, delete templates in `WhatsAppModal.jsx`. **No edit endpoint/UI; deleting crashes due to unimported `<Spinner>`.** |
| Outbound WhatsApp to Lead | ✅ Implemented | `WhatsAppModal.jsx` → `POST /lead/send-whatsapp` (1,024-char limit, preview bubble, logs to `WhatsappChatModel`). **Not gated by `whatsappEnabled` plan flag.** |
| Outbound Portal Link to Client | ✅ Implemented | `ProjectDetails.jsx` → `POST /project/send-link-to-client`. **Not gated by `whatsappEnabled` plan flag.** |
| Outbound Chat History Log | ✅ Implemented | `WhatsappchatRecord.jsx` — searchable, date-filterable outbound audit log, single delete & delete all. |
| Meta WhatsApp Cloud API / Webhooks | ❌ Not Built | Uses `waclient.com` GET API, not Meta Cloud API. |
| Two-Way Inbound Inbox & Read Receipts | ❌ Not Built | Zero inbound webhook routes, no incoming messages, no delivery/read statuses. |

---

## 5. Project Delivery & Client Portal

| Feature | Status | Details / Source |
| --- | --- | --- |
| Project CRUD & Client Autocomplete | ✅ Implemented | `AddProject.jsx`, `AllProject.jsx`, `ProjectDetails.jsx`, debounced `/project/search-clients`. *(Bugs: `AllProject` omits `fromDate`/`toDate` from API query; `ProjectDetails` uses `location.state` instead of URL param; search overwrites non-Admin filter.)* |
| Phase / Milestone Management | ✅ Implemented | Dynamic phase repeater on create, card grid & toggle Completed/Not Started on `ProjectDetails`. *(Phase auto-shows Completed if any timeline post matches it.)* |
| Team Assignment (PM & Developers) | ⚠️ Partial | Multi-select devs & PM. Strictly filters for `r.roleName === 'Developer'`. *(Newly added devs get DB notification, no live Socket.IO push.)* |
| Developer Progress Timeline Posts | ⚠️ Partial / Buggy | `PostModal.jsx` with `ReactQuill` rich text & up to 2 private attachments (`/files/<fileId>`). Bugs: edit button not rendered (dead `handleEditPost`), only author can delete (no Admin override), `accept="image/*"` hides PDFs, deleting post orphans files on disk. |
| Private File Storage & Serving | ✅ Implemented | Magic-byte validation, Sharp image sanitization, `GET /files/:fileId` auth checks. Local disk only (no S3/R2). |
| Public Client Portal Preview | ⚠️ Partial / Buggy | `ProjectPreview.jsx` (`/project-preview/:portalKey`) — branded read-only view, phase progress bar, filtered updates, staff bypass. Protected by WhatsApp OTP gate (requires `whatsappEnabled` plan flag). Bugs: copy says "4-digit" for 6-digit OTP; PDFs open in image lightbox; `PhaseDescription` fallback missing. |
| Regenerate / Rotate Portal Link | ✅ Implemented | `POST /project/regenerate-portal-key` increments `portalVersion`, immediately invalidating old portal JWTs. |
| Project Locking | ❌ Not Built | No lock/freeze mechanism exists. |
| Client Comments / Sign-Off / Approvals | ❌ Not Built | Portal is strictly read-only. |

---

## 6. Dashboards, Reports & Real-Time Alerts

| Feature | Status | Details / Source |
| --- | --- | --- |
| Role-Routed Dashboards | ✅ Implemented | `Dashboard.js` routes to `AdminDashboard`, `BDEDashboard`, `TeleCallerDashboard`, `DeveloperDashboard`, or `RoleWorkspaceDashboard`. |
| Admin Dashboard (Leads + Projects Toggle) | ⚠️ Partial / Buggy | KPI cards, doughnut/bar charts, velocity tables. Bugs: Call Activity Stream hardcoded empty (`[]`), "Converted Leads" KPI vs click filter mismatch, sequential N+1 timeline fetch across up to 1,000 projects. |
| BDE & Telecaller Dashboards | ⚠️ Partial | Nearly identical dashboards; clicking any KPI card navigates unfiltered (`filter: null`). |
| Developer Dashboard | ⚠️ Partial | Project status doughnut, sequential N+1 leaderboard fetch, recent projects. |
| Custom Role Workspace Dashboard | ✅ Implemented | Snapshot counts, dynamic pipeline funnel (if stages exist), authorized modules grid. |
| Telecaller & BDE Lead Reports + Excel | ⚠️ Partial / Buggy | `TelecallerLeadReport.jsx`, `BdeLeadReport.jsx` — **swapped Pending/Completed columns**, `"TeleCaller"` casing bug breaks Telecaller report on new tenants. |
| Lead Status Report + Excel | ⚠️ Partial / Buggy | `LeadStatusReport.jsx` — **exports file named `BdeLeadReport.xlsx`**. |
| Project Status Report & Budget Charts + Excel | ✅ Implemented | `ProjectStatusReport.jsx` — 4 KPI cards, 2 bar charts, status summary table. *(Export typo `"Craated"`.)* |
| Real-Time Socket.IO Updates | ⚠️ Partial | Live refresh across dashboards, `AllLead`, `AllProject`, `AppSidebar`. **Missing on `LeadPipelineBoard`; `notification:new` never fires for lead/project assignments.** |
| Scheduled Developer Notifications | ⚠️ Partial | 10am/3pm motivational quotes & 5pm EOD reminders in `Asia/Kolkata`, auto-deleted 11:59pm. Accidentally targets Admin & BDE too (due to `view:project` permission check). |
| Bell Notifications Panel | ⚠️ Partial | `NotificationsPanel.jsx` — unread badge, single mark-read, sound ping (`msgring.mp3`). No mark-all-read, no delete/clear, no pagination past 15, hardcoded dark theme. |

---

## 7. Settings, White-Labeling, Billing & AI Assistant

| Feature | Status | Details / Source |
| --- | --- | --- |
| Site & Branding Settings (Logo/Favicon/SMTP) | ⚠️ Partial | `SiteSetting.jsx` + dynamic favicon switcher (keeps Clientmark icon on `/`). **No custom domain field.** Saved per-tenant `geminiApiKey` is never read. Legacy `/uploads/images` serving disabled unless env flag set. |
| Theme Color Studio | ✅ Implemented | `ThemeSetting.jsx` — 5 presets, 4 hex pickers, live preview. *(Reset toast names wrong preset.)* |
| Custom Domain / DNS / SSL | ❌ Not Built | Not implemented in backend or frontend. |
| Subscription Plans & Usage Metering | ⚠️ Partial | 4 INR plans (`Free`, `Starter`, `Professional`, `Enterprise`), live usage bars in `BillingPage.jsx`, hard `403` limits on users/leads/branches/projects. **`checkFeatureAccess` for `whatsappEnabled`/`reportsEnabled`/`apiAccessEnabled` is unused on most routes.** |
| Dodo Payments Integration | ⚠️ Partial / Buggy | Primary checkout in `BillingPage.jsx` (with silent mock fallback if no API key). Gaps: `verifyDodoSession` skips status/ownership check; `cancelSubscription` ignores Dodo; Free-plan switch doesn't update DB. |
| Stripe Integration | ✅ Implemented | Most complete provider: checkout, verify, portal, proration plan-change, cancel, 5 webhooks. *(Frontend button still labels portal `"(Stripe Portal)"` even for Dodo tenants.)* |
| Razorpay Integration | 🔌 Disabled by Flag | One-time order API only; returns `404` unless `RAZORPAY_ENABLED === "true"`. |
| Daily Trial/Subscription Expiry Cron | ⚠️ Partial / Buggy | `expiryJob.js` handles 5-day grace → Free downgrade. Bugs: queries `plan.name` instead of `planName`, creates Free sub with `"USD"` instead of `"INR"`. |
| Floating CRM Copilot Chatbot | ✅ Implemented (Limited) | `ChatbotWidget.jsx` — Gemini (global key) or 7-topic keyword fallback. **Pure help/FAQ bot — zero access to live CRM data**; system prompt lists wrong plan names. |
| External API Keys / Webhooks / SSO / Slack | ❌ Not Built | `apiAccessEnabled` flag exists on plans, but zero public API keys, outgoing webhooks, SSO, or Slack integrations exist. |
