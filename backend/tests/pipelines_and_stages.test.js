import { jest } from "@jest/globals";
import request from "supertest";
import { MongoMemoryServer } from "mongodb-memory-server";
import mongoose from "mongoose";
import jwt from "jsonwebtoken";

process.env.JWT_SECRET = "test_jwt_secret_key_1234567890";
process.env.NODE_ENV = "test";
process.env.PORT = "9997";

import app from "../config/app.js";
import TenantModel from "../models/tenantModel.js";
import UserModel from "../models/userModel.js";
import RoleModel from "../models/roleModel.js";
import PipelineModel from "../models/pipelineModel.js";
import StageModel from "../models/stageModel.js";
import LeadModel from "../models/leadModel.js";
import LeadHistoryModel from "../models/leadHistoryModel.js";

let mongoServer;
let tenantA, tenantB;
let adminRoleA, salesRoleA, regularRoleA;
let adminUserA, salesUserA, regularUserA;
let adminTokenA, regularTokenA;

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
    companyName: "Pipeline Corp",
    slug: "pipeline-corp",
    email: "admin@pipelinecorp.com",
    status: "Active",
  });

  adminRoleA = await RoleModel.create({
    tenantId: tenantA._id,
    roleName: "Admin",
    priority: 1,
    permissions: ["add:lead", "view:lead", "update:lead", "delete:lead", "view:setting-master", "manage:billing"],
  });

  salesRoleA = await RoleModel.create({
    tenantId: tenantA._id,
    roleName: "Sales Rep",
    priority: 2,
    permissions: ["view:lead", "update:lead"],
  });

  regularRoleA = await RoleModel.create({
    tenantId: tenantA._id,
    roleName: "Viewer",
    priority: 5,
    permissions: ["view:profile"],
  });

  adminUserA = await UserModel.create({
    tenantId: tenantA._id,
    fullName: "Pipeline Admin",
    userName: "pipeadmin",
    email: "admin@pipelinecorp.com",
    password: "password123",
    roleId: adminRoleA._id,
    status: "Active",
  });

  salesUserA = await UserModel.create({
    tenantId: tenantA._id,
    fullName: "Sarah Closer",
    userName: "scloser",
    email: "sarah@pipelinecorp.com",
    password: "password123",
    roleId: salesRoleA._id,
    status: "Active",
  });

  regularUserA = await UserModel.create({
    tenantId: tenantA._id,
    fullName: "Bob Viewer",
    userName: "bviewer",
    email: "bob@pipelinecorp.com",
    password: "password123",
    roleId: regularRoleA._id,
    status: "Active",
  });

  adminTokenA = jwt.sign(
    { userId: adminUserA._id, tenantId: tenantA._id, roleId: adminRoleA._id, tokenVersion: 1 },
    process.env.JWT_SECRET
  );

  regularTokenA = jwt.sign(
    { userId: regularUserA._id, tenantId: tenantA._id, roleId: regularRoleA._id, tokenVersion: 1 },
    process.env.JWT_SECRET
  );

  // Tenant B (for multi-tenant isolation verification)
  tenantB = await TenantModel.create({
    companyName: "Rival Corp",
    slug: "rival-corp",
    email: "admin@rival.com",
    status: "Active",
  });
});

