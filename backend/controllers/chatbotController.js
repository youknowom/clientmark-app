import axios from "axios";
import jwt from "jsonwebtoken";
import ChatbotConversationModel from "../models/chatbotConversationModel.js";
import TenantModel from "../models/tenantModel.js";
import PlanModel from "../models/planModel.js";
import UserModel from "../models/userModel.js";
import LeadModel from "../models/leadModel.js";
import ProjectModel from "../models/projectModel.js";
import BranchModel from "../models/branchModel.js";
import { sendTextMail } from "../services/mailService.js";

// Build live workspace diagnostics for context-aware troubleshooting
const buildWorkspaceDiagnostics = async (req) => {
  const user = req.user;
  const tenantId = req.tenantId || user?.tenantId?._id || user?.tenantId;
  const roleName = user?.roleId?.roleName || "Team Member";
  const permissions = Array.isArray(user?.roleId?.permissions) ? user.roleId.permissions : [];

  const diag = {
    userName: user?.fullName || "User",
    userEmail: user?.email || "",
    roleName,
    permissionsCount: permissions.length,
    permissions,
    companyName: "Workspace",
    workspaceSlug: "",
    planName: "Free",
    limits: {},
    usage: { users: 0, leads: 0, projects: 0, branches: 0 },
  };

  if (!tenantId) return diag;

  try {
    const [tenant, usersCount, leadsCount, projectsCount, branchesCount] = await Promise.all([
      TenantModel.findById(tenantId).select("companyName slug status planId").lean(),
      UserModel.countDocuments({ tenantId }),
      LeadModel.countDocuments({ tenantId }),
      ProjectModel.countDocuments({ tenantId }),
      BranchModel.countDocuments({ tenantId }),
    ]);

    if (tenant) {
      diag.companyName = tenant.companyName || "Workspace";
      diag.workspaceSlug = tenant.slug || "";
      diag.status = tenant.status || "Active";
      if (tenant.planId) {
        const plan = await PlanModel.findById(tenant.planId).select("planName limits").lean();
        if (plan) {
          diag.planName = plan.planName || "Free";
          diag.limits = plan.limits || {};
        }
      }
    }
    diag.usage = {
      users: usersCount,
      leads: leadsCount,
      projects: projectsCount,
      branches: branchesCount,
    };
  } catch (err) {
    console.warn("Diagnostics lookup warning:", err.message);
  }
  return diag;
};

