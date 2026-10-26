import mongoose from "mongoose";

const StageSchema = new mongoose.Schema(
  {
    tenantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "tenants",
      required: true,
      index: true,
    },
    pipelineId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "pipelines",
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    slug: {
      type: String,
      required: true,
      trim: true,
    },
    order: {
      type: Number,
      required: true,
      default: 0,
    },
    category: {
      type: String,
      enum: ["open", "in_progress", "won", "lost"],
      default: "open",
    },
    color: {
      bg: { type: String, default: "#F3F4F6" },
      tx: { type: String, default: "#374151" },
    },
    allowedAssigneeRoles: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "roles",
      },
    ],
    isSystemStage: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

StageSchema.index({ tenantId: 1, pipelineId: 1, order: 1 });
StageSchema.index({ tenantId: 1, slug: 1 });

const StageModel = mongoose.model("pipeline_stages", StageSchema);
export default StageModel;
