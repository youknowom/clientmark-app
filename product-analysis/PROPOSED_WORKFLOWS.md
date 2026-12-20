# Clientmark — Proposed Future Workflows

> **Companion Visual Tool:** Open [`workflow-studio/index.html`](./workflow-studio/index.html) and select the **`PROPOSED`** section (Diagrams 11–14) to inspect, drag, edit, and export these future-state workflows visually. Proposed nodes are visually distinct (`NEW` / `CHANGED` badges and emerald/violet styling) from as-built workflows.

This document details **4 high-impact future-state workflows** covering Clientmark's most valuable roadmap recommendations, explicitly contrasting **Current vs Proposed** behavior and explaining how each integrates into existing modules.

---

## Proposed Workflow 1 — Automated Deal-Won → Project Kickoff Engine

### Goal
Turn Clientmark's headline promise (*"When a deal closes, it launches the project & client portal"*) into a real, atomic, 1-click workflow connecting `Lead`, `Project`, `ProjectTemplate`, `Notification`, and `WhatsApp`.

### How It Works
1. **Trigger:** A BDE or Admin drags a lead card into the **`Closed Won`** stage on `LeadPipelineBoard` (or clicks **Convert to Project** inside the unified Lead Drawer / Table view).
2. **Kickoff Modal (Smart Defaults):** Modal opens pre-populated with Client Name, Phone, Email, Business, Service Requirement, and `dealValue` → pre-filled as `ProjectCost`. User picks:
   - **Project Template** *(e.g., "Website Redesign — 5 Phases", "Monthly SEO Retainer")*
   - **Start Date** (auto-calculates Phase start/end dates from template durations!)
   - **Assigned PM & Delivery Team** (filtered by capability/department, not hardcoded `"Developer"` string)
   - Toggle: **Send Client Portal Welcome Link via WhatsApp** (on/off)