// CRM System Knowledge Base for Local Intelligence Fallback
const CRM_KNOWLEDGE = [
  {
    keywords: ["lead", "pipeline", "inquiry", "prospect", "contact", "calling", "telecaller"],
    reply:
      "To manage & troubleshoot **Leads & Pipelines**:\n• Go to **Leads → All Leads** (or toggle **Pipeline Board**) to view and drag deals across stages.\n• Click **+ Add Lead** to create a lead (`SCM/YY/...`). If a duplicate mobile error (`409`) appears, search for that mobile in **All Leads**.\n• Click **Call** on any lead to log call status (`Connected`, `Follow-up`) and advance stages.",
  },
  {
    keywords: ["whatsapp", "message", "chat", "template", "otp", "portal"],
    reply:
      "For **WhatsApp & Client Portal OTP** issues:\n• Configure your WhatsApp Business credentials & message templates under **Settings → WhatsApp Integration**.\n• For **Client Portal** (`/project-preview/...`), clients verify via OTP sent to their registered mobile number.\n• If a client doesn't receive OTP, verify their mobile number (with country code) in **Project Details** and check **WhatsApp Chat Logs** under **Reports**.",
  },
  {
    keywords: ["project", "milestone", "delivery", "task", "phase", "developer", "progress"],
    reply:
      "To manage & troubleshoot **Projects**:\n• Go to **Projects → All Projects** or **Create Project**.\n• Assign a Project Manager and Developers so team members see the project in their workspace.\n• Open **Project Details → Add Progress** to post phase updates, which also appear in the client's live **Preview** link.",
  },
  {
    keywords: ["role", "permission", "user", "invite", "branch", "hidden", "403", "access", "locked"],
    reply:
      "For **Roles, Permissions & Team Access**:\n• Non-Admin roles (`Developer`, `BDE`, `Telecaller`) only see modules granted to their role in **Settings → Roles & Permissions**.\n• To invite staff, first ensure at least one **Branch** exists under **Users → Branches**, then invite via **Users → Add User** or **Invite**.\n• Note: **Billing** and **Settings** are restricted to Workspace Admins.",
  },
  {
    keywords: ["price", "pricing", "plan", "cost", "subscription", "upgrade", "billing", "dodo", "promo", "coupon", "limit"],
    reply:
      "Clientmark Plans & Billing (**Dodo Payments**):\n• **Free (₹0):** 3 users, 100 leads, 1 branch, 5 projects.\n• **Starter (₹999/mo):** 10 users, 1,000 leads, 2 branches, 20 projects, WhatsApp & Reports.\n• **Professional (₹2,499/mo):** 25 users, 10,000 leads, 5 branches, 100 projects, API access.\n• **Enterprise (₹4,999/mo):** Unlimited scale.\n• Visit **Billing** (Admin only) to switch Monthly/Annual, apply a promo code, or open the Customer Portal.",
  },
  {
    keywords: ["brand", "color", "theme", "logo", "favicon", "domain", "site"],
    reply:
      "Customize your workspace in **Settings → Theme & Brand Colors** and **Site & Domain Config**:\n• Update your company name, logo, favicon, and accent color.\n• Changes apply across your workspace and Client Portal.",
  },
  {
    keywords: ["hello", "hi", "hey", "good morning", "good afternoon", "good evening"],
    reply:
      "Hi! I'm your **Clientmark Support Assistant**. Ask me anything about Leads, Projects, Client Portal OTP, WhatsApp, Roles & Permissions, or Billing — or click **Talk to Human** anytime.",
  },
  {
    keywords: ["human", "support", "agent", "ticket", "contact", "bug", "error", "stuck", "help"],
    reply:
      "I can help troubleshoot right here, or connect you to our team!\n• Describe the exact error message or page where you're stuck.\n• Or click **Talk to Human** below to send a support ticket (with your workspace diagnostics) directly to `support@clientmark.app`.",
  },
];

// Helper to determine intelligent local fallback answer with live workspace context
const getLocalFallbackReply = (query, diag) => {
  const normalized = query.toLowerCase();

  if (normalized.includes("limit") || normalized.includes("usage") || normalized.includes("my plan")) {
    const l = diag?.limits || {};
    const u = diag?.usage || {};
    return `Here is your live workspace status for **${diag.companyName}** (**${diag.planName}** plan, Role: **${diag.roleName}**):\n• **Team Members:** ${u.users} / ${l.maxUsers === -1 ? "Unlimited" : (l.maxUsers ?? 3)}\n• **Leads:** ${u.leads} / ${l.maxLeads === -1 ? "Unlimited" : (l.maxLeads ?? 100)}\n• **Projects:** ${u.projects} / ${l.maxProjects === -1 ? "Unlimited" : (l.maxProjects ?? 5)}\n• **Branches:** ${u.branches} / ${l.maxBranches === -1 ? "Unlimited" : (l.maxBranches ?? 1)}\nIf you hit a limit, an Admin can upgrade under **Billing**.`;
  }

  for (const item of CRM_KNOWLEDGE) {
    if (item.keywords.some((k) => normalized.includes(k))) {
      return item.reply;
    }
  }
  return (
    `I'm your **Clientmark Support Assistant** (you're signed in as **${diag?.roleName || "User"}** on the **${diag?.planName || "Free"}** plan). Ask me how to troubleshoot Leads, Projects, Client Portal OTP, WhatsApp, Roles, or Billing — or click **Talk to Human** if you need direct engineering support.`
  );
};

