import express from "express";
import { authUser, authAccess } from "../middlewares/authMiddleware.js";
import tenantMiddleware from "../middlewares/tenantMiddleware.js";
import {
  createDepartment,
  getDepartmentList,
  updateDepartment,
  deleteDepartment,
} from "../controllers/departmentController.js";

const departmentRouter = express.Router();

// ── Protected Routes (Strictly Tenant Isolated) ──
departmentRouter.use(authUser, tenantMiddleware);

departmentRouter.post("/create", authAccess("add:user", "add:role"), createDepartment);
departmentRouter.get("/list", authAccess("view:user", "view:role"), getDepartmentList);
departmentRouter.put("/update", authAccess("update:user", "update:role"), updateDepartment);
departmentRouter.delete("/delete", authAccess("delete:user", "delete:role"), deleteDepartment);

export default departmentRouter;
