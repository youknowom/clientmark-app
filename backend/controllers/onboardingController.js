import WorkspacePreferencesModel from "../models/workspacePreferencesModel.js";
import LeadModel from "../models/leadModel.js";
import ProjectModel from "../models/projectModel.js";
import ThemeModel from "../models/themeModel.js";
import DepartmentModel from "../models/departmentModel.js";
import RoleModel from "../models/roleModel.js";
import TenantModel from "../models/tenantModel.js";
import { generateWorkspaceBlueprint } from "../services/aiSetupService.js";
import { ensureDefaultPipeline } from "./pipelineController.js";

// ── Get Onboarding Status ──────────────────────────────────────────────────
export const getOnboardingStatus = async (req, res) => {
  try {
    const tenantId = req.tenantId || req.user?.tenantId;
    if (!tenantId) {
      return res.status(403).json({ success: false, message: "Tenant ID required" });
    }

    const preferences = await WorkspacePreferencesModel.findOne({ tenantId });
    if (preferences && preferences.onboardingComplete) {
      return res.status(200).json({
        success: true,
        shouldShowOnboarding: false,
        preferences,
      });
    }

    // Check if workspace already has existing data (not a brand new workspace)
    const [leadCount, projectCount] = await Promise.all([
      LeadModel.countDocuments({ tenantId }),
      ProjectModel.countDocuments({ tenantId }),
    ]);

    const hasData = leadCount > 0 || projectCount > 0;
    // Show wizard only if onboarding has not been completed and workspace is empty or has zero leads
    const shouldShow = !preferences?.onboardingComplete && !hasData;

    return res.status(200).json({
      success: true,
      shouldShowOnboarding: shouldShow,
      preferences: preferences || null,
      leadCount,
      projectCount,
    });
  } catch (error) {
    console.error("Error in getOnboardingStatus:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// ── AI Setup Recommendation ────────────────────────────────────────────────
export const generateWorkspaceRecommendation = async (req, res) => {
  try {
    const tenantId = req.tenantId || req.user?.tenantId;
    if (!tenantId) {
      return res.status(403).json({ success: false, message: "Tenant ID required" });
    }

    const { companyName, industry, teamSize, primaryGoals, customNotes } = req.body;

    let orgName = companyName;
    if (!orgName) {
      const tenant = await TenantModel.findById(tenantId).select("companyName").lean();
      orgName = tenant?.companyName || "Organization";
    }

    const blueprint = await generateWorkspaceBlueprint({
      companyName: orgName,
      industry: industry || "Other Business Services",
      teamSize: teamSize || "2-5",
      primaryGoals: Array.isArray(primaryGoals) ? primaryGoals : [],
      customNotes: customNotes || "",
    });

    return res.status(200).json({
      success: true,
      blueprint,
    });
  } catch (error) {
    console.error("Error generating AI workspace recommendation:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// ── Apply Approved Workspace Blueprint ─────────────────────────────────────
export const applyWorkspaceBlueprint = async (req, res) => {
  try {
    const tenantId = req.tenantId || req.user?.tenantId;
    const userId = req.user?._id;

    if (!tenantId) {
      return res.status(403).json({ success: false, message: "Tenant ID required" });
    }

    const { blueprint } = req.body;
    if (!blueprint) {
      return res.status(400).json({ success: false, message: "Workspace blueprint is required." });
    }

    const departmentsCreated = [];
    const rolesCreated = [];

    // 1. Provision approved departments
    const deptCodeToId = {};
    if (Array.isArray(blueprint.departments)) {
      for (const d of blueprint.departments) {
        if (!d.name || !d.name.trim()) continue;
        const name = d.name.trim();
        const code = (d.code || "").trim().toUpperCase();

        let dept = await DepartmentModel.findOne({ tenantId, departmentName: name });
        if (!dept) {
          dept = await DepartmentModel.create({
            tenantId,
            departmentName: name,
            departmentCode: code,
            description: (d.description || "").trim(),
            isActive: true,
          });
          departmentsCreated.push(dept);
        }
        if (code) deptCodeToId[code] = dept._id;
        deptCodeToId[name.toLowerCase()] = dept._id;
      }
    }

    // 2. Provision approved roles
    if (Array.isArray(blueprint.roles)) {
      const existingRoles = await RoleModel.find({ tenantId }).sort({ priority: -1 }).lean();
      let nextPriority = (existingRoles[0]?.priority || 4) + 1;

      for (const r of blueprint.roles) {
        if (!r.roleName || !r.roleName.trim()) continue;
        const rName = r.roleName.trim();

        let existingRole = await RoleModel.findOne({ tenantId, roleName: rName });
        if (!existingRole) {
          const deptId =
            (r.departmentCode && deptCodeToId[r.departmentCode.trim().toUpperCase()]) ||
            (r.departmentName && deptCodeToId[r.departmentName.trim().toLowerCase()]) ||
            null;

          const createdRole = await RoleModel.create({
            tenantId,
            roleName: rName,
            priority: nextPriority++,
            departmentId: deptId,
            description: (r.description || "").trim(),
            defaultDashboard: r.defaultDashboard || "workspace",
            permissions: Array.isArray(r.permissions) ? r.permissions : ["view:profile"],
            isSystemRole: false,
          });
          rolesCreated.push(createdRole);
        }
      }
    }

    // 3. Update theme brand color
    const brandColor = blueprint.brandRecommendation?.accentColor;
    if (brandColor) {
      await ThemeModel.findOneAndUpdate(
        { tenantId },
        {
          $set: {
            tenantId,
            "mainTheme.secondaryColor": brandColor,
          },
        },
        { upsert: true }
      ).catch((err) => console.warn("Failed to sync theme color:", err.message));
    }

    // 4. Ensure workspace sales pipeline is initialized
    await ensureDefaultPipeline(tenantId, userId);

    // 5. Save preferences & complete onboarding
    const updatedPreferences = await WorkspacePreferencesModel.findOneAndUpdate(
      { tenantId },
      {
        $set: {
          tenantId,
          userId,
          industry: blueprint.industry || "",
          brandColor: brandColor || "#E05E3A",
          setupMode: "ai_assisted",
          appliedBlueprint: blueprint,
          onboardingComplete: true,
          completedAt: new Date(),
        },
      },
      { upsert: true, new: true }
    );

    return res.status(200).json({
      success: true,
      message: "Workspace customized successfully!",
      appliedSummary: {
        departmentsCount: departmentsCreated.length,
        rolesCount: rolesCreated.length,
        departments: departmentsCreated.map((d) => d.departmentName),
        roles: rolesCreated.map((r) => r.roleName),
      },
      preferences: updatedPreferences,
    });
  } catch (error) {
    console.error("Error applying workspace blueprint:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// ── Complete Onboarding (Manual / Legacy) ──────────────────────────────────
export const completeOnboarding = async (req, res) => {
  try {
    const tenantId = req.tenantId || req.user?.tenantId;
    const userId = req.user?._id;

    if (!tenantId) {
      return res.status(403).json({ success: false, message: "Tenant ID required" });
    }

    const {
      ownerRole,
      teamSize,
      primaryUseCases,
      industry,
      currentTools,
      brandColor,
    } = req.body;

    const updated = await WorkspacePreferencesModel.findOneAndUpdate(
      { tenantId },
      {
        $set: {
          tenantId,
          userId,
          ownerRole: ownerRole || "",
          teamSize: teamSize || "",
          primaryUseCases: Array.isArray(primaryUseCases) ? primaryUseCases : [],
          industry: industry || "",
          currentTools: currentTools || "",
          brandColor: brandColor || "#E05E3A",
          setupMode: "manual",
          onboardingComplete: true,
          completedAt: new Date(),
        },
      },
      { upsert: true, new: true }
    );

    if (brandColor) {
      await ThemeModel.findOneAndUpdate(
        { tenantId },
        {
          $set: {
            tenantId,
            "mainTheme.secondaryColor": brandColor,
          },
        },
        { upsert: true }
      ).catch((err) => console.warn("Failed to sync theme color:", err.message));
    }

    return res.status(200).json({
      success: true,
      message: "Onboarding completed successfully",
      preferences: updated,
    });
  } catch (error) {
    console.error("Error in completeOnboarding:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// ── Skip Onboarding ────────────────────────────────────────────────────────
export const skipOnboarding = async (req, res) => {
  try {
    const tenantId = req.tenantId || req.user?.tenantId;
    const userId = req.user?._id;

    if (!tenantId) {
      return res.status(403).json({ success: false, message: "Tenant ID required" });
    }

    const updated = await WorkspacePreferencesModel.findOneAndUpdate(
      { tenantId },
      {
        $set: {
          tenantId,
          userId,
          setupMode: "skipped",
          onboardingComplete: true,
          completedAt: new Date(),
        },
      },
      { upsert: true, new: true }
    );

    return res.status(200).json({
      success: true,
      message: "Onboarding skipped",
      preferences: updated,
    });
  } catch (error) {
    console.error("Error in skipOnboarding:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};