describe("Pipeline & Configurable Stage Management (Tenant Isolated)", () => {
  test("GET /pipeline/list automatically initializes default pipeline & stages if none exist", async () => {
    const res = await request(app)
      .get("/pipeline/list")
      .set("Authorization", `Bearer ${adminTokenA}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(Array.isArray(res.body.data)).toBe(true);
    expect(res.body.data.length).toBeGreaterThanOrEqual(1);

    const defaultPipeline = res.body.data[0];
    expect(defaultPipeline.name).toBe("Default Sales Pipeline");
    expect(defaultPipeline.isDefault).toBe(true);
    expect(Array.isArray(defaultPipeline.stages)).toBe(true);
    expect(defaultPipeline.stages.length).toBe(5);

    const stageSlugs = defaultPipeline.stages.map((s) => s.slug);
    expect(stageSlugs).toContain("new");
    expect(stageSlugs).toContain("telecalling");
    expect(stageSlugs).toContain("sales");
    expect(stageSlugs).toContain("closed");
  });

  test("POST /pipeline/create allows creating custom pipelines with stages", async () => {
    const res = await request(app)
      .post("/pipeline/create")
      .set("Authorization", `Bearer ${adminTokenA}`)
      .send({
        name: "Enterprise Deals",
        description: "Deals over $50k requiring technical review",
        stages: [
          { name: "Discovery", slug: "discovery", order: 0, category: "open" },
          { name: "Demo & POC", slug: "demo_poc", order: 1, category: "in_progress" },
          { name: "Security Review", slug: "sec_review", order: 2, category: "in_progress" },
          { name: "Signed", slug: "signed", order: 3, category: "won" },
        ],
      });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.name).toBe("Enterprise Deals");
    expect(res.body.data.stages.length).toBe(4);
  });

  test("POST /pipeline/:id/stage creates a custom stage", async () => {
    // Initialize default pipeline first
    const listRes = await request(app)
      .get("/pipeline/list")
      .set("Authorization", `Bearer ${adminTokenA}`);
    const pipelineId = listRes.body.data[0]._id;

    const res = await request(app)
      .post(`/pipeline/${pipelineId}/stage`)
      .set("Authorization", `Bearer ${adminTokenA}`)
      .send({
        name: "Executive Review",
        category: "in_progress",
        color: { bg: "#FEF3C7", tx: "#B45309" },
      });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.name).toBe("Executive Review");
    expect(res.body.data.category).toBe("in_progress");
  });
});

describe("Lead Creation & Dynamic Stage Transfer", () => {
  test("POST /lead/create-lead automatically assigns default pipelineId and stageId", async () => {
    const res = await request(app)
      .post("/lead/create-lead")
      .set("Authorization", `Bearer ${adminTokenA}`)
      .send({
        fullName: "John Enterprise",
        mobileNo: "9876543210",
        email: "john@enterprise.com",
        businessName: "Enterprise LLC",
        serviceRequirement: "Full Workspace Setup",
      });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);

    const leadInDb = await LeadModel.findOne({ tenantId: tenantA._id, mobileNo: 9876543210 });
    expect(leadInDb).toBeTruthy();
    expect(leadInDb.pipelineId).toBeTruthy();
    expect(leadInDb.stageId).toBeTruthy();
    expect(leadInDb.leadStage).toBe("NEW");
  });

  test("POST /lead/transfer transitions leads flexibly with history records", async () => {
    // 1. Create a lead
    const createRes = await request(app)
      .post("/lead/create-lead")
      .set("Authorization", `Bearer ${adminTokenA}`)
      .send({
        fullName: "Sarah Lead",
        mobileNo: "9123456789",
        email: "sarah@lead.com",
      });
    expect(createRes.status).toBe(201);

    const lead = await LeadModel.findOne({ tenantId: tenantA._id, mobileNo: 9123456789 });

    // 2. Transfer lead to "Sales" stage assigned to Sarah Closer
    const transferRes = await request(app)
      .post("/lead/transfer")
      .set("Authorization", `Bearer ${adminTokenA}`)
      .send({
        leadIds: [lead._id],
        targetStageSlug: "sales",
        assignToId: salesUserA._id,
        remark: "Passed initial qualification",
      });

    expect(transferRes.status).toBe(200);
    expect(transferRes.body.success).toBe(true);
    expect(transferRes.body.data.successCount).toBe(1);

    // 3. Verify database updates
    const updatedLead = await LeadModel.findById(lead._id);
    expect(updatedLead.leadStage).toBe("SALES");
    expect(String(updatedLead.assignedTo)).toBe(String(salesUserA._id));
    expect(String(updatedLead.assignedToBDE)).toBe(String(salesUserA._id));

    // 4. Verify history record
    const history = await LeadHistoryModel.findOne({ leadId: lead._id });
    expect(history).toBeTruthy();
    expect(history.fromStage).toBe("NEW");
    expect(history.toStage).toBeTruthy();
    expect(String(history.assignToId)).toBe(String(salesUserA._id));
  });

  test("GET /lead/get-leads filters by pipelineId and stageId", async () => {
    const listRes = await request(app)
      .get("/pipeline/list")
      .set("Authorization", `Bearer ${adminTokenA}`);
    const defaultPipeline = listRes.body.data[0];
    const newStage = defaultPipeline.stages.find((s) => s.slug === "new");

    // Create lead
    await request(app)
      .post("/lead/create-lead")
      .set("Authorization", `Bearer ${adminTokenA}`)
      .send({
        fullName: "Filter Test Lead",
        mobileNo: "9988776655",
      });

    const res = await request(app)
      .get("/lead/get-leads")
      .query({ stageId: newStage._id.toString() })
      .set("Authorization", `Bearer ${adminTokenA}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.length).toBeGreaterThanOrEqual(1);
    expect(res.body.data[0].stageId).toBeTruthy();
  });
});

describe("Security Guard on Billing Routes", () => {
  test("Regular user without manage:billing is rejected with 403 on billing operations", async () => {
    const res = await request(app)
      .post("/subscription/cancel")
      .set("Authorization", `Bearer ${regularTokenA}`)
      .send();

    expect(res.status).toBe(403);
    expect(res.body.message).toMatch(/Administrators or billing managers/i);
  });
});
