# Clientmark — Product Overview

> **Analysis Basis:** Derived strictly from reading the existing codebase (`frontend/`, `backend/`, configs, seeders, and marketing pages) as of December 2026. No assumptions have been invented beyond what is verifiable in the repository. Uncertainties and marketing-vs-reality discrepancies are explicitly labeled.

---

## 1. Executive Summary

**Clientmark** is a multi-tenant, white-labelable **Lead Management CRM + Project Delivery & Client Progress Portal SaaS** built primarily for service businesses and digital agencies.

Its core promise is **"the connected agency instrument"** — unifying the two halves of a project-based business that usually live in disconnected tools:

1. **Pre-Sales (CRM & Lead Pipeline):** Capture inquiries, import spreadsheets, assign leads across telecallers and BDEs (Business Development Executives), communicate via WhatsApp and calls, track follow-ups, and push deals through pipeline stages.
2. **Post-Sales (Project Delivery & Client Portal):** Set up delivered projects with phases/milestones, assign developers, post progress updates with attachments, and share a tokenized, OTP-gated live progress portal so clients can stop asking *"where are we on my project?"*.

Wrapped around those two engines is a multi-tenant SaaS foundation: tenant signup with 14-day trials, AI-assisted onboarding, role-based access control (RBAC), multi-branch/department structure, custom branding/white-labeling, Excel reporting, real-time Socket.IO updates, and multi-provider subscription billing (Dodo Payments primary, Stripe integrated, Razorpay behind a feature flag).

---

## 2. What Problem Does Clientmark Solve?

Service agencies, IT development shops, marketing studios, and consulting firms typically run on a brittle stack:
- A spreadsheet or basic CRM for incoming leads and telecaller calls
- Personal WhatsApp accounts for client outreach (leaving zero team-wide visibility)
- A separate project tracker (Trello/Jira/Notion) for delivery teams
- Manual WhatsApp/email status updates every Friday when clients ask for progress

**Clientmark collapses this fragmentation into one workspace:**
- Sales teams manage inquiries, calls, and WhatsApp outreach from a single record with audit history.
- Project managers and developers track phase-based delivery and post visual progress updates inside the same platform.
- Clients get a branded, self-service tracking URL secured by WhatsApp OTP so status visibility is continuous without exposing internal budgets, margins, or developer notes.

---

## 3. Target Audience & Ideal Customer Profile (ICP)

Based on the onboarding archetypes (`aiSetupService.js`), seeded demo data (`seedDemoTenant.js`), pricing currency (`INR`), phone formatting (`+91` default for 10-digit numbers), and role hierarchy (`Telecaller → BDE → Admin → Developer`):

### Primary Target Audience
- **Small-to-Midsize Digital Agencies & IT Services Firms** (3–50 employees), especially India-based or INR-billed service agencies running outbound/inbound telecalling + sales closing + milestone-based client delivery.

### Secondary Audiences (Built-In Onboarding Archetypes)
- **Digital Marketing / SEO Agencies**
- **Real Estate & Construction Firms** (high-touch inquiry-to-handover workflows)
- **Financial Services & Consulting Teams**
- *(Other selectable onboarding industries use generic fallback archetypes: E-Commerce, Healthcare, Education, Logistics, etc.)*

> **Observation / Assumption:** Because `DEFAULT_PLANS` are priced in **INR** (₹0 / ₹999 / ₹2,499 / ₹4,999), scheduled notifications run in **`Asia/Kolkata`**, and `whatsappService.js` prepends `91` to 10-digit numbers, the product is currently optimized for the Indian market — even though some landing page copy mixes `$` and `₹` and Dodo/Stripe support international billing.

---

## 4. User Personas (Primary & Secondary)

