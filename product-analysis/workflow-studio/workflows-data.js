window.CLIENTMARK_WORKFLOWS = [
  // =========================================================================
  // A. OVERALL PRODUCT WORKFLOW
  // =========================================================================
  {
    id: 'overall-product',
    code: '01',
    category: 'A. Overall Product',
    kind: 'existing',
    title: 'Overall Product Architecture',
    subtitle: 'End-to-end map of how Clientmark connects acquisition, CRM leads, delivery projects, client portal, reports, and billing.',
    groups: [
      { id: 'g-entry', title: 'Acquisition & Onboarding', x: 30, y: 50, w: 300, h: 400, color: '#FF5734' },
      { id: 'g-crm', title: 'Pre-Sales: Lead CRM', x: 380, y: 50, w: 330, h: 400, color: '#0284C7' },
      { id: 'g-delivery', title: 'Post-Sales: Project Delivery', x: 760, y: 50, w: 340, h: 400, color: '#10B981' },
      { id: 'g-platform', title: 'Platform Core (Shared)', x: 380, y: 490, w: 720, h: 175, color: '#8B5CF6' }
    ],
    nodes: [
      { id: 'n1', type: 'user', status: 'VERIFIED', title: 'Agency Visitor', desc: 'Arrives on public marketing page (/) showcasing pipeline, projects & client portal.', x: 60, y: 95, w: 240, h: 78, module: 'Marketing', source: 'views/landing/LandingPage.jsx' },
      { id: 'n2', type: 'action', status: 'VERIFIED', title: 'Register Workspace', desc: 'Creates Tenant, 14-day Free trial, 10 permission groups, 4 roles & default pipeline.', x: 60, y: 215, w: 240, h: 78, module: 'Tenancy', source: 'POST /tenant/register' },
      { id: 'n3', type: 'system', status: 'GAP', title: 'AI Onboarding Wizard', desc: 'Gemini/archetype recommends depts, roles & brand color. Gap: discards AI leadPipeline stages on apply.', x: 60, y: 335, w: 240, h: 86, module: 'Onboarding', source: 'OnboardingWizard.jsx' },

      { id: 'n4', type: 'action', status: 'VERIFIED', title: 'Lead Capture / Import', desc: 'Manual AddLead or bulk .xls/.xlsx upload. Enforces maxLeads quota.', x: 420, y: 95, w: 250, h: 78, module: 'Leads', source: 'AllLead.jsx, AddLead.jsx' },
      { id: 'n5', type: 'action', status: 'GAP', title: 'Outreach: Call & WhatsApp', desc: 'WhatsApp via waclient.com (outbound only). CallingModal lacks SIP prop.', x: 420, y: 215, w: 250, h: 84, module: 'Comms', source: 'WhatsAppModal, CallingModal' },
      { id: 'n6', type: 'decision', status: 'GAP', title: 'Pipeline Stage & Close', desc: 'Table bulk assign (.xlsx download) or click-modal Pipeline Board. No DnD or deal value.', x: 420, y: 335, w: 250, h: 86, module: 'Pipelines', source: 'LeadPipelineBoard.jsx' },

      { id: 'n7', type: 'action', status: 'VERIFIED', title: 'Project & Phases Setup', desc: 'Manual convert pre-fills /add-project; team picks PM, Devs & PhaseDetails.', x: 800, y: 95, w: 260, h: 78, module: 'Projects', source: 'AddProject.jsx' },
      { id: 'n8', type: 'action', status: 'VERIFIED', title: 'Track Phases & Progress', desc: 'Inline updates, toggle phases, post rich-text timeline updates + private files.', x: 800, y: 215, w: 260, h: 84, module: 'Projects', source: 'ProjectDetails.jsx' },
      { id: 'n9', type: 'outcome', status: 'VERIFIED', title: 'Client Progress Portal', desc: 'Branded read-only URL (/project-preview/:portalKey) gated by 6-digit WhatsApp OTP.', x: 800, y: 335, w: 260, h: 86, module: 'Client Portal', source: 'ProjectPreview.jsx' },

      { id: 'n10', type: 'system', status: 'GAP', title: 'Dashboards & Reports', desc: '5 role dashboards, 4 Excel reports & WA logs. Swapped TC/BDE cols + N+1 leaderboard.', x: 410, y: 540, w: 205, h: 90, module: 'Analytics', source: 'ReportMaster.jsx' },
      { id: 'n11', type: 'system', status: 'GAP', title: 'RBAC, Branches & White-Label', desc: 'Branches, users, invites (email bug), logo/theme. Role create disabled; no Dept UI.', x: 640, y: 540, w: 210, h: 90, module: 'Admin', source: 'UserMaster, SettingMaster' },
      { id: 'n12', type: 'system', status: 'GAP', title: 'Billing & Plan Quotas', desc: '4 INR plans; Dodo (primary) / Stripe / Razorpay. 5-day grace window on expiry.', x: 875, y: 540, w: 200, h: 90, module: 'Billing', source: 'BillingPage.jsx' },

      { id: 'n13', type: 'database', status: 'VERIFIED', title: 'MongoDB + Local Disk', desc: '30 tenant-scoped Mongoose models + local uploads/<tenantId>/ file store.', x: 60, y: 540, w: 240, h: 90, module: 'Storage', source: 'backend/models/*' }
    ],
    edges: [
      { id: 'e1', source: 'n1', target: 'n2', label: 'Sign Up' },
      { id: 'e2', source: 'n2', target: 'n3', label: 'Auto-trigger' },
      { id: 'e3', source: 'n3', target: 'n4', label: 'Workspace ready' },
      { id: 'e4', source: 'n4', target: 'n5', label: 'Assign & contact' },
      { id: 'e5', source: 'n5', target: 'n6', label: 'Qualify' },
      { id: 'e6', source: 'n6', target: 'n7', label: 'Manual Convert', style: 'dashed' },
      { id: 'e7', source: 'n7', target: 'n8', label: 'Deliver' },
      { id: 'e8', source: 'n8', target: 'n9', label: 'Share Portal' },
      { id: 'e9', source: 'n6', target: 'n10', label: 'Stats' },
      { id: 'e10', source: 'n8', target: 'n10', label: 'Velocity' },
      { id: 'e11', source: 'n2', target: 'n11', label: 'Seeds RBAC' },
      { id: 'e12', source: 'n12', target: 'n4', label: 'Lead Limit', style: 'dashed' },
      { id: 'e13', source: 'n12', target: 'n7', label: 'Project Limit', style: 'dashed' },
      { id: 'e14', source: 'n11', target: 'n13', label: 'Persists' }
    ]
  },

  // =========================================================================
  // B. USER JOURNEYS
  // =========================================================================
  {
    id: 'signup-onboarding',
    code: '02',
    category: 'B. User Journeys',
    kind: 'existing',
    title: 'Signup, AI Onboarding & First Workspace',
    subtitle: 'How a new agency signs up, receives its trial & default RBAC, runs the AI setup wizard, and lands on the dashboard.',
    groups: [
      { id: 'g1', title: 'Public Registration', x: 30, y: 60, w: 300, h: 310, color: '#FF5734' },
      { id: 'g2', title: 'AI Blueprint Engine', x: 370, y: 60, w: 580, h: 310, color: '#8B5CF6' },
      { id: 'g3', title: 'First-Run Workspace', x: 990, y: 60, w: 280, h: 310, color: '#10B981' }
    ],
    nodes: [
      { id: 's1', type: 'user', status: 'VERIFIED', title: 'Submit /register Form', desc: 'Company name, email, phone, admin username & password.', x: 60, y: 110, w: 240, h: 80, module: 'Auth', source: 'RegisterPage.jsx' },
      { id: 's2', type: 'system', status: 'VERIFIED', title: 'POST /tenant/register', desc: 'Creates Tenant, Free plan 14d trial, 4 roles, 35 perms, theme, default 5-stage pipeline. Auto-login JWT.', x: 60, y: 240, w: 240, h: 95, module: 'Tenancy', source: 'tenantController.js' },

      { id: 's3', type: 'decision', status: 'VERIFIED', title: 'Onboarding Needed?', desc: 'DefaultLayout checks !onboardingComplete && leadCount==0 && projectCount==0.', x: 400, y: 110, w: 240, h: 85, module: 'Onboarding', source: 'GET /onboarding/status' },
      { id: 's4', type: 'action', status: 'VERIFIED', title: 'Industry / Team / Goals', desc: '8 industry presets, team size, multi-select goals & optional notes.', x: 400, y: 245, w: 240, h: 85, module: 'Onboarding', source: 'OnboardingWizard.jsx' },
      { id: 's5', type: 'external', status: 'VERIFIED', title: 'Gemini API or Archetype', desc: 'Uses global GEMINI_API_KEY; falls back to INDUSTRY_ARCHETYPES if missing/error.', x: 685, y: 110, w: 240, h: 85, module: 'AI Setup', source: 'aiSetupService.js' },
      { id: 's6', type: 'action', status: 'GAP', title: 'Review & Apply Blueprint', desc: 'User tweaks depts/roles/color. GAP: backend ignores blueprint.leadPipeline stages!', x: 685, y: 245, w: 240, h: 85, module: 'Onboarding', source: 'POST /onboarding/apply-blueprint' },

      { id: 's7', type: 'outcome', status: 'BUG', title: 'AdminDashboard + SetupGuide', desc: 'Full page reload. BUG: drawer says "HubSpot Setup Guide" & /settings/* links 404.', x: 1015, y: 175, w: 230, h: 100, module: 'Dashboard', source: 'SetupGuide.jsx' },

      { id: 's8', type: 'system', status: 'UNKNOWN', title: 'Demo Sandbox (Unwired)', desc: 'seedDemoTenant & demoResetJob exist in repo but are NOT invoked in server.js.', x: 60, y: 420, w: 260, h: 82, module: 'Demo', source: 'config/seedDemoTenant.js' }
    ],
    edges: [
      { id: 'e1', source: 's1', target: 's2', label: 'Create' },
      { id: 'e2', source: 's2', target: 's3', label: 'Redirect /dashboard' },
      { id: 'e3', source: 's3', target: 's4', label: 'Yes (Launch Wizard)' },
      { id: 'e4', source: 's3', target: 's7', label: 'Skip / Complete', style: 'dashed' },
      { id: 'e5', source: 's4', target: 's5', label: 'Generate' },
      { id: 'e6', source: 's5', target: 's6', label: 'Blueprint JSON' },
      { id: 'e7', source: 's6', target: 's7', label: 'Reload App' }
    ]
  },

  {
    id: 'auth-invites-reset',
    code: '03',
    category: 'B. User Journeys',
    kind: 'existing',
    title: 'Auth, Invite Acceptance & Password Reset',
    subtitle: 'Three paths into the workspace: password login, 3-step email OTP reset, and staff invitation acceptance.',
    groups: [
      { id: 'g-login', title: 'Standard Login', x: 30, y: 50, w: 560, h: 140, color: '#0284C7' },
      { id: 'g-reset', title: 'Forgot Password (Email OTP)', x: 30, y: 225, w: 840, h: 145, color: '#F59E0B' },
      { id: 'g-inv', title: 'Staff Invitation Flow', x: 30, y: 405, w: 840, h: 150, color: '#8B5CF6' }
    ],
    nodes: [
      { id: 'a1', type: 'user', status: 'VERIFIED', title: 'Login Form (/login)', desc: 'Accepts userName, email, or mobileNo + password.', x: 55, y: 90, w: 220, h: 76, module: 'Auth', source: 'LoginPage.jsx' },
      { id: 'a2', type: 'decision', status: 'VERIFIED', title: 'Verify & Lockout Check', desc: '5 failed attempts trigger 15-min lockout (lockUntil).', x: 330, y: 90, w: 230, h: 76, module: 'Auth', source: 'POST /user/login-by-pass' },

      { id: 'a3', type: 'user', status: 'VERIFIED', title: 'Enter Email', desc: 'Step 1 of /forgot-password.', x: 55, y: 268, w: 175, h: 76, module: 'Auth', source: 'ForgotPass.jsx' },
      { id: 'a4', type: 'external', status: 'VERIFIED', title: 'Send 6-Digit OTP', desc: 'HMAC-hashed, 10m TTL, 60s cooldown, 3/hr, 200/day/tenant.', x: 260, y: 268, w: 195, h: 76, module: 'OTP', source: 'services/otpService.js' },
      { id: 'a5', type: 'decision', status: 'VERIFIED', title: 'Verify OTP (≤5 tries)', desc: 'Issues single-use SHA-256 PasswordResetToken (10m TTL).', x: 485, y: 268, w: 185, h: 76, module: 'OTP', source: 'POST /user/verify-email-otp' },
      { id: 'a6', type: 'action', status: 'VERIFIED', title: 'Reset Password', desc: 'Min 8 chars; bumps tokenVersion & kills sockets.', x: 695, y: 268, w: 155, h: 76, module: 'Auth', source: 'POST /user/reset-password' },

      { id: 'a7', type: 'user', status: 'VERIFIED', title: 'Admin Sends Invite', desc: 'Selects Name, Email, Role, Dept & Branch in modal.', x: 55, y: 450, w: 190, h: 78, module: 'Invites', source: 'InviteUserModal.jsx' },
      { id: 'a8', type: 'system', status: 'BUG', title: 'Create 7d Token', desc: 'BUG: passes usePlatformMail instead of isPlatform — email ALWAYS fails! Admin copies link.', x: 280, y: 446, w: 260, h: 86, module: 'Invites', source: 'invitationController.js' },
      { id: 'a9', type: 'action', status: 'VERIFIED', title: 'Accept Invite Page', desc: '/accept-invitation?token=... sets username, phone & password.', x: 580, y: 450, w: 260, h: 78, module: 'Invites', source: 'AcceptInvitation.jsx' },

      { id: 'a10', type: 'outcome', status: 'VERIFIED', title: '7d JWT + Socket.IO Session', desc: 'Cookie stored, joins tenant:<id> & user:<id> rooms; re-validated every 10 min.', x: 930, y: 225, w: 250, h: 110, module: 'Session', source: 'config/socket.js' }
    ],
    edges: [
      { id: 'e1', source: 'a1', target: 'a2', label: 'Submit' },
      { id: 'e2', source: 'a2', target: 'a10', label: 'Valid' },
      { id: 'e3', source: 'a3', target: 'a4', label: 'Platform SMTP' },
      { id: 'e4', source: 'a4', target: 'a5', label: 'Code' },
      { id: 'e5', source: 'a5', target: 'a6', label: 'resetToken' },
      { id: 'e6', source: 'a6', target: 'a1', label: 'Re-login', style: 'dashed' },
      { id: 'e7', source: 'a7', target: 'a8', label: 'POST /invitation/send' },
      { id: 'e8', source: 'a8', target: 'a9', label: 'Copy Link' },
      { id: 'e9', source: 'a9', target: 'a10', label: 'Auto-login' }
    ]
  },

  {
    id: 'lead-lifecycle',
    code: '04',
    category: 'B. User Journeys',
    kind: 'existing',
    title: 'Lead Lifecycle: Capture → Outreach → Stage → Project',
    subtitle: 'Shows BOTH coexisting stage-transfer paths (legacy table modals vs dynamic Pipeline Board) and manual conversion.',
    groups: [
      { id: 'g-cap', title: '1. Capture', x: 30, y: 50, w: 260, h: 310, color: '#0284C7' },
      { id: 'g-out', title: '2. Outreach & Follow-Up', x: 330, y: 50, w: 270, h: 310, color: '#F59E0B' },
      { id: 'g-move', title: '3. Stage Progression (Split Paths)', x: 640, y: 50, w: 300, h: 310, color: '#8B5CF6' },
      { id: 'g-end', title: '4. Outcome', x: 980, y: 50, w: 260, h: 310, color: '#10B981' }
    ],
    nodes: [
      { id: 'l1', type: 'action', status: 'VERIFIED', title: 'Manual Add Lead', desc: 'Checks maxLeads & duplicate mobile (409). Attaches default pipeline + "new" stage.', x: 55, y: 95, w: 210, h: 86, module: 'Leads', source: 'AddLead.jsx' },
      { id: 'l2', type: 'action', status: 'GAP', title: 'Excel Bulk Import', desc: 'No duplicate check, drops pipelineId/stageId, zero per-row error report.', x: 55, y: 225, w: 210, h: 86, module: 'Leads', source: 'POST /lead/import-lead' },

      { id: 'l3', type: 'action', status: 'BUG', title: 'CallingModal', desc: 'BUG: AllLead passes no sip prop & no /pbx/* routes exist. Dispositions & followUpDate work.', x: 355, y: 95, w: 220, h: 90, module: 'Calling', source: 'CallingModal.jsx' },
      { id: 'l4', type: 'external', status: 'GAP', title: 'WhatsAppModal', desc: 'Outbound waclient.com only; no plan gate check. BUG: <Spinner> crash on template delete.', x: 355, y: 225, w: 220, h: 90, module: 'WhatsApp', source: 'WhatsAppModal.jsx' },

      { id: 'l5', type: 'action', status: 'GAP', title: 'Legacy Table Bulk Assign', desc: 'manyAdminToTelecaller / BDE / Admin. Forces .xlsx download! Checks "TeleCaller" casing.', x: 665, y: 95, w: 250, h: 90, module: 'Leads', source: 'AssignmentModal.jsx' },
      { id: 'l6', type: 'action', status: 'GAP', title: 'Pipeline Board Modal', desc: 'POST /lead/transfer. Click-only (no DnD), no search, no Socket.IO sync, no Convert btn.', x: 665, y: 225, w: 250, h: 90, module: 'Pipelines', source: 'LeadPipelineBoard.jsx' },

      { id: 'l7', type: 'outcome', status: 'VERIFIED', title: 'Closed Won / Lost', desc: 'Stored in legacy leadStage/leadStatus & stageId. No deal value or lost reason.', x: 1005, y: 95, w: 210, h: 86, module: 'Leads', source: 'LeadModel' },
      { id: 'l8', type: 'action', status: 'GAP', title: 'Manual Convert to Project', desc: 'Table view only (FaFolderPlus). Pre-fills /add-project; no leadId↔projectId link.', x: 1005, y: 225, w: 210, h: 86, module: 'Projects', source: 'AllLead.jsx → AddProject.jsx' },

      { id: 'l9', type: 'database', status: 'GAP', title: 'LeadHistory + followUpDate', desc: 'Audit trail saved. GAP: NO cron reminds reps when followUpDate is due/overdue!', x: 355, y: 410, w: 555, h: 76, module: 'Leads', source: 'leadHistoryModel.js' }
    ],
    edges: [
      { id: 'e1', source: 'l1', target: 'l3', label: 'Queue' },
      { id: 'e2', source: 'l1', target: 'l4', label: 'Message' },
      { id: 'e3', source: 'l2', target: 'l5', label: 'Batch assign' },
      { id: 'e4', source: 'l3', target: 'l5', label: 'Single BDE' },
      { id: 'e5', source: 'l4', target: 'l6', label: 'Follow up' },
      { id: 'e6', source: 'l5', target: 'l7', label: 'CLOSED' },
      { id: 'e7', source: 'l6', target: 'l7', label: 'Move Stage' },
      { id: 'e8', source: 'l7', target: 'l8', label: 'Table row btn', style: 'dashed' },
      { id: 'e9', source: 'l3', target: 'l9', label: 'Save date', style: 'dashed' },
      { id: 'e10', source: 'l6', target: 'l9', label: 'Audit log' }
    ]
  },

  {
    id: 'project-portal',
    code: '05',
    category: 'B. User Journeys',
    kind: 'existing',
    title: 'Project Delivery, Timeline & Client Portal',
    subtitle: 'From project setup and developer progress updates through tokenized OTP-gated client preview.',
    groups: [
      { id: 'g-int', title: 'Internal Delivery Workspace', x: 30, y: 50, w: 720, h: 310, color: '#10B981' },
      { id: 'g-ext', title: 'External Client Portal', x: 800, y: 50, w: 460, h: 310, color: '#FF5734' }
    ],
    nodes: [
      { id: 'p1', type: 'action', status: 'VERIFIED', title: 'Create Project (/add-project)', desc: 'Client autocomplete, dynamic PhaseDetails, PM/Devs (filtered to "Developer" role).', x: 55, y: 100, w: 210, h: 88, module: 'Projects', source: 'AddProject.jsx' },
      { id: 'p2', type: 'system', status: 'GAP', title: 'Generate ID & Portal Key', desc: 'PRJ-000001, portalKey, portalVersion=1. DB notif to Devs (no live notification:new emit).', x: 55, y: 230, w: 210, h: 88, module: 'Projects', source: 'POST /project/create-project' },

      { id: 'p3', type: 'action', status: 'BUG', title: 'ProjectDetails Workspace', desc: 'Uses location.state (breaks on refresh!). Toggle phases, inline edit status & budget.', x: 305, y: 100, w: 210, h: 88, module: 'Projects', source: 'ProjectDetails.jsx' },
      { id: 'p4', type: 'action', status: 'BUG', title: 'Post Progress (PostModal)', desc: 'Rich text + ≤2 private files (/files/:id). Edit btn dead; delete orphans files on disk.', x: 305, y: 230, w: 210, h: 88, module: 'Timeline', source: 'PostModal.jsx' },
      { id: 'p5', type: 'action', status: 'VERIFIED', title: 'Share / Rotate Portal Link', desc: 'Copy link, send via WhatsApp, or regenerate portalKey (bumps portalVersion).', x: 545, y: 165, w: 185, h: 88, module: 'Portal', source: 'POST /project/send-link-to-client' },

      { id: 'p6', type: 'user', status: 'VERIFIED', title: 'Client Opens URL', desc: '/project-preview/:portalKey. Staff bypass OTP; clients hit OTP gate.', x: 825, y: 100, w: 190, h: 88, module: 'Portal', source: 'ProjectPreview.jsx' },
      { id: 'p7', type: 'decision', status: 'BUG', title: 'WhatsApp 6-Digit OTP', desc: 'Requires whatsappEnabled plan flag. BUG: copy says "4-digit verification code".', x: 825, y: 230, w: 190, h: 88, module: 'Portal Auth', source: 'portalAuthMiddleware.js' },
      { id: 'p8', type: 'outcome', status: 'GAP', title: 'Live Read-Only Preview', desc: '12h Portal JWT. Shows phases & updates (hides cost/email). PDFs open in image lightbox.', x: 1045, y: 165, w: 190, h: 98, module: 'Portal', source: 'ProjectPreview.jsx' }
    ],
    edges: [
      { id: 'e1', source: 'p1', target: 'p2', label: 'Save' },
      { id: 'e2', source: 'p2', target: 'p3', label: 'Open' },
      { id: 'e3', source: 'p3', target: 'p4', label: 'Add Progress' },
      { id: 'e4', source: 'p3', target: 'p5', label: 'Send Link' },
      { id: 'e5', source: 'p5', target: 'p6', label: 'WhatsApp / Copy' },
      { id: 'e6', source: 'p6', target: 'p7', label: 'External client' },
      { id: 'e7', source: 'p7', target: 'p8', label: 'Verified (12h JWT)' },
      { id: 'e8', source: 'p4', target: 'p8', label: 'Timeline feed', style: 'dashed' }
    ]
  },

  {
    id: 'billing-expiry',
    code: '06',
    category: 'B. User Journeys',
    kind: 'existing',
    title: 'Billing, Trial Expiry & Grace Window',
    subtitle: 'Plan quota enforcement, 3-provider payment architecture (Dodo primary, Stripe complete, Razorpay off), and daily expiry cron.',
    groups: [
      { id: 'g-quota', title: 'Plan Metering & Upgrade', x: 30, y: 50, w: 540, h: 280, color: '#0284C7' },
      { id: 'g-pay', title: 'Payment Providers', x: 610, y: 50, w: 300, h: 280, color: '#8B5CF6' },
      { id: 'g-exp', title: 'Lifecycle Cron (00:00)', x: 30, y: 370, w: 880, h: 165, color: '#F59E0B' }
    ],
    nodes: [
      { id: 'b1', type: 'system', status: 'VERIFIED', title: 'Usage Limit Guards', desc: 'checkUserLimit, checkLeadLimit, checkBranchLimit, checkProjectLimit (403 limitReached).', x: 55, y: 95, w: 230, h: 88, module: 'Limits', source: 'usageLimitMiddleware.js' },
      { id: 'b2', type: 'system', status: 'GAP', title: 'Feature Flag Check (Unused)', desc: 'checkFeatureAccess() exists in middleware but is NOT mounted on lead WA or report routes.', x: 55, y: 215, w: 230, h: 82, module: 'Limits', source: 'usageLimitMiddleware.js' },
      { id: 'b3', type: 'user', status: 'GAP', title: 'BillingPage (/billing)', desc: '4 INR plans (₹0/999/2499/4999). Portal btn labeled "(Stripe Portal)" even on Dodo!', x: 320, y: 150, w: 225, h: 90, module: 'Billing', source: 'BillingPage.jsx' },

      { id: 'b4', type: 'external', status: 'GAP', title: 'Dodo Payments (Primary)', desc: 'Auto-mocks if no key. GAP: verify skips status check; cancel ignores Dodo!', x: 635, y: 82, w: 250, h: 72, module: 'Dodo', source: 'dodoService.js' },
      { id: 'b5', type: 'external', status: 'VERIFIED', title: 'Stripe (Most Complete)', desc: 'Checkout, verify, portal, proration plan-change, cancel & 5 idempotent webhooks.', x: 635, y: 168, w: 250, h: 72, module: 'Stripe', source: 'stripeService.js' },
      { id: 'b6', type: 'external', status: 'ASSUMPTION', title: 'Razorpay (Disabled Flag)', desc: '404 unless RAZORPAY_ENABLED=true. One-time order API only.', x: 635, y: 252, w: 250, h: 64, module: 'Razorpay', source: 'razorpayService.js' },

      { id: 'b7', type: 'decision', status: 'VERIFIED', title: 'Daily expiryJob Cron', desc: 'Scans active/trial/past_due subscriptions past currentPeriodEnd.', x: 55, y: 418, w: 220, h: 82, module: 'Worker', source: 'workers/expiryJob.js' },
      { id: 'b8', type: 'system', status: 'VERIFIED', title: '5-Day Grace (PastDue)', desc: 'Full CRM access continues during GRACE_DAYS (default 5). Socket.IO blocks PastDue.', x: 320, y: 418, w: 250, h: 82, module: 'Tenancy', source: 'tenantMiddleware.js' },
      { id: 'b9', type: 'outcome', status: 'BUG', title: 'Auto-Downgrade to Free', desc: 'BUG: queries plan.name instead of planName & writes currency:"USD" instead of "INR"!', x: 615, y: 418, w: 270, h: 82, module: 'Billing', source: 'workers/expiryJob.js' }
    ],
    edges: [
      { id: 'e1', source: 'b1', target: 'b3', label: 'Hit quota' },
      { id: 'e2', source: 'b3', target: 'b4', label: 'Primary checkout' },
      { id: 'e3', source: 'b3', target: 'b5', label: 'Existing Stripe' },
      { id: 'e4', source: 'b4', target: 'b7', label: 'Webhook / periodEnd', style: 'dashed' },
      { id: 'e5', source: 'b5', target: 'b7', label: 'Webhook / periodEnd', style: 'dashed' },
      { id: 'e6', source: 'b7', target: 'b8', label: '≤ 5d overdue' },
      { id: 'e7', source: 'b8', target: 'b9', label: '> 5d unpaid' }
    ]
  },

  {
    id: 'team-rbac-settings',
    code: '07',
    category: 'B. User Journeys',
    kind: 'existing',
    title: 'Team, RBAC, Branches & White-Label Settings',
    subtitle: 'Organization hierarchy setup, permission editing, branding studio, and WhatsApp credential configuration.',
    groups: [
      { id: 'g-org', title: 'Organization & RBAC', x: 30, y: 50, w: 560, h: 310, color: '#8B5CF6' },
      { id: 'g-set', title: 'White-Label & Integration Settings', x: 640, y: 50, w: 540, h: 310, color: '#FF5734' }
    ],
    nodes: [
      { id: 't1', type: 'action', status: 'VERIFIED', title: 'Branches (/all-branch)', desc: 'Split-screen CRUD, enforces maxBranches, blocks delete if users assigned.', x: 55, y: 95, w: 230, h: 80, module: 'Branches', source: 'AllBranch.jsx' },
      { id: 't2', type: 'action', status: 'VERIFIED', title: 'Users & Invites (/all-user)', desc: 'CRUD, Excel export, Invite modal. No Pending Invites tab in UI.', x: 325, y: 95, w: 235, h: 80, module: 'Users', source: 'AllUser.jsx, AddUser.jsx' },
      { id: 't3', type: 'action', status: 'GAP', title: 'Roles & Perms (/all-role)', desc: 'Edit 10 groups / 35 codes. Creating new roles is DISABLED in UI!', x: 55, y: 225, w: 230, h: 82, module: 'RBAC', source: 'RolePermission.jsx' },
      { id: 't4', type: 'system', status: 'GAP', title: 'Departments API Only', desc: 'Full backend /department/* CRUD exists, zero standalone UI page in UserMaster.', x: 325, y: 225, w: 235, h: 82, module: 'Departments', source: 'departmentController.js' },

      { id: 't5', type: 'action', status: 'GAP', title: 'Site Setting (/site-setting)', desc: 'Logo, favicon, SMTP, unused geminiApiKey. No custom domain field!', x: 665, y: 95, w: 230, h: 82, module: 'Settings', source: 'SiteSetting.jsx' },
      { id: 't6', type: 'action', status: 'VERIFIED', title: 'Theme Studio (/theme-setting)', desc: '5 presets + 4 hex pickers + live preview. Dynamic favicon switcher.', x: 925, y: 95, w: 230, h: 82, module: 'Theme', source: 'ThemeSetting.jsx' },
      { id: 't7', type: 'external', status: 'GAP', title: 'WhatsApp Creds', desc: 'Encrypted waclient.com instanceId + token. No test-connection button.', x: 665, y: 225, w: 230, h: 82, module: 'WhatsApp', source: 'WhatsappSetting.jsx' },
      { id: 't8', type: 'outcome', status: 'VERIFIED', title: 'Live Brand Sync', desc: 'site-setting:updated Socket.IO event refreshes AppSidebar logo live.', x: 925, y: 225, w: 230, h: 82, module: 'Realtime', source: 'AppSidebar.js' }
    ],
    edges: [
      { id: 'e1', source: 't1', target: 't2', label: 'Assign branch' },
      { id: 'e2', source: 't3', target: 't2', label: 'Assign role' },
      { id: 'e3', source: 't4', target: 't2', label: 'Invite only', style: 'dashed' },
      { id: 'e4', source: 't5', target: 't8', label: 'Socket emit' },
      { id: 'e5', source: 't6', target: 't8', label: 'CSS tokens' }
    ]
  },

  // =========================================================================
  // C. MODULE-LEVEL WORKFLOWS
  // =========================================================================
  {
    id: 'dashboards-reports-crons',
    code: '08',
    category: 'C. Module-Level',
    kind: 'existing',
    title: 'Dashboards, Reports & Scheduled Notifications',
    subtitle: 'Role-based dashboard routing, Excel report generation, and the current daily cron notification loop.',
    groups: [
      { id: 'g-dash', title: 'Smart Dashboard Router', x: 30, y: 50, w: 570, h: 310, color: '#0284C7' },
      { id: 'g-rep', title: 'Reports & Export', x: 640, y: 50, w: 300, h: 310, color: '#10B981' },
      { id: 'g-cron', title: 'Notification Crons (IST)', x: 980, y: 50, w: 260, h: 310, color: '#F59E0B' }
    ],
    nodes: [
      { id: 'r1', type: 'decision', status: 'VERIFIED', title: 'Dashboard.js Router', desc: 'Priority: defaultDashboard → roleName fuzzy match → permission inference.', x: 55, y: 155, w: 215, h: 90, module: 'Dashboard', source: 'Dashboard.js' },
      { id: 'r2', type: 'outcome', status: 'BUG', title: 'AdminDashboard', desc: 'Leads/Projects toggle. Call log hardcoded []. N+1 timeline fetch (≤1000 projects).', x: 325, y: 78, w: 250, h: 72, module: 'Dashboard', source: 'AdminDashboard.jsx' },
      { id: 'r3', type: 'outcome', status: 'GAP', title: 'BDE / TeleCaller Dash', desc: 'Nearly identical copies. All 3 KPI cards click through unfiltered (filter: null).', x: 325, y: 168, w: 250, h: 72, module: 'Dashboard', source: 'BDEDashboard / TeleCallerDashboard' },
      { id: 'r4', type: 'outcome', status: 'VERIFIED', title: 'Developer / Custom Dash', desc: 'Project doughnut + N+1 leaderboard, or RoleWorkspace module grid.', x: 325, y: 258, w: 250, h: 72, module: 'Dashboard', source: 'DeveloperDashboard / RoleWorkspace' },

      { id: 'r5', type: 'action', status: 'BUG', title: 'TC & BDE Lead Reports', desc: 'BUG: Pending & Completed columns SWAPPED! "TeleCaller" casing bug breaks TC report.', x: 665, y: 95, w: 250, h: 86, module: 'Reports', source: 'Telecaller/BdeLeadReport.jsx' },
      { id: 'r6', type: 'action', status: 'BUG', title: 'Lead & Project Status', desc: 'LeadStatusReport downloads as BdeLeadReport.xlsx; export typo "Craated".', x: 665, y: 225, w: 250, h: 86, module: 'Reports', source: 'Lead/ProjectStatusReport.jsx' },

      { id: 'r7', type: 'system', status: 'GAP', title: 'Daily Quotes & EOD (IST)', desc: '10am/3pm quotes, 5pm EOD, 11:59pm delete. Hits Admins & BDEs too (view:project).', x: 1005, y: 95, w: 210, h: 92, module: 'Worker', source: 'scheduledNotifications.js' },
      { id: 'r8', type: 'outcome', status: 'GAP', title: 'NotificationsPanel Bell', desc: 'Only quotes push live notification:new. No Mark All Read; hardcoded dark UI.', x: 1005, y: 225, w: 210, h: 86, module: 'UI', source: 'NotificationsPanel.jsx' }
    ],
    edges: [
      { id: 'e1', source: 'r1', target: 'r2', label: 'Admin' },
      { id: 'e2', source: 'r1', target: 'r3', label: 'BDE / TC' },
      { id: 'e3', source: 'r1', target: 'r4', label: 'Dev / Other' },
      { id: 'e4', source: 'r2', target: 'r5', label: 'Drill down' },
      { id: 'e5', source: 'r2', target: 'r6', label: 'Export .xlsx' },
      { id: 'e6', source: 'r7', target: 'r8', label: 'Socket notification:new' }
    ]
  },

  {
    id: 'ai-copilot-current',
    code: '09',
    category: 'C. Module-Level',
    kind: 'existing',
    title: 'Clientmark Copilot (Chatbot) — Current State',
    subtitle: 'How the floating help assistant works today: static CRM guide with zero access to live tenant data.',
    groups: [
      { id: 'g-cb', title: 'Chatbot Widget & Engine', x: 40, y: 60, w: 940, h: 280, color: '#8B5CF6' }
    ],
    nodes: [
      { id: 'c1', type: 'user', status: 'VERIFIED', title: 'Floating ChatbotWidget', desc: 'Mounted in DefaultLayout. 5 prompt chips, sessionId in localStorage, clear history.', x: 70, y: 155, w: 215, h: 88, module: 'Copilot', source: 'ChatbotWidget.jsx' },
      { id: 'c2', type: 'system', status: 'GAP', title: 'POST /chatbot/message', desc: 'Static system prompt (wrong plan names: "Starter, Growth, Enterprise"). NO CRM tools!', x: 335, y: 155, w: 235, h: 92, module: 'Copilot', source: 'chatbotController.js' },
      { id: 'c3', type: 'external', status: 'VERIFIED', title: 'Gemini API (Global Key)', desc: 'Reads process.env.GEMINI_API_KEY only. Ignores tenant SoftwareSetting.geminiApiKey!', x: 630, y: 92, w: 260, h: 82, module: 'AI', source: 'chatbotController.js' },
      { id: 'c4', type: 'system', status: 'VERIFIED', title: '7-Topic Keyword Fallback', desc: 'Substring matcher for lead, whatsapp, project, role, price, brand, greeting.', x: 630, y: 210, w: 260, h: 82, module: 'Fallback', source: 'CRM_KNOWLEDGE' },
      { id: 'c5', type: 'database', status: 'VERIFIED', title: 'ChatbotConversation', desc: 'Persists messages[{role, content, timestamp}] keyed by sessionId.', x: 1020, y: 155, w: 215, h: 88, module: 'DB', source: 'chatbotConversationModel.js' }
    ],
    edges: [
      { id: 'e1', source: 'c1', target: 'c2', label: 'message + history(6)' },
      { id: 'e2', source: 'c2', target: 'c3', label: 'If GEMINI_API_KEY' },
      { id: 'e3', source: 'c2', target: 'c4', label: 'Else fallback', style: 'dashed' },
      { id: 'e4', source: 'c3', target: 'c5', label: 'Save reply' },
      { id: 'e5', source: 'c4', target: 'c5', label: 'Save reply' }
    ]
  },

  // =========================================================================
  // D. TECHNICAL DATA FLOW (Separate from Business Workflows)
  // =========================================================================
  {
    id: 'technical-data-flow',
    code: '10',
    category: 'D. Technical Data Flow',
    kind: 'existing',
    title: 'Technical Data Flow: UI → API → DB → External',
    subtitle: 'Strict architectural separation showing how requests, JWTs, files, WebSockets, and webhooks traverse the stack.',
    groups: [
      { id: 'g-fe', title: 'Frontend (React 18 / Vite)', x: 25, y: 50, w: 215, h: 400, color: '#0284C7' },
      { id: 'g-mw', title: 'Express 5 Middleware', x: 280, y: 50, w: 225, h: 400, color: '#8B5CF6' },
      { id: 'g-app', title: 'App Layer', x: 545, y: 50, w: 235, h: 400, color: '#FF5734' },
      { id: 'g-data', title: 'Persistence & External', x: 820, y: 50, w: 300, h: 400, color: '#10B981' }
    ],
    nodes: [
      { id: 'd1', type: 'user', status: 'VERIFIED', title: 'Views & axiosClient', desc: 'Attaches Bearer JWT or x-portal-token header.', x: 42, y: 100, w: 180, h: 86, module: 'Frontend', source: 'src/api/axiosClient.js' },
      { id: 'd2', type: 'system', status: 'VERIFIED', title: 'SocketContext Client', desc: 'WS auth:{token}. Polls cookie every 2s. Drops on SESSION_REVOKED.', x: 42, y: 270, w: 180, h: 92, module: 'Realtime', source: 'src/SocketContext.js' },

      { id: 'd3', type: 'system', status: 'VERIFIED', title: 'Edge & Security', desc: 'Helmet (CSP report-only), CORS, rawBody JSON (2mb), Rate Limiters.', x: 298, y: 95, w: 188, h: 86, module: 'Middleware', source: 'config/app.js' },
      { id: 'd4', type: 'decision', status: 'VERIFIED', title: 'Auth + Tenant + RBAC', desc: 'authUser → tenantMiddleware → authAccess → usageLimitMiddleware.', x: 298, y: 210, w: 188, h: 88, module: 'Middleware', source: 'backend/middlewares/*' },
      { id: 'd5', type: 'system', status: 'VERIFIED', title: 'Socket.IO Auth Gate', desc: 'validateUserSession (no grace), max 5/user (200 demo), 10m recheck.', x: 298, y: 325, w: 188, h: 88, module: 'Realtime', source: 'config/socket.js' },

      { id: 'd6', type: 'action', status: 'VERIFIED', title: '14 Routers / 15 Ctrl', desc: '/user, /lead, /project, /pipeline, /subscription, /onboarding, /files...', x: 562, y: 100, w: 200, h: 88, module: 'API', source: 'backend/routers/*' },
      { id: 'd7', type: 'system', status: 'VERIFIED', title: '16 Domain Services', desc: 'crypto, mail, whatsapp, dodo, stripe, razorpay, aiSetup, otp, realtime.', x: 562, y: 215, w: 200, h: 88, module: 'Services', source: 'backend/services/*' },
      { id: 'd8', type: 'system', status: 'VERIFIED', title: 'Workers & LockService', desc: 'expiryJob, scheduledNotifications, mailWorker (child IPC).', x: 562, y: 328, w: 200, h: 86, module: 'Workers', source: 'backend/workers/*' },

      { id: 'd9', type: 'database', status: 'VERIFIED', title: 'MongoDB (30 Models)', desc: 'All business collections indexed by tenantId + Lock + WebhookEvent.', x: 845, y: 92, w: 250, h: 84, module: 'DB', source: 'backend/models/*' },
      { id: 'd10', type: 'database', status: 'GAP', title: 'LocalStorageAdapter', desc: 'uploads/<tenantId>/ private files + legacy /uploads/images. No S3/R2 yet.', x: 845, y: 200, w: 250, h: 84, module: 'Storage', source: 'services/storage/' },
      { id: 'd11', type: 'external', status: 'VERIFIED', title: 'External APIs', desc: 'Dodo Payments, Stripe, Razorpay (off), waclient.com, SMTP, Gemini API.', x: 845, y: 310, w: 250, h: 90, module: 'External', source: 'integrations' }
    ],
    edges: [
      { id: 'e1', source: 'd1', target: 'd3', label: 'HTTPS JSON' },
      { id: 'e2', source: 'd3', target: 'd4', label: 'Verified' },
      { id: 'e3', source: 'd4', target: 'd6', label: 'req.tenantId' },
      { id: 'e4', source: 'd6', target: 'd7', label: 'Delegates' },
      { id: 'e5', source: 'd7', target: 'd9', label: 'Mongoose' },
      { id: 'e6', source: 'd7', target: 'd10', label: 'Sharp / Disk' },
      { id: 'e7', source: 'd7', target: 'd11', label: 'REST / SMTP' },
      { id: 'e8', source: 'd7', target: 'd5', label: 'emitToTenant', style: 'dashed' },
      { id: 'e9', source: 'd5', target: 'd2', label: 'WebSocket push', style: 'dashed' },
      { id: 'e10', source: 'd8', target: 'd9', label: 'Cron / Locks' }
    ]
  },

  // =========================================================================
  // E. PROPOSED FUTURE WORKFLOWS (Visually Distinct!)
  // =========================================================================
  {
    id: 'proposed-deal-kickoff',
    code: '11',
    category: 'E. Proposed Future',
    kind: 'proposed',
    title: '[Proposed] Automated Deal-Won → Project Kickoff',
    subtitle: 'Replaces manual re-typing of project phases with an atomic 1-click kickoff engine linked back to the source lead.',
    groups: [
      { id: 'g-old-new', title: 'Proposed Atomic Kickoff Flow', x: 30, y: 50, w: 1200, h: 310, color: '#10B981' }
    ],
    nodes: [
      { id: 'pr1', type: 'user', status: 'CHANGED', title: 'Drag Lead to "Closed Won"', desc: 'Works on Kanban Board, Lead Drawer, OR Table View (no longer table-only!).', x: 55, y: 145, w: 215, h: 90, module: 'Pipelines', source: 'PROPOSED: LeadPipelineBoard' },
      { id: 'pr2', type: 'action', status: 'NEW', title: 'Kickoff Template Modal', desc: 'Pre-fills client + dealValue → ProjectCost. Pick ProjectTemplate, Start Date, PM & Devs.', x: 310, y: 145, w: 230, h: 96, module: 'Templates', source: 'NEW: ProjectTemplate model' },
      { id: 'pr3', type: 'system', status: 'NEW', title: 'POST /lead/:id/convert', desc: 'Atomic: creates Project + auto-dated Phases + portalKey + sourceLeadId ↔ convertedProjectId.', x: 580, y: 145, w: 235, h: 96, module: 'Bridge', source: 'NEW: conversion service' },
      { id: 'pr4', type: 'outcome', status: 'CHANGED', title: 'Live Team Notification', desc: 'Emits project:created AND notification:new to assigned PM/Devs in real time.', x: 860, y: 80, w: 215, h: 86, module: 'Realtime', source: 'CHANGED: realtime.js' },
      { id: 'pr5', type: 'external', status: 'NEW', title: 'Optional Auto-Welcome WA', desc: 'Automatically sends branded Client Portal link on WhatsApp right at kickoff.', x: 860, y: 215, w: 215, h: 86, module: 'Portal', source: 'NEW: toggle in kickoff' },
      { id: 'pr6', type: 'outcome', status: 'NEW', title: 'ROI & Attribution Ready', desc: 'Dashboard links Lead Source → Won Deal → Project Revenue automatically.', x: 1105, y: 145, w: 110, h: 96, module: 'Analytics', source: 'NEW: attribution' }
    ],
    edges: [
      { id: 'e1', source: 'pr1', target: 'pr2', label: 'Trigger modal' },
      { id: 'e2', source: 'pr2', target: 'pr3', label: '1-Click Confirm' },
      { id: 'e3', source: 'pr3', target: 'pr4', label: 'Socket push' },
      { id: 'e4', source: 'pr3', target: 'pr5', label: 'If enabled' },
      { id: 'e5', source: 'pr3', target: 'pr6', label: 'Linked IDs', style: 'dashed' }
    ]
  },

  {
    id: 'proposed-followup-engine',
    code: '12',
    category: 'E. Proposed Future',
    kind: 'proposed',
    title: '[Proposed] Smart Follow-Up Cadence & Live Alerts',
    subtitle: 'Turns passive followUpDate text into a timezone-aware reminder, SLA escalation, and "My Day" focus queue.',
    groups: [
      { id: 'g-fu', title: 'Automated Follow-Up & Escalation Loop', x: 30, y: 50, w: 1180, h: 315, color: '#8B5CF6' }
    ],
    nodes: [
      { id: 'pf1', type: 'user', status: 'CHANGED', title: 'Set Follow-Up / Stage SLA', desc: 'Rep sets followUpDate in Call/Lead Drawer. Admin sets stage SLA (e.g., NEW max 2h).', x: 55, y: 150, w: 220, h: 92, module: 'Leads', source: 'CHANGED: CallingModal + Drawer' },
      { id: 'pf2', type: 'system', status: 'NEW', title: 'followUpReminderJob (5m)', desc: 'Runs in TENANT timezone (not hardcoded IST). Checks due-in-15m, overdue & stale deals.', x: 315, y: 150, w: 235, h: 92, module: 'Worker', source: 'NEW: followUpReminderJob.js' },
      { id: 'pf3', type: 'outcome', status: 'CHANGED', title: 'Live Bell + My Day Queue', desc: 'Emits notification:new + sound. Dashboard shows Today / Overdue / Stale cards.', x: 595, y: 82, w: 230, h: 86, module: 'Notifications', source: 'CHANGED: NotificationsPanel' },
      { id: 'pf4', type: 'decision', status: 'NEW', title: 'SLA Breached?', desc: 'If untouched past SLA threshold, escalates alert to rep\'s reportToId Manager.', x: 595, y: 215, w: 230, h: 86, module: 'Escalation', source: 'NEW: reportToId routing' },
      { id: 'pf5', type: 'action', status: 'CHANGED', title: 'Log Outcome & Next Step', desc: 'Rep clicks alert → opens Lead Drawer → calls/WA → prompts next followUpDate.', x: 870, y: 150, w: 215, h: 92, module: 'Leads', source: 'CHANGED: Unified Drawer' },
      { id: 'pf6', type: 'system', status: 'NEW', title: 'Notification Preferences', desc: 'Users toggle sound, email digest & mute motivational quotes.', x: 1105, y: 150, w: 95, h: 92, module: 'Prefs', source: 'NEW: Settings' }
    ],
    edges: [
      { id: 'e1', source: 'pf1', target: 'pf2', label: 'Queues task' },
      { id: 'e2', source: 'pf2', target: 'pf3', label: '15m / Due' },
      { id: 'e3', source: 'pf2', target: 'pf4', label: 'Check SLA' },
      { id: 'e4', source: 'pf3', target: 'pf5', label: 'Click alert' },
      { id: 'e5', source: 'pf4', target: 'pf5', label: 'Manager nudge', style: 'dashed' },
      { id: 'e6', source: 'pf5', target: 'pf1', label: 'Auto-loop', style: 'dashed' }
    ]
  },

  {
    id: 'proposed-pipeline-whatsapp',
    code: '13',
    category: 'E. Proposed Future',
    kind: 'proposed',
    title: '[Proposed] DnD Pipeline Builder & 2-Way WhatsApp',
    subtitle: 'Visual pipeline/stage editor with deal values & drag-and-drop, paired with official Meta WhatsApp Cloud webhooks.',
    groups: [
      { id: 'g-pipe', title: 'Visual Pipeline Builder & Kanban', x: 30, y: 50, w: 560, h: 310, color: '#0284C7' },
      { id: 'g-wa', title: 'Unified 2-Way WhatsApp Inbox', x: 630, y: 50, w: 580, h: 310, color: '#10B981' }
    ],
    nodes: [
      { id: 'pw1', type: 'action', status: 'NEW', title: 'Pipeline & Stage Builder', desc: 'Create/rename/color/reorder stages, set SLA hours & allowedAssigneeRoles. AI creates stages!', x: 55, y: 95, w: 245, h: 92, module: 'Pipelines', source: 'NEW: PipelineSettings.jsx' },
      { id: 'pw2', type: 'action', status: 'CHANGED', title: 'DnD Kanban Board', desc: '@dnd-kit drag-and-drop, search/filters, Socket.IO sync, column ₹ value & weighted forecast.', x: 325, y: 95, w: 240, h: 92, module: 'Pipelines', source: 'CHANGED: LeadPipelineBoard' },
      { id: 'pw3', type: 'system', status: 'NEW', title: 'Auto-Routing Rules', desc: 'Round-robin by branch, source, or service requirement for new / webhook leads.', x: 185, y: 230, w: 255, h: 86, module: 'Automation', source: 'NEW: AutomationRule model' },

      { id: 'pw4', type: 'external', status: 'CHANGED', title: 'WhatsApp Adapter Layer', desc: 'Meta Cloud API (official webhooks) + legacy waclient.com backwards-compatible.', x: 655, y: 95, w: 250, h: 92, module: 'WhatsApp', source: 'NEW: services/whatsapp/' },
      { id: 'pw5', type: 'system', status: 'NEW', title: 'Inbound Webhook Sync', desc: 'Receives client replies + sent/delivered/read receipts. Matches tenant & lead phone.', x: 935, y: 95, w: 250, h: 92, module: 'Webhooks', source: 'NEW: /webhooks/whatsapp/meta' },
      { id: 'pw6', type: 'outcome', status: 'NEW', title: 'Threaded 2-Way Chat Drawer', desc: 'Live whatsapp:message Socket event updates unread badges inside Lead & Inbox.', x: 790, y: 230, w: 265, h: 86, module: 'Inbox', source: 'NEW: Lead Drawer Chat tab' }
    ],
    edges: [
      { id: 'e1', source: 'pw1', target: 'pw2', label: 'Configures' },
      { id: 'e2', source: 'pw3', target: 'pw2', label: 'Places new lead' },
      { id: 'e3', source: 'pw2', target: 'pw4', label: 'Quick WA send' },
      { id: 'e4', source: 'pw4', target: 'pw5', label: 'Webhooks' },
      { id: 'e5', source: 'pw5', target: 'pw6', label: 'Live thread' },
      { id: 'e6', source: 'pw6', target: 'pw4', label: 'Rep replies', style: 'dashed' }
    ]
  },

  {
    id: 'proposed-copilot-portal2',
    code: '14',
    category: 'E. Proposed Future',
    kind: 'proposed',
    title: '[Proposed] Data-Aware Copilot & Client Portal 2.0',
    subtitle: 'Upgrades existing Gemini chatbot into a live CRM assistant and turns the read-only portal into a client approval engine.',
    groups: [
      { id: 'g-ai', title: 'Data-Aware Agency Copilot', x: 30, y: 50, w: 540, h: 310, color: '#8B5CF6' },
      { id: 'g-cp2', title: 'Client Portal 2.0 (Engagement)', x: 610, y: 50, w: 580, h: 310, color: '#FF5734' }
    ],
    nodes: [
      { id: 'cp1', type: 'user', status: 'CHANGED', title: 'Ask Live CRM Question', desc: 'e.g., "Stale deals > ₹50k?" or "Summarize PRJ-2001 for a client call."', x: 55, y: 95, w: 225, h: 88, module: 'Copilot', source: 'CHANGED: ChatbotWidget' },
      { id: 'cp2', type: 'system', status: 'NEW', title: 'RBAC Tool-Calling Layer', desc: 'Read-only tools (leads, follow-ups, projects) using tenant geminiApiKey or platform key.', x: 315, y: 95, w: 230, h: 88, module: 'AI Tools', source: 'NEW: chatbotController tools' },
      { id: 'cp3', type: 'action', status: 'NEW', title: 'AI Client Update Polish', desc: '1-click converts terse dev logs into warm, jargon-free client summary for portal/WA.', x: 185, y: 228, w: 255, h: 86, module: 'AI Writer', source: 'NEW: PostModal AI button' },

      { id: 'cp4', type: 'user', status: 'CHANGED', title: 'Client Portal + Receipts', desc: 'OTP / Magic Link. Records clientLastViewedAt & alerts PM when client checks progress.', x: 635, y: 95, w: 245, h: 88, module: 'Portal', source: 'CHANGED: ProjectPreview' },
      { id: 'cp5', type: 'decision', status: 'NEW', title: 'Approve / Request Changes', desc: 'Per-phase client sign-off + comments + separate Internal Only dev notes.', x: 915, y: 95, w: 250, h: 88, module: 'Approvals', source: 'NEW: ClientApproval model' },
      { id: 'cp6', type: 'outcome', status: 'NEW', title: 'Weekly Digest & Pay Link', desc: 'Friday automated digest + optional Stripe/Dodo milestone payment button.', x: 775, y: 228, w: 265, h: 86, module: 'Retention', source: 'NEW: Digest cron + links' }
    ],
    edges: [
      { id: 'e1', source: 'cp1', target: 'cp2', label: 'Scoped query' },
      { id: 'e2', source: 'cp2', target: 'cp3', label: 'Drafts update' },
      { id: 'e3', source: 'cp3', target: 'cp4', label: 'Publishes' },
      { id: 'e4', source: 'cp4', target: 'cp5', label: 'Reviews phase' },
      { id: 'e5', source: 'cp5', target: 'cp6', label: 'Sign-off trigger', style: 'dashed' }
    ]
  }
];
