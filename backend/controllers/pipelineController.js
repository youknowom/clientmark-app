import PipelineModel from "../models/pipelineModel.js";
import StageModel from "../models/stageModel.js";
import LeadModel from "../models/leadModel.js";

// Canonical default stages for new or unconfigured tenants
export const DEFAULT_STAGE_SPECS = [
  {
    name: "New",
    slug: "new",
    order: 0,
    category: "open",
    color: { bg: "#F3F4F6", tx: "#374151" },
    isSystemStage: true,
  },
  {
    name: "Telecalling",
    slug: "telecalling",
    order: 1,
    category: "in_progress",
    color: { bg: "#EFF6FF", tx: "#1D4ED8" },
    isSystemStage: true,
  },
  {
    name: "Sales / Negotiation",
    slug: "sales",
    order: 2,
    category: "in_progress",
    color: { bg: "#EEF2FF", tx: "#4338CA" },
    isSystemStage: true,
  },
  {
    name: "Closed Won",
    slug: "closed",
    order: 3,
    category: "won",
    color: { bg: "#ECFDF5", tx: "#047857" },
    isSystemStage: true,
  },
  {
    name: "Lost / Closed",
    slug: "lost",
    order: 4,
    category: "lost",
    color: { bg: "#FEF2F2", tx: "#B91C1C" },
    isSystemStage: false,
  },
];

/**
 * Idempotently ensures a tenant has at least one default pipeline and initial stages
 */
export const ensureDefaultPipeline = async (tenantId, createdById = null) => {
  let defaultPipeline = await PipelineModel.findOne({ tenantId, isDefault: true });

  if (!defaultPipeline) {
    defaultPipeline = await PipelineModel.findOne({ tenantId });
  }

  if (!defaultPipeline) {
    defaultPipeline = await PipelineModel.create({
      tenantId,
      name: "Default Sales Pipeline",
      description: "Standard end-to-end sales and conversion process.",
      isDefault: true,
      isActive: true,
      createdById,
    });
  }

  // Ensure stages exist for this pipeline
  const stageCount = await StageModel.countDocuments({
    tenantId,
    pipelineId: defaultPipeline._id,
  });

  if (stageCount === 0) {
    const stagesToInsert = DEFAULT_STAGE_SPECS.map((spec) => ({
      ...spec,
      tenantId,
      pipelineId: defaultPipeline._id,
    }));
    await StageModel.insertMany(stagesToInsert);
  }

  const stages = await StageModel.find({
    tenantId,
    pipelineId: defaultPipeline._id,
  }).sort({ order: 1 });

  return {
    ...defaultPipeline.toObject(),
    stages,
  };
};

// GET /pipeline/list
export const getPipelines = async (req, res) => {
  try {
    const tenantId = req.tenantId || req.user?.tenantId;
    if (!tenantId) {
      return res.status(400).json({ message: "Tenant identifier required", success: false });
    }

    let pipelines = await PipelineModel.find({ tenantId, isActive: true }).sort({ isDefault: -1, createdAt: 1 });

    if (!pipelines || pipelines.length === 0) {
      const initialized = await ensureDefaultPipeline(tenantId, req.user?._id);
      return res.status(200).json({
        message: "Default pipeline initialized",
        success: true,
        data: [initialized],
      });
    }

    // Attach stages and active lead count to each pipeline
    const pipelineData = await Promise.all(
      pipelines.map(async (p) => {
        const stages = await StageModel.find({ tenantId, pipelineId: p._id })
          .sort({ order: 1 })
          .populate("allowedAssigneeRoles", "roleName");

        // Aggregate lead counts per stage
        const counts = await LeadModel.aggregate([
          { $match: { tenantId, stageId: { $in: stages.map((s) => s._id) } } },
          { $group: { _id: "$stageId", totalLeads: { $sum: 1 } } },
        ]);

        const countMap = new Map(counts.map((c) => [c._id.toString(), c.totalLeads]));

        const stagesWithCounts = stages.map((s) => ({
          ...s.toObject(),
          leadCount: countMap.get(s._id.toString()) || 0,
        }));

        return {
          ...p.toObject(),
          stages: stagesWithCounts,
        };
      })
    );

    return res.status(200).json({
      message: "Pipelines retrieved successfully",
      success: true,
      data: pipelineData,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message, success: false });
  }
};

