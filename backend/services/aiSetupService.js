import axios from "axios";

// Permitted permission codes recognized by Clientmark
export const VALID_PERMISSION_CODES = [
  "view:dashboard-master",
  "add:lead",
  "view:lead-master",
  "view:lead",
  "update:lead",
  "delete:lead",
  "add:project",
  "view:project-master",
  "view:project",
  "add:branch",
  "view:branch",
  "update:branch",
  "delete:branch",
  "add:role",
  "view:role",
  "update:role",
  "delete:role",
  "view:user-master",
  "add:user",
  "view:user",
  "update:user",
  "delete:user",
  "view:profile",
  "view:setting-master",
  "view:theme-setting",
  "update:theme-setting",
  "view:site-setting",
  "update:site-setting",
  "view:whatsapp-setting",
  "view:report-master",
  "view:telecaller-lead-report",
  "view:bde-lead-report",
  "view:lead-status-report",
  "view:project-status-report",
  "view:whatsapp-chat-record",
];

// Rich, production-grade industry archetypes for deterministic local intelligence fallback
export const INDUSTRY_ARCHETYPES = {
  "IT Services / Software Development": {
    brandRecommendation: { accentColor: "#6366F1", themeName: "Royal Indigo" },
    summary: "Tailored for software engineering firms balancing custom sprints, client deliverables, and inbound deal pipelines.",
    recommendedModules: [
      { id: "projects", name: "Projects & Tasks", reason: "Track sprint deliverables, milestone completion, and developer allocations." },
      { id: "leads", name: "Lead Management", reason: "Capture client software requirements, manage discovery calls, and send proposals." },
      { id: "reports", name: "Analytics & Reports", reason: "Monitor project status reports and developer delivery metrics." },
      { id: "whatsapp", name: "WhatsApp Messaging", reason: "Automate sprint progress updates and client notifications." },
    ],
    departments: [
      { name: "Engineering & DevOps", code: "ENG", description: "Architecture, coding, and production software deployment." },
      { name: "Delivery & PMO", code: "PMO", description: "Sprint planning, milestone tracking, and client communications." },
      { name: "Sales & Client Solutions", code: "SALES", description: "Deal discovery, technical scoping, and account expansion." },
    ],
    roles: [
      {
        roleName: "Project Manager",
        departmentCode: "PMO",
        description: "Manages client deadlines, scope changes, and sprint delivery milestones.",
        defaultDashboard: "developer",
        permissions: [
          "view:project-master",
          "add:project",
          "view:project",
          "view:report-master",
          "view:project-status-report",
          "view:whatsapp-chat-record",
        ],
      },
      {
        roleName: "Software Engineer",
        departmentCode: "ENG",
        description: "Executes development milestones and updates technical deliverables.",
        defaultDashboard: "developer",
        permissions: [
          "view:project-master",
          "view:project",
          "view:project-status-report",
        ],
      },
      {
        roleName: "Account Executive (BDE)",
        departmentCode: "SALES",
        description: "Prospects high-value software contracts, delivers demos, and closes client agreements.",
        defaultDashboard: "sales",
        permissions: [
          "view:lead-master",
          "add:lead",
          "view:lead",
          "update:lead",
          "view:report-master",
          "view:bde-lead-report",
        ],
      },
    ],
    leadPipeline: {
      name: "Software Agency Pipeline",
      stages: [
        { name: "Inquiry", category: "open" },
        { name: "Technical Discovery", category: "in_progress" },
        { name: "Proposal & Architecture", category: "in_progress" },
        { name: "Contract Sent", category: "in_progress" },
        { name: "Closed Won", category: "won" },
        { name: "Closed Lost", category: "lost" },
      ],
    },
  },

  "Digital Marketing / SEO Agency": {
    brandRecommendation: { accentColor: "#E05E3A", themeName: "Terracotta Sunset" },
    summary: "Built for marketing agencies managing multi-channel ad campaigns, client retainers, and fast-paced inbound lead funnels.",
    recommendedModules: [
      { id: "leads", name: "Lead Management", reason: "Manage rapid lead qualification, outbound sales, and consultation bookings." },
      { id: "whatsapp", name: "WhatsApp Automation", reason: "Send instant booking confirmations, follow-up reminders, and campaign updates." },
      { id: "projects", name: "Campaign Deliverables", reason: "Coordinate copy, creatives, ad schedules, and SEO audit deliverables." },
      { id: "reports", name: "Performance Reports", reason: "Analyze caller conversion, sales revenue, and team velocity." },
    ],
    departments: [
      { name: "Client Growth & Sales", code: "SALES", description: "Outreach, lead discovery, and monthly retainer onboarding." },
      { name: "Campaign Operations", code: "OPS", description: "Media buying, creative delivery, and SEO deliverables." },
      { name: "Customer Success", code: "CS", description: "Client retention, quarterly reviews, and account communication." },
    ],
    roles: [
      {
        roleName: "Campaign Lead",
        departmentCode: "OPS",
        description: "Directs client campaign deliverables, creative assets, and performance milestones.",
        defaultDashboard: "workspace",
        permissions: [
          "view:project-master",
          "add:project",
          "view:project",
          "view:report-master",
          "view:project-status-report",
        ],
      },
      {
        roleName: "Sales Development Rep (SDR)",
        departmentCode: "SALES",
        description: "Engages prospects, dials inquiries, and schedules strategy consultations.",
        defaultDashboard: "telecalling",
        permissions: [
          "view:lead-master",
          "view:lead",
          "update:lead",
          "view:telecaller-lead-report",
          "view:whatsapp-chat-record",
        ],
      },
      {
        roleName: "Growth Strategist (BDE)",
        departmentCode: "SALES",
        description: "Pitches growth roadmaps and closes monthly recurring marketing retainers.",
        defaultDashboard: "sales",
        permissions: [
          "view:lead-master",
          "add:lead",
          "view:lead",
          "update:lead",
          "view:bde-lead-report",
        ],
      },
    ],
    leadPipeline: {
      name: "Agency Retainer Pipeline",
      stages: [
        { name: "New Lead", category: "open" },
        { name: "Audit Scheduled", category: "in_progress" },
        { name: "Strategy Pitch", category: "in_progress" },
        { name: "Retainer Agreement", category: "in_progress" },
        { name: "Onboarded", category: "won" },
      ],
    },
  },

  "Real Estate & Construction": {
    brandRecommendation: { accentColor: "#059669", themeName: "Emerald Architecture" },
    summary: "Engineered for real estate firms requiring high-volume property telecalling, site visit scheduling, and broker coordination.",
    recommendedModules: [
      { id: "leads", name: "Property Leads", reason: "Track property inquiries from portals, classify buyer intent, and record site visits." },
      { id: "whatsapp", name: "WhatsApp Follow-ups", reason: "Send property brochures, site location pins, and meeting confirmations." },
      { id: "reports", name: "Calling Telemetry", reason: "Detailed telecaller conversion metrics and daily call attempt breakdowns." },
      { id: "projects", name: "Project / Site Milestones", reason: "Track construction phase progress and unit handover schedules." },
    ],
    departments: [
      { name: "Direct Telecalling", code: "DIAL", description: "Inbound and outbound buyer qualification calls." },
      { name: "Field Sales & Site Visits", code: "FIELD", description: "Property walkthroughs, client negotiation, and booking advances." },
      { name: "Inventory & Construction", code: "PROP", description: "Unit allocation, builder coordination, and construction status." },
    ],
    roles: [
      {
        roleName: "Property Telecaller",
        departmentCode: "DIAL",
        description: "Dials buyer inquiries, qualifies budget requirements, and books site visits.",
        defaultDashboard: "telecalling",
        permissions: [
          "view:lead-master",
          "view:lead",
          "update:lead",
          "view:telecaller-lead-report",
          "view:whatsapp-chat-record",
        ],
      },
      {
        roleName: "Property Sales Advisor",
        departmentCode: "FIELD",
        description: "Conducts physical site tours, negotiates pricing, and closes property bookings.",
        defaultDashboard: "sales",
        permissions: [
          "view:lead-master",
          "add:lead",
          "view:lead",
          "update:lead",
          "view:bde-lead-report",
        ],
      },
    ],
    leadPipeline: {
      name: "Property Sales Pipeline",
      stages: [
        { name: "Fresh Inquiry", category: "open" },
        { name: "Telecall Connected", category: "in_progress" },
        { name: "Site Visit Scheduled", category: "in_progress" },
        { name: "Token / Advance Paid", category: "won" },
        { name: "Not Interested", category: "lost" },
      ],
    },
  },

  "Financial Services & Consulting": {
    brandRecommendation: { accentColor: "#0284C7", themeName: "Ocean Trust" },
    summary: "Configured for professional consulting and advisory firms prioritizing client compliance, proposal tracking, and confidentiality.",
    recommendedModules: [
      { id: "leads", name: "Advisory Inquiries", reason: "Manage confidential client consultations and advisory requests." },
      { id: "projects", name: "Client Engagements", reason: "Track audit deliverables, advisory phases, and regulatory filings." },
      { id: "reports", name: "Consulting Velocity", reason: "Engagement profitability and advisor capacity reports." },
    ],
    departments: [
      { name: "Client Advisory & Practice", code: "ADV", description: "Senior consultation, financial planning, and audit deliverables." },
      { name: "Business Development", code: "BD", description: "Institutional relationships, RFPs, and corporate retainer sales." },
      { name: "Operations & Compliance", code: "OPS", description: "KYC verification, regulatory documentation, and invoicing." },
    ],
    roles: [
      {
        roleName: "Senior Consultant",
        departmentCode: "ADV",
        description: "Directs client engagement deliverables, strategic roadmaps, and audits.",
        defaultDashboard: "workspace",
        permissions: [
          "view:project-master",
          "add:project",
          "view:project",
          "view:report-master",
          "view:project-status-report",
        ],
      },
      {
        roleName: "Practice Associate",
        departmentCode: "ADV",
        description: "Assists with research, documentation, and phase milestone updates.",
        defaultDashboard: "developer",
        permissions: [
          "view:project-master",
          "view:project",
        ],
      },
    ],
    leadPipeline: {
      name: "Consulting Engagement Pipeline",
      stages: [
        { name: "RFP Received", category: "open" },
        { name: "Discovery Consultation", category: "in_progress" },
        { name: "Engagement Proposal", category: "in_progress" },
        { name: "Retainer Signed", category: "won" },
      ],
    },
  },

  "Default": {
    brandRecommendation: { accentColor: "#E05E3A", themeName: "Clientmark Terracotta" },
    summary: "Balanced general business workspace covering customer inquiries, operational tasks, team roles, and milestone tracking.",
    recommendedModules: [
      { id: "leads", name: "Lead Management", reason: "Organize client contacts, sales opportunities, and deal follow-ups." },
      { id: "projects", name: "Projects & Tasks", reason: "Manage team tasks, milestones, and client project delivery." },
      { id: "reports", name: "Performance Reports", reason: "Monitor business growth, conversion rates, and team activity." },
      { id: "whatsapp", name: "WhatsApp Communication", reason: "Send fast client updates and automated follow-ups." },
    ],
    departments: [
      { name: "Operations & Delivery", code: "OPS", description: "Core service execution and client satisfaction." },
      { name: "Sales & Client Relations", code: "SALES", description: "Inquiry handling and customer relationship management." },
    ],
    roles: [
      {
        roleName: "Operations Coordinator",
        departmentCode: "OPS",
        description: "Oversees daily workflows, project milestones, and team deliverables.",
        defaultDashboard: "workspace",
        permissions: [
          "view:project-master",
          "add:project",
          "view:project",
          "view:report-master",
          "view:project-status-report",
        ],
      },
      {
        roleName: "Client Relations Lead",
        departmentCode: "SALES",
        description: "Manages prospect inquiries, client follow-ups, and sales progress.",
        defaultDashboard: "sales",
        permissions: [
          "view:lead-master",
          "add:lead",
          "view:lead",
          "update:lead",
          "view:report-master",
          "view:bde-lead-report",
        ],
      },
    ],
    leadPipeline: {
      name: "Standard Sales Funnel",
      stages: [
        { name: "New", category: "open" },
        { name: "Contacted", category: "in_progress" },
        { name: "Proposal Sent", category: "in_progress" },
        { name: "Closed Won", category: "won" },
        { name: "Closed Lost", category: "lost" },
      ],
    },
  },
};

