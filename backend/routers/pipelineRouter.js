import express from "express";
import {
  getPipelines,
  createPipeline,
  updatePipeline,
  deletePipeline,
  createStage,
  updateStage,
  reorderStages,
  deleteStage,
} from "../controllers/pipelineController.js";
import { authUser, authAccess } from "../middlewares/authMiddleware.js";
import tenantMiddleware from "../middlewares/tenantMiddleware.js";

const pipelineRouter = express.Router();

// Strict tenant boundary
pipelineRouter.use(authUser, tenantMiddleware);

// Read pipelines and stages (available to users with view:lead permission or workspace roles)
pipelineRouter.get("/list", getPipelines);

// Pipeline management (requires update:lead or manage settings)
pipelineRouter.post("/create", authAccess("update:lead", "view:setting-master"), createPipeline);
pipelineRouter.put("/:id", authAccess("update:lead", "view:setting-master"), updatePipeline);
pipelineRouter.delete("/:id", authAccess("delete:lead", "view:setting-master"), deletePipeline);

// Stage management
pipelineRouter.post("/:id/stage", authAccess("update:lead", "view:setting-master"), createStage);
pipelineRouter.put("/stage/:stageId", authAccess("update:lead", "view:setting-master"), updateStage);
pipelineRouter.post("/stage/reorder", authAccess("update:lead", "view:setting-master"), reorderStages);
pipelineRouter.delete("/stage/:stageId", authAccess("delete:lead", "view:setting-master"), deleteStage);

export default pipelineRouter;
