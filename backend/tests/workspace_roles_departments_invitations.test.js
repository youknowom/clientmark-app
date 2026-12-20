import { jest } from "@jest/globals";
import request from "supertest";
import { MongoMemoryServer } from "mongodb-memory-server";
import mongoose from "mongoose";
import jwt from "jsonwebtoken";

process.env.JWT_SECRET = "test_jwt_secret_key_1234567890";
process.env.NODE_ENV = "test";
process.env.PORT = "9998";

import app from "../config/app.js";
import TenantModel from "../models/tenantModel.js";
import UserModel from "../models/userModel.js";
import RoleModel from "../models/roleModel.js";
import DepartmentModel from "../models/departmentModel.js";
import InvitationModel from "../models/invitationModel.js";

let mongoServer;
let tenantA, tenantB;
let adminRoleA, adminRoleB;
let userA, userB;
let tokenA, tokenB;

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  const uri = mongoServer.getUri();

  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }

  await mongoose.connect(uri);
}, 60000);

afterAll(async () => {
  await mongoose.disconnect();
  if (mongoServer) {
    await mongoServer.stop();
  }
});

beforeEach(async () => {
  await mongoose.connection.dropDatabase();

  // Tenant A
  tenantA = await TenantModel.create({
    companyName: "Acme Workspace",
    slug: "acme-workspace",
    email: "admin@acme.com",
    status: "Active",
  });

  adminRoleA = await RoleModel.create({
    tenantId: tenantA._id,
    roleName: "Admin",
    priority: 1,
    permissions: ["add:user", "view:user", "update:user", "delete:user", "add:role", "view:role", "update:role", "delete:role"],
  });

  userA = await UserModel.create({
    tenantId: tenantA._id,
    fullName: "Acme Admin",
    userName: "acme_admin",
    email: "admin@acme.com",
    password: "hashedpassword123",
    roleId: adminRoleA._id,
    status: "Active",
  });

  tokenA = jwt.sign(
    { userId: userA._id, tenantId: tenantA._id, roleId: adminRoleA._id, tokenVersion: 1 },
    process.env.JWT_SECRET
  );

  // Tenant B
  tenantB = await TenantModel.create({
    companyName: "Beta Corp",
    slug: "beta-corp",
    email: "admin@beta.com",
    status: "Active",
  });

  adminRoleB = await RoleModel.create({
    tenantId: tenantB._id,
    roleName: "Admin",
    priority: 1,
    permissions: ["add:user", "view:user", "update:user", "delete:user", "add:role", "view:role"],
  });

  userB = await UserModel.create({
    tenantId: tenantB._id,
    fullName: "Beta Admin",
    userName: "beta_admin",
    email: "admin@beta.com",
    password: "hashedpassword123",
    roleId: adminRoleB._id,
    status: "Active",
  });

  tokenB = jwt.sign(
    { userId: userB._id, tenantId: tenantB._id, roleId: adminRoleB._id, tokenVersion: 1 },
    process.env.JWT_SECRET
  );
});