/**
 * Filter and validate permissions returned by AI to guarantee only safe,
 * known permission codes are applied to the database.
 */
const sanitizePermissions = (permissions) => {
  if (!Array.isArray(permissions)) return ["view:profile"];
  const sanitized = permissions.filter((code) => VALID_PERMISSION_CODES.includes(code));
  if (!sanitized.includes("view:profile")) {
    sanitized.push("view:profile");
  }
  return sanitized;
};

/**
 * Synthesize an industry blueprint using either Gemini LLM or deterministic archetypes.
 */
export const generateWorkspaceBlueprint = async ({
  companyName = "Organization",
  industry = "Other Business Services",
  teamSize = "2-5",
  primaryGoals = [],
  customNotes = "",
}) => {
  // Choose base archetype
  const archetype =
    INDUSTRY_ARCHETYPES[industry] ||
    INDUSTRY_ARCHETYPES["Default"];

  const geminiApiKey = process.env.GEMINI_API_KEY;

  if (geminiApiKey) {
    try {
      const prompt = `You are the Clientmark SaaS Setup Copilot.
Generate a tailored organization workspace blueprint for a company with the following characteristics:
- Company Name: "${companyName}"
- Industry / Niche: "${industry}"
- Team Size: "${teamSize}" members
- Primary Business Goals: ${JSON.stringify(primaryGoals)}
- Custom Notes from Admin: "${customNotes}"

AVAILABLE SYSTEM PERMISSIONS (You MUST ONLY choose from this exact list):
${JSON.stringify(VALID_PERMISSION_CODES)}

Return a strict JSON object adhering EXACTLY to this schema (no markdown, no backticks, pure JSON):
{
  "industry": "${industry}",
  "summary": "1-2 sentence executive explanation of why this configuration fits the organization",
  "recommendedModules": [
    { "id": "leads|projects|reports|whatsapp", "name": "Module Title", "reason": "Why this company needs it" }
  ],
  "departments": [
    { "name": "Department Name", "code": "2-5 uppercase letters", "description": "Short description" }
  ],
  "roles": [
    {
      "roleName": "Specific Job Title",
      "departmentCode": "matching one of the departments above",
      "description": "Responsibility summary",
      "defaultDashboard": "workspace|sales|telecalling|developer",
      "permissions": ["array of valid permission codes from the provided list"]
    }
  ],
  "leadPipeline": {
    "name": "Pipeline Name",
    "stages": [
      { "name": "Stage Name", "category": "open|in_progress|won|lost" }
    ]
  },
  "brandRecommendation": {
    "accentColor": "#HEX",
    "themeName": "Name"
  }
}`;

      const candidateModels = ["gemini-3.5-flash-lite", "gemini-3.6-flash"];
      for (const modelName of candidateModels) {
        try {
          const response = await axios.post(
            `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${geminiApiKey}`,
            {
              contents: [{ role: "user", parts: [{ text: prompt }] }],
              generationConfig: {
                temperature: 0.3,
                maxOutputTokens: 1200,
                responseMimeType: "application/json",
              },
            },
            { timeout: 12000 }
          );

          const rawText = response.data?.candidates?.[0]?.content?.parts?.[0]?.text;
          if (rawText) {
            const parsed = JSON.parse(rawText);
            // Validate & sanitize permissions
            if (Array.isArray(parsed.roles)) {
              parsed.roles = parsed.roles.map((r) => ({
                ...r,
                permissions: sanitizePermissions(r.permissions),
              }));
            }
            if (parsed.departments && parsed.roles) {
              return {
                ...parsed,
                source: "gemini_ai",
              };
            }
          }
        } catch (modelErr) {
          console.warn(`[AISetupService] Model ${modelName} failed:`, modelErr.message);
        }
      }
    } catch (llmErr) {
      console.warn("[AISetupService] LLM generation failed, falling back to archetype engine:", llmErr.message);
    }
  }

  // Fallback: Deterministic archetype synthesis
  return {
    industry,
    summary: `${companyName}: ${archetype.summary}`,
    recommendedModules: archetype.recommendedModules,
    departments: archetype.departments,
    roles: archetype.roles.map((r) => ({
      ...r,
      permissions: sanitizePermissions(r.permissions),
    })),
    leadPipeline: archetype.leadPipeline,
    brandRecommendation: archetype.brandRecommendation,
    source: "archetype_engine",
  };
};

export default {
  generateWorkspaceBlueprint,
  VALID_PERMISSION_CODES,
  INDUSTRY_ARCHETYPES,
};