| User Type | Primary Responsibilities in Clientmark | Key Screens Used | Current Fit |
| --- | --- | --- | --- |
| **Workspace Owner / Admin** | Sets up workspace, manages branches/users/roles, configures branding & WhatsApp, oversees sales & delivery KPIs, exports reports, manages billing | `AdminDashboard`, `AllLead`, `AllProject`, `AllUser`, `RolePermission`, `AllBranch`, `SiteSetting`, `ThemeSetting`, `WhatsappSetting`, `BillingPage`, Reports | Strong core oversight, though role creation is locked and Department UI is missing. |
| **Telecaller (SDR / Inside Sales)** | Works assigned `NEW` / `TELECALLING` leads, places calls, records call dispositions & follow-up dates, sends WhatsApp templates, hands qualified leads to BDEs | `TeleCallerDashboard`, `AllLead`, `CallingModal`, `WhatsAppModal`, `LeadTab`, `TelecallerLeadReport` | **Partially broken today:** CallingModal lacks active SIP/PBX prop, `TeleCaller`/`Telecaller` casing mismatch breaks scoping & reports. |
| **BDE (Business Development Executive / Closer)** | Receives qualified leads from telecallers, negotiates scope, closes deals (`WON`/`LOST`), hands closed deals to delivery | `BDEDashboard`, `AllLead`, `LeadPipelineBoard`, `AssignAndProgress`, `AddProject`, `BdeLeadReport` | Missing deal value, probability, quote tracking, and automated handover. |
| **Developer / Delivery Specialist** | Views assigned projects, posts milestone/phase progress updates with images/PDFs, toggles phase completion, marks projects `Completed` | `DeveloperDashboard`, `AllProject`, `ProjectDetails`, `PostModal`, `ProjectStatusReport` | Good timeline & phase visibility; lacks task-level checklists, time tracking, and real-time assignment pushes. |
| **Custom Role Member** *(e.g., Ops, Support, Account Manager)* | Lands on `RoleWorkspaceDashboard` with permission-gated quick actions and pipeline snapshot | `RoleWorkspaceDashboard`, permitted sub-modules | Intended by architecture, but UI disables creating new roles in `RolePermission.jsx`. |
| **External Client (End Customer)** | Views branded, read-only project status, phase progress bar, and developer updates via shared portal link + WhatsApp OTP | `ProjectPreview` (`/project-preview/:slug`) | Clean visual experience; lacks commenting, milestone approval, notifications, or invoice views. |

---

## 5. Value Proposition & Competitive Positioning

| Differentiator | How Clientmark Delivers It Today | Reality Check (Code vs Marketing) |
| --- | --- | --- |
| **Unified CRM → Delivery Bridge** | Won leads can be passed into `/add-project` pre-filled with client contact info (`AllLead` table view). | Manual bridge only (not automated 1-click creation, not on Pipeline Board). |
| **Branded Client Progress Portal** | Tokenized public URL (`/project-preview/:portalKey`) with tenant logo/colors, phase progress, timeline updates, and WhatsApp OTP verification. | Real and genuinely differentiating — strongest unique feature in the product! |
| **WhatsApp-First Outreach** | Built-in template manager, 1-click outbound send from lead rows, client portal link dispatch, and searchable chat audit log. | Uses third-party `waclient.com` HTTP GET API (outbound only), **not** Meta's official WhatsApp Cloud API with two-way webhooks. |
| **AI-Assisted Workspace Setup** | Onboarding questionnaire calls Gemini (with archetype fallback) to recommend departments, roles, brand color, and modules. | Real and working; custom pipeline recommendations from AI are currently ignored during blueprint apply. |
| **Multi-Tenant White-Label SaaS** | Per-tenant data isolation, dynamic favicon/logo/brand colors, tenant-scoped SMTP, custom slug, built-in plan limits & billing. | Custom domain/DNS/SSL management is **not** implemented yet despite copy referencing it. |

### Likely Competitors / Alternatives Replaced
- **Basic CRMs + Spreadsheets** (Zoho Bigin, HubSpot Free, Google Sheets) — lack a native client-facing delivery portal.
- **Project Management Tools** (ClickUp, Asana, Trello, Basecamp) — lack telecalling queues, WhatsApp outreach, and BDE lead pipelines.
- **WhatsApp CRMs** (Wati, AiSensy, Interakt) — lack post-sale project delivery and phase tracking.
- **Agency Portals** (Copilot/Assembly, SuiteDash, SPP) — Clientmark differentiates by combining Indian-market telecaller/BDE lead operations with a lightweight client delivery portal.

---

## 6. Product Module Map

Clientmark is organized into **10 core modules**:

1. **Public Marketing & Acquisition** — Landing page (`/`), tenant registration (`/register`), demo sandbox concept (code present, not wired at startup).
2. **Authentication, Access & Tenancy** — Login, 3-step email OTP password reset, staff invitations, JWT session revocation (`tokenVersion`), tenant status & grace-period enforcement.
3. **Onboarding & Setup Guide** — AI-assisted `OnboardingWizard` (industry/team/goals → blueprint) and persistent `SetupGuide` checklist drawer/card.
4. **Sales Lead Management & Pipeline** — Lead CRUD, duplicate detection, Excel import/export, role-scoped table view, Pipeline Board (`LeadPipelineBoard`), Calling Modal, legacy & dynamic stage transfers, interaction history (`LeadHistoryModel`).
5. **WhatsApp Communication** — Third-party `waclient.com` credential vault (encrypted), message templates, outbound send from leads & projects, outbound chat log (`WhatsappchatRecord`).
6. **Project Delivery & Client Portal** — Project CRUD, client autocomplete, phase/milestone tracking, developer assignment, rich-text timeline posts with private file attachments, budget timeline, and OTP-gated public `ProjectPreview`.
7. **Dashboards & Analytics Reports** — Role-routed dashboards (`Admin`, `BDE`, `Telecaller`, `Developer`, `RoleWorkspace`), 4 Excel-exportable reports (`TelecallerLeadReport`, `BdeLeadReport`, `LeadStatusReport`, `ProjectStatusReport`), plus `WhatsappchatRecord`.
8. **Organization & RBAC** — Multi-branch management, department API (no standalone UI), user directory & invitations, Role & Permission matrix (10 groups, 35 atomic codes).
9. **Workspace Settings & White-Labeling** — Site/brand settings (logo, favicon, SMTP, Gemini key field), theme color studio (5 presets + live preview), dynamic favicon engine.
10. **Subscription, Usage Metering & Billing** — 4 plans (`Free`, `Starter`, `Professional`, `Enterprise`), hard usage limits (users, leads, branches, projects), Dodo Payments (primary), Stripe (complete), Razorpay (flagged off), daily expiry/grace cron.
11. **Real-Time Events, Notifications & Help Copilot** — Socket.IO tenant/user rooms, bell notification dropdown, scheduled developer quote/EOD crons, and floating `ChatbotWidget` (CRM usage guide).