describe("Department Management & Tenant Isolation", () => {
  test("Tenant A can create a department", async () => {
    const res = await request(app)
      .post("/department/create")
      .set("Authorization", `Bearer ${tokenA}`)
      .send({
        departmentName: "Engineering",
        departmentCode: "ENG",
        description: "Core software engineering and devops",
      });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.department.departmentName).toBe("Engineering");
    expect(res.body.department.departmentCode).toBe("ENG");
    expect(res.body.department.tenantId.toString()).toBe(tenantA._id.toString());
  });

  test("Department list is strictly tenant isolated", async () => {
    // Create dept in Tenant A
    await DepartmentModel.create({
      tenantId: tenantA._id,
      departmentName: "Marketing",
      departmentCode: "MKT",
    });

    // Create dept in Tenant B
    await DepartmentModel.create({
      tenantId: tenantB._id,
      departmentName: "Finance",
      departmentCode: "FIN",
    });

    // Tenant A queries list
    const resA = await request(app)
      .get("/department/list")
      .set("Authorization", `Bearer ${tokenA}`);

    expect(resA.status).toBe(200);
    expect(resA.body.data.length).toBe(1);
    expect(resA.body.data[0].departmentName).toBe("Marketing");

    // Tenant B queries list
    const resB = await request(app)
      .get("/department/list")
      .set("Authorization", `Bearer ${tokenB}`);

    expect(resB.status).toBe(200);
    expect(resB.body.data.length).toBe(1);
    expect(resB.body.data[0].departmentName).toBe("Finance");
  });

  test("Deleting a department with active members is safely blocked", async () => {
    const dept = await DepartmentModel.create({
      tenantId: tenantA._id,
      departmentName: "Design",
    });

    // Assign userA to dept
    await UserModel.updateOne({ _id: userA._id }, { $set: { departmentId: dept._id } });

    const res = await request(app)
      .delete(`/department/delete?departmentId=${dept._id}`)
      .set("Authorization", `Bearer ${tokenA}`);

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toContain("assigned to it");

    // Unassign userA, then deletion succeeds
    await UserModel.updateOne({ _id: userA._id }, { $set: { departmentId: null } });

    const deleteRes = await request(app)
      .delete(`/department/delete?departmentId=${dept._id}`)
      .set("Authorization", `Bearer ${tokenA}`);

    expect(deleteRes.status).toBe(200);
    expect(deleteRes.body.success).toBe(true);
  });
});

describe("Dynamic Roles with Department and Workspace Dashboard Settings", () => {
  test("Can create a custom role with defaultDashboard set to workspace", async () => {
    const dept = await DepartmentModel.create({
      tenantId: tenantA._id,
      departmentName: "Sales & RevOps",
    });

    const role = await RoleModel.create({
      tenantId: tenantA._id,
      roleName: "RevOps Lead",
      priority: 2,
      departmentId: dept._id,
      description: "Oversees revenue operations and pipeline telemetry",
      defaultDashboard: "workspace",
      permissions: ["view:lead", "view:bde-lead-report"],
    });

    expect(role.roleName).toBe("RevOps Lead");
    expect(role.defaultDashboard).toBe("workspace");
    expect(role.departmentId.toString()).toBe(dept._id.toString());
  });
});

describe("Employee Invitation & Onboarding Lifecycle", () => {
  test("Admin can send an invitation and verify token publicly", async () => {
    const customRole = await RoleModel.create({
      tenantId: tenantA._id,
      roleName: "Technical Account Manager",
      priority: 3,
      permissions: ["view:lead", "view:project"],
    });

    // Send invite
    const inviteRes = await request(app)
      .post("/invitation/send")
      .set("Authorization", `Bearer ${tokenA}`)
      .send({
        email: "tam@clientmark.io",
        fullName: "Sarah Connor",
        roleId: customRole._id,
      });

    expect(inviteRes.status).toBe(201);
    expect(inviteRes.body.success).toBe(true);
    expect(inviteRes.body.invitation.email).toBe("tam@clientmark.io");
    expect(inviteRes.body.inviteLink).toBeDefined();

    const inviteDoc = await InvitationModel.findOne({ email: "tam@clientmark.io", tenantId: tenantA._id });
    expect(inviteDoc).toBeDefined();
    expect(inviteDoc.status).toBe("PENDING");

    // Public verification of token
    const verifyRes = await request(app)
      .get(`/invitation/verify/${inviteDoc.token}`);

    expect(verifyRes.status).toBe(200);
    expect(verifyRes.body.success).toBe(true);
    expect(verifyRes.body.invitation.fullName).toBe("Sarah Connor");
    expect(verifyRes.body.invitation.roleName).toBe("Technical Account Manager");
    expect(verifyRes.body.invitation.companyName).toBe("Acme Workspace");
  });

  test("Invited employee can accept invitation, set credentials, and receive login session", async () => {
    const devRole = await RoleModel.create({
      tenantId: tenantA._id,
      roleName: "Backend Engineer",
      priority: 4,
      permissions: ["view:project"],
    });

    const invite = await InvitationModel.create({
      tenantId: tenantA._id,
      email: "engineer@acme.com",
      fullName: "Alex River",
      roleId: devRole._id,
      token: "secret_invite_token_12345",
      invitedById: userA._id,
      status: "PENDING",
      expiresAt: new Date(Date.now() + 86400000),
    });

    // Public accept endpoint
    const acceptRes = await request(app)
      .post("/invitation/accept")
      .send({
        token: "secret_invite_token_12345",
        userName: "alex_river",
        password: "securePassword@2026",
        mobileNo: "9876543210",
        gender: "Female",
      });

    expect(acceptRes.status).toBe(201);
    expect(acceptRes.body.success).toBe(true);
    expect(acceptRes.body.token).toBeDefined();
    expect(acceptRes.body.user.userName).toBe("alex_river");

    // Verify invitation marked ACCEPTED
    const updatedInvite = await InvitationModel.findById(invite._id);
    expect(updatedInvite.status).toBe("ACCEPTED");
    expect(updatedInvite.acceptedAt).toBeDefined();

    // Verify user was created in UserModel
    const createdUser = await UserModel.findOne({ userName: "alex_river", tenantId: tenantA._id });
    expect(createdUser).toBeDefined();
    expect(createdUser.fullName).toBe("Alex River");
    expect(createdUser.roleId.toString()).toBe(devRole._id.toString());
  });

  test("Expired invitation token cannot be accepted", async () => {
    await InvitationModel.create({
      tenantId: tenantA._id,
      email: "late@acme.com",
      fullName: "Late Comer",
      roleId: adminRoleA._id,
      token: "expired_token_999",
      invitedById: userA._id,
      status: "PENDING",
      expiresAt: new Date(Date.now() - 10000), // In the past
    });

    const res = await request(app)
      .post("/invitation/accept")
      .send({
        token: "expired_token_999",
        userName: "late_user",
        password: "securePassword@2026",
      });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toContain("expired");
  });
});