3. **Atomic Backend Action (`POST /lead/:id/convert-to-project`):**
   - Verifies `checkProjectLimit` & prevents duplicate conversion (unless user chooses "Create additional project").
   - Creates `Project` with phases, `PRJ-xxxxxx`, `portalKey`, `portalVersion: 1`, and **`sourceLeadId: lead._id`**.
   - Updates `Lead` with **`convertedProjectId: project._id`**, logs `LeadHistory` entry.
   - Emits `project:created` AND **`notification:new`** directly to assigned PM & Developers via `realtime.js`.
   - If toggled, sends branded welcome portal message via WhatsApp adapter (using tenant's configured provider).
4. **Outcome:** Instant toast with **"Open Project (`/projects/:id`)"** and **"Preview Client Portal"** buttons.

### Current vs Proposed Comparison

| Aspect | Current Workflow | Proposed Workflow | What Changes for the User |
| --- | --- | --- | --- |
| **Entry Point** | Table view row button only (`AllLead`) | Any Won drag/drop on Board, Lead Drawer, or Table | Works directly where BDEs close deals |
| **Phase Setup** | Manually re-type every phase from scratch | Select reusable `ProjectTemplate`; dates auto-calculate | Cuts kickoff from ~10 min to ~20 sec |
| **Deal Value Carryover** | None (leads lack value field) | `lead.dealValue` flows to `project.ProjectCost` | Zero double data entry |
| **Data Link & ROI** | Zero link between Lead and Project | Bidirectional `sourceLeadId ↔ convertedProjectId` | Enables true Source → Revenue ROI reports |
| **Team Alert** | DB notification only (no live Socket push) | Instant Socket.IO `notification:new` + sound/toast | Devs know immediately upon deal close |
| **Client Welcome** | User opens `ProjectDetails` separately & clicks WhatsApp | Optional auto-send right in kickoff confirmation | Client gets live tracking link in < 60 sec |

---

## Proposed Workflow 2 — Smart Follow-Up Cadence & Live Notification Hub

### Goal
Ensure **zero dropped callbacks or silent deals** by turning `followUpDate` and stage age into an automated, timezone-aware reminder and escalation engine.

### How It Works
1. **Trigger:** Rep logs a call outcome (`CALL_BACK`, `CONNECTED`) or edits a lead and sets `followUpDate` (or lead enters a stage with a configured SLA timer, e.g., `NEW` max 2h untouched).
2. **Persistence & Indexing:** `Lead` stores `followUpDate`, `lastContactedAt`, `stageEnteredAt`. A lightweight `FollowUpTask` (or scheduled trigger record) queues reminders in the **tenant's configured timezone** (not hardcoded `Asia/Kolkata`).
3. **Background Scheduler (`followUpReminderJob.js`, runs every 5 min under distributed lock):**
   - Sends **"Due in 15 min"** alert to assigned rep.
   - Marks missed items **`OVERDUE`** → pushes live Socket.IO `notification:new`, updates **"My Day"** dashboard widget badge.
   - If untouched past SLA threshold (e.g., 2h for `NEW`, 5d for `SALES`), escalates notification to the rep's **`reportToId` manager** / Admin.
4. **Rep Resolution:** Rep clicks notification → opens unified Lead Drawer → calls or sends WhatsApp (optional AI draft) → logs outcome → auto-prompts next follow-up date (or closes deal).
5. **User Control:** Every user controls notification preferences in Profile/Settings (mute motivational quotes, toggle sound, email digest vs in-app only).

### Current vs Proposed Comparison

| Aspect | Current Workflow | Proposed Workflow | What Changes for the User |
| --- | --- | --- | --- |
| **Follow-Up Alerts** | None — `followUpDate` is purely passive text | Automated 15m-before + overdue + SLA escalation | Zero missed callbacks |
| **Live Push Events** | `notification:new` fires ONLY for quotes/EOD reminders | Fires for assignments, transfers, follow-ups, client views | Bell updates instantly without refresh |
| **Timezone** | Hardcoded `Asia/Kolkata` | Tenant-configurable timezone | Accurate reminders for non-IST teams |
| **Dashboard Queue** | No "My Day" focus queue | Dedicated *Today's Follow-Ups / Overdue / Stale Deals* card | Reps open app knowing exactly who to call next |
| **Noise Control** | Quotes sent to Admins & BDEs; no opt-out; no Mark All Read | Role-appropriate alerts, mute toggles, Mark All Read | Higher trust in notifications (less alert fatigue) |

---

## Proposed Workflow 3 — Drag-and-Drop Pipeline Builder & Two-Way WhatsApp Inbox

### Goal
Replace fragmented, legacy, click-modal workflows with a **customizable visual sales pipeline** and **real two-way WhatsApp messaging** inside Clientmark.

### How It Works
1. **Visual Pipeline Builder (Settings / Pipeline Gear Icon):**
   - Admin clicks **Edit Pipeline** (or creates a second pipeline, e.g., *"Retainer Upsells"*).
   - Adds, renames, recolors, reorders stages via drag-and-drop; sets `category` (`open` / `in_progress` / `won` / `lost`), `allowedAssigneeRoles`, and optional **SLA hours**.
   - Onboarding AI Blueprint now **automatically creates** these stages instead of ignoring them.
2. **Kanban Board Execution (`LeadPipelineBoard`):**
   - Real `@dnd-kit` drag-and-drop between columns with live Socket.IO sync across teammates.
   - Column headers show **lead count + total ₹/$ deal value + weighted forecast**.
   - Filters bar (Search, Assignee, Source, Date, Follow-up status) + quick WhatsApp & Convert buttons right on each card.
3. **Two-Way WhatsApp Provider Adapter:**
   - Supports **Meta WhatsApp Cloud API** (official webhooks) alongside legacy `waclient.com` fallback.
   - Outbound send from Lead Drawer / `WhatsAppModal` records `externalMessageId` and status (`queued → sent → delivered → read → failed`).
   - Inbound webhook (`POST /webhooks/whatsapp/meta`) matches tenant `phoneNumberId` + sender number → saves inbound message to `WhatsappChat` → emits live `whatsapp:message` to tenant room → increments unread badge on Lead Card & unified Inbox.

### Current vs Proposed Comparison

| Aspect | Current Workflow | Proposed Workflow | What Changes for the User |
| --- | --- | --- | --- |
| **Pipeline Customization** | Backend only — UI cannot create/edit/reorder stages | Full visual Pipeline & Stage Builder | Adapts to any agency's sales stages |
| **Board Interaction** | Click-to-open modal only; no filters; no Socket sync | Drag-and-drop Kanban + filters + live updates | Feels like a modern CRM (Pipedrive/HubSpot) |
| **Pipeline Forecasting** | Counts only (no value field) | Count + Total Value + Weighted Forecast per column | Instant revenue visibility |
| **WhatsApp Direction** | Outbound only via `waclient.com` GET API | Two-way threaded chat + delivery/read receipts | Reps stop juggling personal WhatsApp Web |
| **Onboarding Link** | AI pipeline stages discarded | AI stages actually provisioned on Apply | Ready-to-use tailored board in 2 minutes |

---

## Proposed Workflow 4 — Data-Aware AI Copilot & Client Portal 2.0

### Goal
Turn two existing signature assets — **Clientmark Copilot (`ChatbotWidget`)** and **Client Portal (`ProjectPreview`)** — into daily retention engines with real collaboration and live data intelligence.

### How It Works
**Part A — Data-Aware Agency Copilot**
1. User clicks Copilot (or presses `Ctrl+K` → Ask AI) and asks a live operational question: *"Which leads over ₹50,000 haven't been contacted in 3 days?"* or *"Draft a friendly Friday update for PRJ-2001."*
2. `chatbotController` uses Gemini with **strictly scoped, read-only RBAC tool functions** (`getLeadsSummary`, `getOverdueFollowUps`, `getProjectTimeline`, `getReportSnapshot`), using either platform `GEMINI_API_KEY` or the tenant's already-stored `SoftwareSetting.geminiApiKey`.
3. Copilot responds with **real counts, deep-linked entity cards** (`/leads/...`, `/projects/...`), and one-click action buttons (e.g., *"Copy to WhatsApp"*, *"Open Filtered View"*).

**Part B — Client Portal 2.0 (Engagement & Sign-Off)**
1. PM shares `/project-preview/:portalKey` (optional access mode per project: **WhatsApp OTP**, **Email Magic Link**, or **Passcode** — fixing the "4-digit vs 6-digit" mismatch).
2. **View Receipt:** When client opens portal, `Project.clientLastViewedAt` updates and PM receives a subtle bell notification (*"Acme Corp viewed Shopify Launch 2m ago"*).
3. **Structured Collaboration:**
   - Developer posts can be toggled **`Internal Only`** vs **`Client Visible`**.
   - PM can click **"AI Polish for Client"** to convert raw dev updates into clean weekly summaries (also optionally emailed/WhatsApped every Friday).
   - Each completed Phase displays **Approve Milestone** and **Request Changes** buttons → logs structured `ClientApproval` event + notifies PM & Dev instantly via Socket.IO.
   - *(Optional Phase 4)* Linked **Milestone Payment Button** redirects client directly to Stripe/Dodo/Razorpay invoice link.

### Current vs Proposed Comparison

| Aspect | Current Workflow | Proposed Workflow | What Changes for the User |
| --- | --- | --- | --- |
| **Copilot Knowledge** | Static FAQ / 7 keyword topics (wrong plan names) | Live RBAC-scoped CRM data + deep links + draft writer | Actually saves time on daily analysis & writing |
| **Tenant Gemini Key** | Saved in Settings, never read | Actively consumed (with platform fallback) | Unlocks BYO-AI for agencies |
| **Client Visibility** | Read-only view; PDFs open in image lightbox; no receipts | PDF viewer + View Receipts + Weekly Auto-Digest | PMs know clients saw progress without asking |
| **Internal vs Client Notes** | Every timeline post is exposed to the client | Explicit `Internal Only` vs `Client Visible` toggle | Safe internal developer collaboration |
| **Milestone Sign-Off** | Done outside app via email/WhatsApp | Native Approve / Request Changes right on each Phase | Clear audit trail, fewer scope disputes |

---

## Integration Safety & Backwards Compatibility Notes

- All 4 proposed workflows preserve Clientmark's existing **multi-tenant `tenantId` isolation**, **RBAC permission checks**, and **portal token version rotation (`portalVersion`)**.
- Legacy `leadStage`/`assignedToTelecaller`/`assignedToBDE` fields should remain mirrored during a transition release (until reports & filters fully read `pipelineId`/`stageId`/`assignedTo`) so existing tenants suffer zero breakage.
- Existing `waclient.com` tenants continue working seamlessly alongside the new Meta WhatsApp Cloud API adapter via a unified provider interface (`services/whatsapp/`).