---

## 7. High-Level Business Workflows

1. **Tenant Acquisition & Launch:** Visitor lands on `/` → Registers workspace (`/register`, gets Free plan + 14-day trial + default roles/pipeline) → Completes AI Onboarding Wizard → Lands on Admin Dashboard with Setup Guide.
2. **Team Provisioning:** Admin creates Branches → Invites staff via `InviteUserModal` (copies invite link due to email bug) or creates user directly → Staff sets password & logs in → Routed to role-specific dashboard.
3. **Lead-to-Deal Workflow:** Lead enters manually or via Excel import → Assigned to Telecaller → Call/WhatsApp outreach & follow-up date logging → Transferred to BDE → Negotiated & marked Won/Lost → Optionally converted manually to a Project via `/add-project`.
4. **Deal-to-Delivery & Client Transparency:** Project created with Phases & Budget → Developers assigned → Developers post progress updates with images/PDFs → Phases toggled Completed → Client receives portal link via WhatsApp → Client verifies via WhatsApp OTP → Views live progress timeline.
5. **Monetization & Lifecycle:** Tenant operates within plan quotas → Hits user/lead/branch/project limit (`403 limitReached`) → Upgrades via `/billing` (Dodo/Stripe) → Webhook activates subscription → If unpaid past end date, 5-day grace window (`PastDue`) → Auto-downgrades to Free plan.

---

## 8. Product Truth vs Marketing Claims (Key Reality Gaps)

To avoid building strategy on outdated docs or aspirational landing copy, the following major discrepancies were verified directly in source code:

| Area | Claimed in README / Landing / UI Copy | Actual Verified Implementation |
| --- | --- | --- |
| **WhatsApp API** | "Official WhatsApp Cloud API", two-way webhooks, verified read receipts | Third-party `waclient.com` HTTP GET API, **outbound only**, no webhooks, no inbound messages, no read receipts. |
| **Deal → Project Conversion** | "1-click" / "automatically instantiates milestone board & client portal" | Manual button in `AllLead` **table view only** that pre-fills `/add-project`; user must still enter phases and submit. |
| **Pipeline Builder & Kanban** | Drag-and-drop Kanban & custom pipeline builder | Backend supports custom pipelines/stages, **frontend has no UI to create/edit/reorder pipelines or drag-and-drop cards**. |
| **Deal Value & Revenue** | Pipeline deal value, win probability, ROI valuation | Leads have **no value, currency, probability, or deal size field**. Only `ProjectCost` exists after project creation. |
| **In-App Calling (PBX/SIP)** | In-app calling modal with call timer & call logs | `CallingModal` UI exists, **but no SIP instance is passed from `AllLead.jsx`**, and no `/pbx/*` backend routes exist in this repo. |
| **Pricing & Billing Provider** | Landing claims "Verified Stripe Database Plans"; orphaned landing lists different prices (₹1,499/₹2,999) | Seeded DB plans are ₹0 / ₹999 / ₹2,499 / ₹4,999. Primary frontend checkout is **Dodo Payments**, while Stripe is also wired and Razorpay is disabled. |
| **Custom Roles & Departments** | Fully dynamic RBAC & departments | Backend supports both; frontend **disables creating new roles** and has **no Departments page**. |
| **Client Portal Friction** | "Zero password friction" | Link uses unguessable `portalKey`, **but non-logged-in clients must complete a 6-digit WhatsApp OTP check** (UI copy mistakenly says "4-digit"). |
| **AI & API Access** | Per-tenant Gemini key, API Access tier feature | Per-tenant `geminiApiKey` is saved in DB but **never read**. `apiAccessEnabled` plan flag exists, **but no external API key/webhook system exists**. |
| **Custom Domains / SSO / Slack** | Mentioned in landing copy / feature lists | **Not implemented** in backend or frontend. |