// POST /pipeline/create
export const createPipeline = async (req, res) => {
  try {
    const tenantId = req.tenantId || req.user?.tenantId;
    const { name, description, stages } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({ message: "Pipeline name is required", success: false });
    }

    const newPipeline = await PipelineModel.create({
      tenantId,
      name: name.trim(),
      description: description?.trim() || "",
      isDefault: false,
      isActive: true,
      createdById: req.user?._id || null,
    });

    let createdStages = [];
    if (Array.isArray(stages) && stages.length > 0) {
      const stageDocs = stages.map((st, idx) => ({
        tenantId,
        pipelineId: newPipeline._id,
        name: st.name?.trim() || `Stage ${idx + 1}`,
        slug: (st.slug || st.name || `stage_${idx}`).toLowerCase().replace(/[^a-z0-9]/g, "_"),
        order: typeof st.order === "number" ? st.order : idx,
        category: ["open", "in_progress", "won", "lost"].includes(st.category) ? st.category : "open",
        color: st.color || { bg: "#F3F4F6", tx: "#374151" },
        allowedAssigneeRoles: Array.isArray(st.allowedAssigneeRoles) ? st.allowedAssigneeRoles : [],
      }));
      createdStages = await StageModel.insertMany(stageDocs);
    } else {
      const defaultDocs = DEFAULT_STAGE_SPECS.map((spec) => ({
        ...spec,
        tenantId,
        pipelineId: newPipeline._id,
      }));
      createdStages = await StageModel.insertMany(defaultDocs);
    }

    return res.status(201).json({
      message: "Pipeline created successfully",
      success: true,
      data: {
        ...newPipeline.toObject(),
        stages: createdStages,
      },
    });
  } catch (error) {
    return res.status(500).json({ message: error.message, success: false });
  }
};

// PUT /pipeline/:id
export const updatePipeline = async (req, res) => {
  try {
    const tenantId = req.tenantId || req.user?.tenantId;
    const { id } = req.params;
    const { name, description, isDefault } = req.body;

    const pipeline = await PipelineModel.findOne({ _id: id, tenantId });
    if (!pipeline) {
      return res.status(404).json({ message: "Pipeline not found", success: false });
    }

    if (name) pipeline.name = name.trim();
    if (typeof description === "string") pipeline.description = description.trim();

    if (isDefault === true) {
      // Unset previous default
      await PipelineModel.updateMany({ tenantId, isDefault: true }, { isDefault: false });
      pipeline.isDefault = true;
    }

    await pipeline.save();

    return res.status(200).json({
      message: "Pipeline updated successfully",
      success: true,
      data: pipeline,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message, success: false });
  }
};

// DELETE /pipeline/:id
export const deletePipeline = async (req, res) => {
  try {
    const tenantId = req.tenantId || req.user?.tenantId;
    const { id } = req.params;

    const pipeline = await PipelineModel.findOne({ _id: id, tenantId });
    if (!pipeline) {
      return res.status(404).json({ message: "Pipeline not found", success: false });
    }

    if (pipeline.isDefault) {
      return res.status(400).json({
        message: "Cannot delete the default workspace pipeline",
        success: false,
      });
    }

    const linkedLeadsCount = await LeadModel.countDocuments({ tenantId, pipelineId: id });
    if (linkedLeadsCount > 0) {
      return res.status(400).json({
        message: `Cannot delete pipeline with ${linkedLeadsCount} active lead(s). Reassign them first.`,
        success: false,
      });
    }

    await StageModel.deleteMany({ tenantId, pipelineId: id });
    await PipelineModel.deleteOne({ _id: id, tenantId });

    return res.status(200).json({
      message: "Pipeline and stages deleted successfully",
      success: true,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message, success: false });
  }
};

