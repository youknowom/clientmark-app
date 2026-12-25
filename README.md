<div align="center">
  <img src="./frontend/public/logo192.png" alt="Clientmark Logo" width="72" height="72" />
  <h1>Clientmark</h1>
  <p>
    <strong>From First Lead to Final Project Handover — One Workspace for Agencies &amp; Service Teams.</strong>
  </p>

  <p>
    <a href="https://www.clientmark.app" target="_blank">
      <img src="https://img.shields.io/badge/Live%20Demo-clientmark.app-0E3B31?style=for-the-badge&logo=vercel&logoColor=white" alt="Live Demo" />
    </a>
    <img src="https://img.shields.io/badge/React-18-149ECA?style=for-the-badge&logo=react&logoColor=white" alt="React 18" />
    <img src="https://img.shields.io/badge/Node.js-Express%205-339933?style=for-the-badge&logo=nodedotjs&logoColor=white" alt="Node.js" />
    <img src="https://img.shields.io/badge/MongoDB-Mongoose-47A248?style=for-the-badge&logo=mongodb&logoColor=white" alt="MongoDB" />
    <img src="https://img.shields.io/badge/Socket.IO-Realtime-010101?style=for-the-badge&logo=socketdotio&logoColor=white" alt="Socket.IO" />
  </p>

  <br />
  <img src="./banner.png" alt="Clientmark Platform Overview" width="840" />
</div>

<br />

## What Is Clientmark?

Most CRMs stop the moment a deal is marked **Won** — leaving teams to juggle spreadsheets, WhatsApp chats, and separate project tools for actual delivery.

**Clientmark** bridges that gap in one unified, multi-organization workspace:
1. **Capture & Close Leads:** Assign incoming inquiries to Telecallers and BDEs, track calls and follow-ups, and move deals across a drag-and-drop Kanban pipeline.
2. **Convert & Deliver Projects:** Turn any won deal into a structured project in one click, assign developers and milestones, and share an **OTP-protected Client Portal** so clients can track live progress without logging into your internal workspace.

<div align="center">
  <img src="./frontend/public/og-image.png" alt="Clientmark Workspace Preview" width="820" />
</div>

<br />

## Core Features

- **Visual Lead Pipelines:** Drag-and-drop Kanban board (`@dnd-kit`) and filterable lead table with full call/note history, follow-up reminders, and Excel bulk import/export (`ExcelJS`).
- **Role-Based Team Workspaces (RBAC):** Dedicated dashboards and permission-guarded routes for **Admin**, **BDE**, **Telecaller**, and **Developer** roles across multiple company branches.
- **OTP-Secured Client Portal:** Shareable live project tracking links protected by **HMAC-SHA256** email/WhatsApp OTP verification and scoped portal JWTs.
- **WhatsApp Outreach & Logs:** Send approved templates, follow-up reminders, and portal links directly from the CRM with per-organization credentials encrypted at rest.
- **Subscription Billing & Usage Quotas:** Powered by **Dodo Payments** (`Free`, `Starter`, `Professional`, `Enterprise`), with signature-verified webhooks, promo code redemption, and automated plan-limit enforcement.
- **Real-Time Sync & AI Support:** Instant lead, project, and notification updates via **Socket.IO**, plus a workspace-aware **Gemini AI** troubleshooting assistant with human support escalation.

---

## Engineering & Security Highlights

- **132 REST API Endpoints & 31 Mongoose Models** partitioned by organization (`tenantId`) and branch.
- **AES-256-GCM Encryption at Rest** for third-party API credentials (`CREDENTIALS_ENCRYPTION_KEY`).
- **HMAC-SHA256 OTP Security** with cooldowns, hourly send caps, max verify attempts, and atomic per-organization daily limits.
- **Idempotent Webhook Processing** using `standardwebhooks` signature verification and event deduplication.
- **12 Integration Test Suites** built with **Jest**, **Supertest**, and **`mongodb-memory-server`** covering tenancy isolation, RBAC, billing webhooks, OTP portal auth, credential encryption, and Socket.IO security.

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 18, Vite, Redux, Tailwind CSS, CoreUI, `@dnd-kit`, Chart.js / AG Charts, Framer Motion, Socket.IO Client |
| **Backend** | Node.js (ESM), Express 5, MongoDB, Mongoose, Socket.IO, `node-cron`, Nodemailer, Multer, Sharp, ExcelJS |
| **Security & Billing** | JWT, AES-256-GCM, HMAC-SHA256, Helmet, Express Rate Limit, Dodo Payments (`standardwebhooks`) |
| **Testing & Hosting** | Jest, Supertest, `mongodb-memory-server`, Vercel (Frontend), Render (Backend) |

---

## Running Locally

### 1. Clone the repository
```bash
git clone https://github.com/youknowom/clientmark-app.git
cd clientmark-app
```

### 2. Configure & start the Backend
```bash
cd backend
npm install
cp .env.example .env   # Add your MongoDB URI, JWT_SECRET, and encryption keys
npm run dev
```

### 3. Configure & start the Frontend
```bash
cd frontend
npm install
npm start
```

### 4. Run Backend Integration Tests
```bash
cd backend
npm test
```

---

## Creator & License

Built by **[Omkar Bagul](https://omkar-dev.vercel.app)** · [LinkedIn](https://www.linkedin.com/in/omkar-bagul/) · [GitHub](https://github.com/youknowom) · [Live App](https://www.clientmark.app)

> **All Rights Reserved.** This repository is made public for portfolio and technical review. Commercial redistribution, resale, or white-labeling without explicit permission is prohibited.