// Helper to extract user/tenant info if token exists
const extractUserContext = (req) => {
  const authHeader = req.headers["authorization"];
  if (authHeader && authHeader.startsWith("Bearer ")) {
    try {
      const token = authHeader.split(" ")[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      return {
        userId: decoded.userId || null,
        tenantId: decoded.tenantId || null,
      };
    } catch {
      return { userId: null, tenantId: null };
    }
  }
  return { userId: null, tenantId: null };
};

// ── Send Message / AI Chat Handler ─────────────────────────────────────────
export const handleChatMessage = async (req, res) => {
  try {
    const { message, sessionId, history = [], currentPath = "" } = req.body;
    if (!message || !message.trim()) {
      return res.status(400).json({ success: false, message: "Message is required." });
    }

    const { userId, tenantId } = extractUserContext(req);
    const diag = await buildWorkspaceDiagnostics(req);
    const activeSessionId = sessionId || `sess_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;

    let botReply = "";
    const geminiApiKey = process.env.GEMINI_API_KEY;

    if (geminiApiKey) {
      try {
        const l = diag.limits || {};
        const u = diag.usage || {};
        const systemPrompt = `You are the Clientmark SaaS Support & Troubleshooting AI Assistant.
Clientmark is a multi-tenant agency CRM & Client Portal platform with:
- Plans & Limits: Free (₹0: 3 users, 100 leads, 1 branch, 5 projects), Starter (₹999/mo: 10 users, 1,000 leads, 2 branches, 20 projects), Professional (₹2,499/mo: 25 users, 10,000 leads, 5 branches, 100 projects), Enterprise (₹4,999/mo: unlimited).
- Billing: Dodo Payments (Monthly/Annual, promo codes, Customer Portal; Dodo requires minimum $1.00 USD / ~₹90 INR). Only Admins can access Billing & Settings.
- Modules: Leads & Pipeline Board, Calling logs, Projects & Phase Timeline Progress, OTP-verified Client Portal (/project-preview/...), WhatsApp templates & chat logs, Team Invitations, Branches, Roles & 35 RBAC permissions, Reports.

Live Workspace Context for the user asking right now:
- User: ${diag.userName} (${diag.roleName}, ${diag.permissionsCount} permissions)
- Workspace: ${diag.companyName} (${diag.planName} plan, status: ${diag.status || "Active"})
- Current Page: ${currentPath || "Dashboard"}
- Live Usage: Users ${u.users}/${l.maxUsers === -1 ? "∞" : (l.maxUsers ?? 3)}, Leads ${u.leads}/${l.maxLeads === -1 ? "∞" : (l.maxLeads ?? 100)}, Projects ${u.projects}/${l.maxProjects === -1 ? "∞" : (l.maxProjects ?? 5)}, Branches ${u.branches}/${l.maxBranches === -1 ? "∞" : (l.maxBranches ?? 1)}

Instructions:
1. Diagnose their exact SaaS question or error using the live context above (e.g., if they hit a limit, say which limit; if a non-Admin asks about Billing/Settings, explain Admin role requirement).
2. Give concise, step-by-step actionable instructions using bullet points and **bold** UI labels.
3. If the issue sounds like an account/payment bug or they explicitly ask for human support, remind them they can click **Talk to Human** in the assistant to send a ticket to support@clientmark.app.`;

        // Format conversation history for Gemini API
        const contents = [
          { role: "user", parts: [{ text: systemPrompt }] },
          { role: "model", parts: [{ text: "Understood. I will diagnose and resolve Clientmark SaaS questions and troubleshooting issues using the user's live workspace context." }] },
        ];

        // Append recent history (up to last 6 messages)
        const recentHistory = history.slice(-6);
        for (const item of recentHistory) {
          contents.push({
            role: item.role === "assistant" ? "model" : "user",
            parts: [{ text: item.content }],
          });
        }

        // Append current message
        contents.push({ role: "user", parts: [{ text: message }] });

        const candidateModels = ['gemini-3.5-flash-lite', 'gemini-3.8-flash'];
        for (const modelName of candidateModels) {
          try {
            const response = await axios.post(
              `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${geminiApiKey}`,
              {
                contents,
                generationConfig: {
                  temperature: 0.7,
                  maxOutputTokens: 600,
                },
              },
              { timeout: 10000 }
            );

            botReply = response.data?.candidates?.[0]?.content?.parts?.[0]?.text;
            if (botReply) break;
          } catch (modelErr) {
            console.warn(`Model ${modelName} failed, trying next:`, modelErr.response?.data?.error?.message || modelErr.message);
          }
        }
      } catch (geminiError) {
        console.warn("Gemini API call failed, falling back to CRM knowledge engine:", geminiError.message);
      }
    }

    if (!botReply) {
      botReply = getLocalFallbackReply(message, diag);
    }

    // Persist conversation into additive collection
    try {
      await ChatbotConversationModel.findOneAndUpdate(
        { sessionId: activeSessionId },
        {
          $setOnInsert: {
            tenantId: tenantId || undefined,
            userId: userId || undefined,
            sessionId: activeSessionId,
          },
          $push: {
            messages: {
              $each: [
                { role: "user", content: message, timestamp: new Date() },
                { role: "assistant", content: botReply, timestamp: new Date() },
              ],
            },
          },
        },
        { upsert: true, new: true }
      );
    } catch (saveError) {
      console.warn("Could not save chatbot conversation:", saveError.message);
    }

    return res.status(200).json({
      success: true,
      reply: botReply,
      sessionId: activeSessionId,
    });
  } catch (error) {
    console.error("Error in handleChatMessage:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to generate reply",
      reply: "I'm having a momentary connection issue. Please feel free to ask again or check the documentation in your sidebar!",
    });
  }
};

// ── Get Chat History ───────────────────────────────────────────────────────
export const getChatHistory = async (req, res) => {
  try {
    const { sessionId } = req.params;
    if (!sessionId) {
      return res.status(400).json({ success: false, message: "Session ID required" });
    }

    const { tenantId } = extractUserContext(req);
    const conversation = await ChatbotConversationModel.findOne({
      sessionId,
      ...(tenantId ? { tenantId } : {}),
    });
    return res.status(200).json({
      success: true,
      messages: conversation?.messages || [],
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// ── Clear Chat History ─────────────────────────────────────────────────────
export const clearChatHistory = async (req, res) => {
  try {
    const { sessionId } = req.body;
    if (sessionId) {
      const { tenantId } = extractUserContext(req);
      await ChatbotConversationModel.deleteOne({
        sessionId,
        ...(tenantId ? { tenantId } : {}),
      });
    }
    return res.status(200).json({ success: true, message: "Chat cleared." });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// ── Escalate to Human Support ──────────────────────────────────────────────
export const escalateToHuman = async (req, res) => {
  try {
    const { subject, description, sessionId, currentPath = "" } = req.body;
    if (!subject?.trim() || !description?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please provide both a subject and details for our support team.",
      });
    }

    const { userId, tenantId } = extractUserContext(req);
    const diag = await buildWorkspaceDiagnostics(req);
    const activeSessionId = sessionId || `sess_${Date.now()}`;
    const ticketId = `CM-SUP-${Date.now().toString(36).toUpperCase()}`;
    const supportEmail = process.env.SUPPORT_EMAIL || process.env.PLATFORM_SMTP_USER || "support@clientmark.app";

    await ChatbotConversationModel.findOneAndUpdate(
      { sessionId: activeSessionId },
      {
        $setOnInsert: {
          tenantId: tenantId || undefined,
          userId: userId || undefined,
          sessionId: activeSessionId,
        },
        $push: {
          escalations: {
            ticketId,
            subject: subject.trim(),
            description: description.trim(),
            userEmail: diag.userEmail,
            userName: diag.userName,
            currentPath,
            status: "open",
          },
          messages: {
            role: "system",
            content: `Support ticket ${ticketId} created: ${subject.trim()}`,
          },
        },
      },
      { upsert: true, new: true }
    );

    const emailBody = [
      `Clientmark Support Escalation (${ticketId})`,
      `Workspace: ${diag.companyName} (${diag.planName})`,
      `User: ${diag.userName} <${diag.userEmail || "no-email"}> | Role: ${diag.roleName}`,
      `Page: ${currentPath || "N/A"}`,
      `Usage: Users ${diag.usage.users}, Leads ${diag.usage.leads}, Projects ${diag.usage.projects}, Branches ${diag.usage.branches}`,
      "",
      `Subject: ${subject.trim()}`,
      `Details:\n${description.trim()}`,
    ].join("\n");

    const mailRes = await sendTextMail({
      subject: `[${ticketId}] ${subject.trim()} — ${diag.companyName}`,
      toEmails: supportEmail,
      textMessage: emailBody,
      isPlatform: true,
    });

    return res.status(200).json({
      success: true,
      ticketId,
      emailSent: Boolean(mailRes?.success),
      supportEmail,
      message: `Ticket ${ticketId} logged for our team (${supportEmail}).`,
    });
  } catch (error) {
    console.error("Error escalating to human support:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};