describe("AI Workspace Setup Assistant & Blueprint Provisioning", () => {
  test("Can generate an intelligent blueprint for IT Services", async () => {
    const res = await request(app)
      .post("/onboarding/ai-recommendation")
      .set("Authorization", `Bearer ${tokenA}`)
      .send({
        companyName: "Acme Cloud Studio",
        industry: "IT Services / Software Development",
        teamSize: "6-15",
        primaryGoals: ["Project Delivery & Milestones", "WhatsApp Client Updates"],
      });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.blueprint).toBeDefined();
    expect(res.body.blueprint.departments.length).toBeGreaterThan(0);
    expect(res.body.blueprint.roles.length).toBeGreaterThan(0);
    expect(res.body.blueprint.recommendedModules.length).toBeGreaterThan(0);
  });

  test("Applying approved blueprint provisions departments and custom roles", async () => {
    const blueprint = {
      industry: "Digital Marketing / SEO Agency",
      departments: [
        { name: "Growth Marketing", code: "GMKT", description: "Outreach & Ads" },
        { name: "Client Retainers", code: "RET", description: "Account management" },
      ],
      roles: [
        {
          roleName: "Growth Specialist",
          departmentCode: "GMKT",
          description: "Runs growth campaigns",
          defaultDashboard: "sales",
          permissions: ["view:lead", "add:lead"],
        },
      ],
      brandRecommendation: { accentColor: "#6366F1" },
    };

    const res = await request(app)
      .post("/onboarding/apply-blueprint")
      .set("Authorization", `Bearer ${tokenA}`)
      .send({ blueprint });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.appliedSummary.departmentsCount).toBe(2);
    expect(res.body.appliedSummary.rolesCount).toBe(1);

    // Verify departments created in DB
    const depts = await DepartmentModel.find({ tenantId: tenantA._id, departmentCode: "GMKT" });
    expect(depts.length).toBe(1);

    // Verify custom role created in DB
    const customRole = await RoleModel.findOne({ tenantId: tenantA._id, roleName: "Growth Specialist" });
    expect(customRole).toBeDefined();
    expect(customRole.defaultDashboard).toBe("sales");
    expect(customRole.departmentId.toString()).toBe(depts[0]._id.toString());
  });
});
