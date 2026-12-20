import express from "express";
import rateLimit from "express-rate-limit";
import { authUser, authAccess } from "../middlewares/authMiddleware.js";
import tenantMiddleware from "../middlewares/tenantMiddleware.js";
import {
  sendInvitation,
  getInvitationList,
  revokeInvitation,
  verifyInvitationToken,
  acceptInvitation,
} from "../controllers/invitationController.js";

const invitationRouter = express.Router();

const publicLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: "Too many invitation requests. Please try again later." },
});

// ── Public Routes (Unauthenticated Token Verification & Acceptance) ──
invitationRouter.get("/verify/:token", publicLimiter, verifyInvitationToken);
invitationRouter.get("/verify", publicLimiter, verifyInvitationToken);
invitationRouter.post("/accept", publicLimiter, acceptInvitation);

// ── Protected Routes (Strictly Tenant Isolated) ──
invitationRouter.use(authUser, tenantMiddleware);

invitationRouter.post("/send", authAccess("add:user"), sendInvitation);
invitationRouter.get("/list", authAccess("view:user"), getInvitationList);
invitationRouter.post("/revoke", authAccess("delete:user", "update:user"), revokeInvitation);

export default invitationRouter;