// POST /pipeline/:id/stage
export const createStage = async (req, res) => {
  try {
    const tenantId = req.tenantId || req.user?.tenantId;
    const { id: pipelineId } = req.params;
    const { name, category, color, allowedAssigneeRoles } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({ message: "Stage name is required", success: false });
    }

    const pipeline = await PipelineModel.findOne({ _id: pipelineId, tenantId });
    if (!pipeline) {
      return res.status(404).json({ message: "Pipeline not found", success: false });
    }

    const highestOrderStage = await StageModel.findOne({ tenantId, pipelineId })
      .sort({ order: -1 })
      .select("order");
    const nextOrder = (highestOrderStage?.order ?? -1) + 1;

    const slug = name
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]/g, "_")
      .slice(0, 30);

    const newStage = await StageModel.create({
      tenantId,
      pipelineId,
      name: name.trim(),
      slug: `${slug}_${Date.now().toString(36)}`,
      order: nextOrder,
      category: ["open", "in_progress", "won", "lost"].includes(category) ? category : "in_progress",
      color: color || { bg: "#EFF6FF", tx: "#1D4ED8" },
      allowedAssigneeRoles: Array.isArray(allowedAssigneeRoles) ? allowedAssigneeRoles : [],
      isSystemStage: false,
    });

    return res.status(201).json({
      message: "Stage created successfully",
      success: true,
      data: newStage,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message, success: false });
  }
};

// PUT /pipeline/stage/:stageId
export const updateStage = async (req, res) => {
  try {
    const tenantId = req.tenantId || req.user?.tenantId;
    const { stageId } = req.params;
    const { name, category, color, allowedAssigneeRoles } = req.body;

    const stage = await StageModel.findOne({ _id: stageId, tenantId });
    if (!stage) {
      return res.status(404).json({ message: "Stage not found", success: false });
    }

    if (name) stage.name = name.trim();
    if (["open", "in_progress", "won", "lost"].includes(category)) stage.category = category;
    if (color) stage.color = color;
    if (Array.isArray(allowedAssigneeRoles)) stage.allowedAssigneeRoles = allowedAssigneeRoles;

    await stage.save();

    return res.status(200).json({
      message: "Stage updated successfully",
      success: true,
      data: stage,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message, success: false });
  }
};

// POST /pipeline/stage/reorder
export const reorderStages = async (req, res) => {
  try {
    const tenantId = req.tenantId || req.user?.tenantId;
    const { stages } = req.body; // Array of { stageId, order }

    if (!Array.isArray(stages)) {
      return res.status(400).json({ message: "Invalid stages array", success: false });
    }

    const bulkOps = stages.map((item) => ({
      updateOne: {
        filter: { _id: item.stageId, tenantId },
        update: { $set: { order: item.order } },
      },
    }));

    if (bulkOps.length > 0) {
      await StageModel.bulkWrite(bulkOps);
    }

    return res.status(200).json({
      message: "Stages reordered successfully",
      success: true,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message, success: false });
  }
};

// DELETE /pipeline/stage/:stageId
export const deleteStage = async (req, res) => {
  try {
    const tenantId = req.tenantId || req.user?.tenantId;
    const { stageId } = req.params;

    const stage = await StageModel.findOne({ _id: stageId, tenantId });
    if (!stage) {
      return res.status(404).json({ message: "Stage not found", success: false });
    }

    if (stage.isSystemStage) {
      return res.status(400).json({
        message: "Cannot delete built-in system stage",
        success: false,
      });
    }

    const leadCount = await LeadModel.countDocuments({ tenantId, stageId });
    if (leadCount > 0) {
      return res.status(400).json({
        message: `Cannot delete stage containing ${leadCount} lead(s). Move them to another stage first.`,
        success: false,
      });
    }

    await StageModel.deleteOne({ _id: stageId, tenantId });

    return res.status(200).json({
      message: "Stage deleted successfully",
      success: true,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message, success: false });
  }
};
