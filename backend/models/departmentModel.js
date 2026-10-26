import mongoose from "mongoose";

const DepartmentSchema = new mongoose.Schema(
  {
    tenantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "tenants",
      required: true,
      index: true,
    },

    departmentName: {
      type: String,
      required: true,
      trim: true,
    },

    departmentCode: {
      type: String,
      trim: true,
      uppercase: true,
      default: "",
    },

    description: {
      type: String,
      trim: true,
      default: "",
    },

    headOfDepartmentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "users",
      default: null,
    },

    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

DepartmentSchema.index({ departmentName: 1, tenantId: 1 }, { unique: true });

const DepartmentModel = mongoose.model("departments", DepartmentSchema);

export default DepartmentModel;
