import DepartmentModel from "../models/departmentModel.js";
import UserModel from "../models/userModel.js";

// ── Create Department ───────────────────────────────────────────────────────
export const createDepartment = async (req, res) => {
  try {
    const tenantId = req.tenantId || req.user?.tenantId;
    if (!tenantId) {
      return res.status(403).json({ success: false, message: "Tenant ID required" });
    }

    const { departmentName, departmentCode, description, headOfDepartmentId } = req.body;

    if (!departmentName || !departmentName.trim()) {
      return res.status(400).json({ success: false, message: "Department name is required" });
    }

    const trimmedName = departmentName.trim();

    // Check duplicate per tenant
    const existing = await DepartmentModel.findOne({
      tenantId,
      departmentName: { $regex: new RegExp(`^${trimmedName}$`, "i") },
    });

    if (existing) {
      return res.status(400).json({
        success: false,
        message: `Department "${trimmedName}" already exists in this workspace.`,
      });
    }

    const department = await DepartmentModel.create({
      tenantId,
      departmentName: trimmedName,
      departmentCode: (departmentCode || "").trim().toUpperCase(),
      description: (description || "").trim(),
      headOfDepartmentId: headOfDepartmentId || null,
      isActive: true,
    });

    return res.status(201).json({
      success: true,
      message: "Department created successfully",
      department,
    });
  } catch (error) {
    console.error("Error creating department:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// ── Get Department List ────────────────────────────────────────────────────
export const getDepartmentList = async (req, res) => {
  try {
    const tenantId = req.tenantId || req.user?.tenantId;
    if (!tenantId) {
      return res.status(403).json({ success: false, message: "Tenant ID required" });
    }

    const departments = await DepartmentModel.find({ tenantId })
      .populate("headOfDepartmentId", "fullName email userName")
      .sort({ createdAt: -1 })
      .lean();

    // Attach user count to each department
    const departmentIds = departments.map((d) => d._id);
    const userCounts = await UserModel.aggregate([
      { $match: { tenantId, departmentId: { $in: departmentIds } } },
      { $group: { _id: "$departmentId", count: { $sum: 1 } } },
    ]);

    const countMap = {};
    userCounts.forEach((u) => {
      countMap[u._id.toString()] = u.count;
    });

    const enriched = departments.map((d) => ({
      ...d,
      memberCount: countMap[d._id.toString()] || 0,
    }));

    return res.status(200).json({
      success: true,
      data: enriched,
    });
  } catch (error) {
    console.error("Error fetching department list:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// ── Update Department ──────────────────────────────────────────────────────
export const updateDepartment = async (req, res) => {
  try {
    const tenantId = req.tenantId || req.user?.tenantId;
    const { departmentId, departmentName, departmentCode, description, headOfDepartmentId, isActive } = req.body;

    if (!departmentId) {
      return res.status(400).json({ success: false, message: "Department ID is required" });
    }

    const updateFields = {};
    if (departmentName !== undefined) updateFields.departmentName = departmentName.trim();
    if (departmentCode !== undefined) updateFields.departmentCode = departmentCode.trim().toUpperCase();
    if (description !== undefined) updateFields.description = description.trim();
    if (headOfDepartmentId !== undefined) updateFields.headOfDepartmentId = headOfDepartmentId || null;
    if (isActive !== undefined) updateFields.isActive = Boolean(isActive);

    const updated = await DepartmentModel.findOneAndUpdate(
      { _id: departmentId, tenantId },
      { $set: updateFields },
      { new: true }
    );

    if (!updated) {
      return res.status(404).json({ success: false, message: "Department not found" });
    }

    return res.status(200).json({
      success: true,
      message: "Department updated successfully",
      department: updated,
    });
  } catch (error) {
    console.error("Error updating department:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// ── Delete Department ──────────────────────────────────────────────────────
export const deleteDepartment = async (req, res) => {
  try {
    const tenantId = req.tenantId || req.user?.tenantId;
    const { departmentId } = req.query;

    if (!departmentId) {
      return res.status(400).json({ success: false, message: "Department ID is required" });
    }

    // Safety guard: ensure no active users belong to this department
    const userCount = await UserModel.countDocuments({ tenantId, departmentId });
    if (userCount > 0) {
      return res.status(400).json({
        success: false,
        message: `Cannot delete department: ${userCount} team member(s) are assigned to it. Reassign them first.`,
      });
    }

    const deleted = await DepartmentModel.findOneAndDelete({ _id: departmentId, tenantId });
    if (!deleted) {
      return res.status(404).json({ success: false, message: "Department not found" });
    }

    return res.status(200).json({
      success: true,
      message: "Department deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting department:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};
