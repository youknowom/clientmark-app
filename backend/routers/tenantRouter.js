import express from "express";
import { authUser } from "../middlewares/authMiddleware.js";
import tenantMiddleware from "../middlewares/tenantMiddleware.js";
import {
  registerTenant,
  getMyTenant,
  updateTenant,
} from "../controllers/tenantController.js";

const tenantRouter = express.Router();

// Public — registration
tenantRouter.post("/register", registerTenant);

// ── Protected Routes (Strictly Tenant Isolated) ──
tenantRouter.use(authUser, tenantMiddleware);

tenantRouter.get("/my-tenant", getMyTenant);
tenantRouter.put("/update", updateTenant);

export default tenantRouter;
