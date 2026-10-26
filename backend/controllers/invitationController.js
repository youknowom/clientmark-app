import crypto from "crypto";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import InvitationModel from "../models/invitationModel.js";
import UserModel from "../models/userModel.js";
import RoleModel from "../models/roleModel.js";
import TenantModel from "../models/tenantModel.js";
import { getTenantLimits } from "../middlewares/usageLimitMiddleware.js";
import { sendTextMail } from "../services/mailService.js";

// ── Send Employee Invitation ───────────────────────────────────────────────
export const sendInvitation = async (req, res) => {
  try {
    const tenantId = req.tenantId || req.user?.tenantId;
    const invitedById = req.user?._id;

    if (!tenantId) {
      return res.status(403).json({ success: false, message: "Tenant information missing." });
    }

    const { email, fullName, roleId, departmentId, branchId } = req.body;

    if (!email || !fullName || !roleId) {
      return res.status(400).json({
        success: false,
        message: "Email, full name, and role are required.",
      });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const trimmedName = fullName.trim();

    // Verify role belongs to tenant
    const role = await RoleModel.findOne({ _id: roleId, tenantId });
    if (!role) {
      return res.status(400).json({ success: false, message: "Selected role does not exist." });
    }

    // Check if user already exists in workspace
    const existingUser = await UserModel.findOne({ email: normalizedEmail, tenantId });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: "A team member with this email address already belongs to this workspace.",
      });
    }

    // Enforce tenant user limits (active users + pending invitations)
    const limits = await getTenantLimits(tenantId);
    if (limits && limits.maxUsers !== -1) {
      const [currentUsers, pendingInvites] = await Promise.all([
        UserModel.countDocuments({ tenantId }),
        InvitationModel.countDocuments({ tenantId, status: "PENDING", expiresAt: { $gt: new Date() } }),
      ]);

      if (currentUsers + pendingInvites >= limits.maxUsers) {
        return res.status(403).json({
          success: false,
          limitReached: true,
          message: `Your current plan allows up to ${limits.maxUsers} team members. Upgrade your plan to invite more colleagues.`,
        });
      }
    }

    // Revoke any existing pending invitations for this email in this tenant
    await InvitationModel.updateMany(
      { tenantId, email: normalizedEmail, status: "PENDING" },
      { $set: { status: "REVOKED" } }
    );

    // Generate secure token
    const token = crypto.randomBytes(32).toString("hex");
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days

    const invitation = await InvitationModel.create({
      tenantId,
      email: normalizedEmail,
      fullName: trimmedName,
      roleId,
      departmentId: departmentId || null,
      branchId: branchId || null,
      token,
      invitedById,
      status: "PENDING",
      expiresAt,
    });

    // Tenant info for email
    const tenant = await TenantModel.findById(tenantId).select("companyName").lean();
    const companyName = tenant?.companyName || "Clientmark Organization";

    const frontendBaseUrl =
      process.env.CLIENT_ORIGIN ||
      process.env.FRONTEND_URL ||
      "http://localhost:5173";

    const inviteLink = `${frontendBaseUrl}/#/accept-invitation?token=${token}`;

    const emailSubject = `You're invited to join ${companyName} on Clientmark`;
    const emailBody = `Hello ${trimmedName},

You have been invited by ${req.user?.fullName || "your administrator"} to join ${companyName} on Clientmark as a ${role.roleName}.

To activate your workspace and set your password, click the link below:
${inviteLink}

This invitation link expires in 7 days.

Welcome to the team!
Clientmark Workspace Team`;

    // Attempt email dispatch
    const mailResult = await sendTextMail({
      toEmails: normalizedEmail,
      subject: emailSubject,
      textMessage: emailBody,
      usePlatformMail: true,
    });

    return res.status(201).json({
      success: true,
      message: `Invitation successfully created for ${normalizedEmail}`,
      invitation: {
        _id: invitation._id,
        email: invitation.email,
        fullName: invitation.fullName,
        roleName: role.roleName,
        status: invitation.status,
        expiresAt: invitation.expiresAt,
      },
      inviteLink,
      mailDispatched: mailResult?.success || false,
    });
  } catch (error) {
    console.error("Error in sendInvitation:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// ── Get Invitation List ────────────────────────────────────────────────────
export const getInvitationList = async (req, res) => {
  try {
    const tenantId = req.tenantId || req.user?.tenantId;
    if (!tenantId) {
      return res.status(403).json({ success: false, message: "Tenant information missing." });
    }

    const invitations = await InvitationModel.find({ tenantId })
      .populate("roleId", "roleName")
      .populate("departmentId", "departmentName")
      .populate("invitedById", "fullName email")
      .sort({ createdAt: -1 })
      .lean();

    return res.status(200).json({
      success: true,
      data: invitations,
    });
  } catch (error) {
    console.error("Error in getInvitationList:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// ── Revoke Invitation ──────────────────────────────────────────────────────
export const revokeInvitation = async (req, res) => {
  try {
    const tenantId = req.tenantId || req.user?.tenantId;
    const { invitationId } = req.body;

    if (!invitationId) {
      return res.status(400).json({ success: false, message: "Invitation ID is required." });
    }

    const invitation = await InvitationModel.findOneAndUpdate(
      { _id: invitationId, tenantId, status: "PENDING" },
      { $set: { status: "REVOKED" } },
      { new: true }
    );

    if (!invitation) {
      return res.status(404).json({
        success: false,
        message: "Pending invitation not found or already processed.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Invitation revoked successfully.",
    });
  } catch (error) {
    console.error("Error in revokeInvitation:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// ── Verify Invitation Token (Public) ───────────────────────────────────────
export const verifyInvitationToken = async (req, res) => {
  try {
    const token = req.query.token || req.params.token;

    if (!token) {
      return res.status(400).json({ success: false, message: "Invitation token is required." });
    }

    const invitation = await InvitationModel.findOne({ token })
      .populate("tenantId", "companyName logo")
      .populate("roleId", "roleName")
      .populate("departmentId", "departmentName")
      .lean();

    if (!invitation) {
      return res.status(404).json({
        success: false,
        message: "Invalid or expired invitation link.",
      });
    }

    if (invitation.status !== "PENDING") {
      return res.status(400).json({
        success: false,
        message: `This invitation has already been ${invitation.status.toLowerCase()}.`,
      });
    }

    if (new Date(invitation.expiresAt) < new Date()) {
      await InvitationModel.updateOne({ _id: invitation._id }, { $set: { status: "EXPIRED" } });
      return res.status(400).json({
        success: false,
        message: "This invitation link has expired. Please contact your organization administrator.",
      });
    }

    return res.status(200).json({
      success: true,
      invitation: {
        fullName: invitation.fullName,
        email: invitation.email,
        companyName: invitation.tenantId?.companyName || "Organization",
        roleName: invitation.roleId?.roleName || "Team Member",
        departmentName: invitation.departmentId?.departmentName || null,
      },
    });
  } catch (error) {
    console.error("Error in verifyInvitationToken:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// ── Accept Invitation & Activate Workspace (Public) ────────────────────────
export const acceptInvitation = async (req, res) => {
  try {
    const { token, userName, password, mobileNo, gender } = req.body;

    if (!token || !userName || !password) {
      return res.status(400).json({
        success: false,
        message: "Token, username, and password are required.",
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 6 characters long.",
      });
    }

    const invitation = await InvitationModel.findOne({ token, status: "PENDING" });
    if (!invitation) {
      return res.status(404).json({
        success: false,
        message: "Valid pending invitation not found.",
      });
    }

    if (new Date(invitation.expiresAt) < new Date()) {
      invitation.status = "EXPIRED";
      await invitation.save();
      return res.status(400).json({
        success: false,
        message: "This invitation link has expired.",
      });
    }

    const normalizedUserName = userName.trim();
    const normalizedMobile = (mobileNo || "").trim();

    // Check duplicate username globally
    const existingUserName = await UserModel.findOne({ userName: normalizedUserName });
    if (existingUserName) {
      return res.status(400).json({
        success: false,
        message: "This username is already taken. Please choose another.",
      });
    }

    if (normalizedMobile) {
      const existingMobile = await UserModel.findOne({ mobileNo: normalizedMobile });
      if (existingMobile) {
        return res.status(400).json({
          success: false,
          message: "This mobile number is already registered.",
        });
      }
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user
    const newUser = await UserModel.create({
      tenantId: invitation.tenantId,
      fullName: invitation.fullName,
      userName: normalizedUserName,
      email: invitation.email,
      mobileNo: normalizedMobile || undefined,
      password: hashedPassword,
      gender: gender || "Other",
      roleId: invitation.roleId,
      departmentId: invitation.departmentId || null,
      branchId: invitation.branchId || null,
      status: "Active",
    });

    // Mark invitation accepted
    invitation.status = "ACCEPTED";
    invitation.acceptedAt = new Date();
    await invitation.save();

    // Generate immediate login JWT
    const jwtSecret = process.env.JWT_SECRET || "default_jwt_secret";
    const sessionToken = jwt.sign(
      {
        userId: newUser._id,
        tenantId: newUser.tenantId,
        userName: newUser.userName,
        roleId: newUser.roleId,
        tokenVersion: 1,
      },
      jwtSecret,
      { expiresIn: "7d" }
    );

    return res.status(201).json({
      success: true,
      message: "Workspace successfully activated! Welcome to your team.",
      token: sessionToken,
      user: {
        _id: newUser._id,
        fullName: newUser.fullName,
        userName: newUser.userName,
        email: newUser.email,
        roleId: newUser.roleId,
      },
    });
  } catch (error) {
    console.error("Error in acceptInvitation:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};
