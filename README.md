# Academic MailOps — Student Gmail AI Triage & RAG Workspace

> **AI-Powered Email Operations & Support Triage System for Academic Institutions**  
> Built with **React 19**, **TypeScript**, **Express**, **Google Gemini 3.6 Flash**, **Gmail API (OAuth 2.0 / OIDC)**, and **RAG (Retrieval-Augmented Generation)**.

---

## 🌟 Overview

**Academic MailOps** is an enterprise-grade AI email triage and response platform tailored for university academic offices, student affairs desks, and campus administration (specifically benchmarked for **IIT Mandi** student portal operations).

It bridges incoming student emails (via direct **Gmail API synchronization** or manual ingestion) with **Google Gemini 3.6 Flash** and a localized **RAG Knowledge Base**. It classifies student requests (Academic Affairs, Hostel & Campus Life, Scholarships & Finance, Registry & Certificates, Examination & Administration), extracts intent and urgency, generates policy-grounded draft responses with verifiable citations, and supports human-in-the-loop approvals, escalations, or direct outbound Gmail API response delivery.

---

## ✨ Key Features

### 1. 📬 Live Gmail API Integration & OAuth 2.0
* **OAuth 2.0 / OpenID Connect Authentication**: Authenticate using official Google credentials or simulated OIDC auth flow.
* **Live Email Thread Synchronization**: Fetch real-time student emails directly from Gmail inbox (`/api/gmail/sync`).
* **Direct Outbound Email Dispatch**: Approve AI-generated responses and send direct MIME-encoded email replies to student threads via Gmail API (`/api/gmail/send-reply`).

### 2. 🧠 AI Triage Engine (Google Gemini 3.6 Flash)
* **Intent & Urgency Classification**: Automatically tags messages with categories (*Academic Affairs, Hostel & Campus Life, Scholarships & Finance, Registry & Certificates, General Inquiry*) and urgency levels (*Low, Medium, High, Critical*).
* **Confidence & Reasoning**: Delivers deterministic confidence scores and reasoning breakdowns for every triage classification.
* **Suggested Actions**: Autonomously recommends action pathways (`REPLY`, `ESCALATE`, `MARK_SPAM`, `SCHEDULE`).

### 3. 📚 RAG Knowledge Base & Grounded Citations
* **Semantic Policy Retrieval**: Matches incoming student queries against institutional policy documents (course drop/add limits, hostel leave rules, transcript issuance, merit-cum-means scholarships).
* **Verifiable Citations**: Every AI draft response includes top source citations with relevance scores, eliminating hallucinations and ensuring adherence to academic guidelines.

### 4. 🛡️ Enterprise Security & Fine-Grained RBAC
* **Role-Based Access Control**: Strict scope enforcement (`email:read`, `email:write`, `email:approve`, `email:reject`, `email:escalate`, `knowledge:read`, `knowledge:write`, `admin:audit`, `tenant:manage`).
* **Role Profiles**: Preset roles for **ADMIN**, **OPERATOR**, and **VIEWER**.
* **Interactive JWT Inspector**: Visual breakdown of header, payload claims (`sub`, `tenantId`, `role`, `scopes`, `iss`, `aud`, `exp`, `iat`), and signature verification state.
* **Instant Role Switching**: Built-in test sandbox to evaluate API authorization boundaries in real time.

### 5. 🏢 Multi-Tenant Architecture & Immutable Audit Logs
* **Tenant Isolation**: Strict logical partitioning of email queues, RAG knowledge bases, and user accounts.
* **Audit Logging**: Immutable logging for all critical system events (`USER_LOGIN_SUCCESS`, `GMAIL_INBOX_SYNCED`, `ACTION_APPROVED_AND_EXECUTED`, `ACCESS_DENIED_INSUFFICIENT_SCOPE`, `GMAIL_REPLY_SENT`).

---

## 🏗️ Architecture & Technology Stack

| Layer | Technology |
| :--- | :--- |
| **Frontend Framework** | React 19, TypeScript, Vite |
| **UI Components & Styling** | Tailwind CSS v4, Lucide React, Motion |
| **Backend Server** | Express.js, Node.js (`tsx`) |
| **AI / LLM Engine** | `@google/genai` (Gemini 3.6 Flash) |
| **Authentication & Security** | JWT (`jsonwebtoken`), OAuth 2.0 / OIDC, Firebase Auth |
| **Email Services** | Google Gmail API (v1) |

---

## 📁 Directory Structure

```
Academic MailOps/
├── .env.example                    # Sample environment variables configuration
├── .gitignore                      # Git ignore rules for node_modules, secrets & internal configs
├── README.md                       # Documentation & quickstart guide
├── package.json                    # Project dependencies & scripts
├── server.ts                       # Express backend server with Auth, RAG, Gemini & Gmail API endpoints
├── src/
│   ├── App.tsx                     # Main dashboard application layout & state management
│   ├── main.tsx                    # React entrypoint
│   ├── types.ts                    # TypeScript interface definitions (Auth, Email, KnowledgeDoc, AuditLog)
│   ├── components/
│   │   ├── Header.tsx              # Top navigation bar, user profile, role switcher & modal triggers
│   │   ├── EmailInbox.tsx          # Real-time email queue, search filters, category tags & sync button
│   │   ├── EmailDetailWorkspace.tsx # Detail view, AI draft preview, citation viewer & inline reply editor
│   │   ├── KnowledgeBaseManager.tsx # Campus policy document manager & article creation modal
│   │   ├── AuditLogViewer.tsx      # System audit log table with filterable action events
│   │   ├── JWTInspectorModal.tsx   # Interactive JWT decoder & claims inspector
│   │   ├── TechnicalSpecModal.tsx  # Interactive architecture & technical specifications guide
│   │   └── IngestEmailModal.tsx    # Manual email simulation & ingestion modal
│   ├── data/
│   │   └── initialData.ts          # Seed data for IIT Mandi tenants, knowledge base & emails
│   └── lib/
│       └── firebase.ts             # Firebase Web SDK initialization & Google OAuth helper
├── vite.config.ts                  # Vite configuration & server proxy setup
└── tsconfig.json                   # TypeScript compiler configuration
```

---

## 🚀 Getting Started

### Prerequisites

* **Node.js**: v18.0.0 or higher
* **npm** or **bun** / **yarn**
* **Google Gemini API Key**: Obtain a key from [Google AI Studio](https://aistudio.google.com/)

### 1. Installation

Clone the repository and install dependencies:

```bash
git clone https://github.com/<YOUR_USERNAME>/academic-mailops.git
cd academic-mailops
npm install
```

### 2. Environment Configuration

Create a `.env.local` file in the project root directory:

```env
# Required for Gemini AI API Triage & Response Generation
GEMINI_API_KEY="your-gemini-api-key-here"

# Application Base URL (Default for local development)
APP_URL="http://localhost:3000"

# Secret Key for JWT Signing
JWT_SECRET="your-super-secret-jwt-key"
```

### 3. Run Development Server

Start the full-stack development server (Express backend + Vite frontend bundled via `tsx server.ts`):

```bash
npm run dev
```

Open your browser and navigate to `http://localhost:3000`.

### 4. Build for Production

```bash
npm run build
npm start
```

---

## 🔑 Security & Scope Permission Matrix

| Role | Scopes Included | Description |
| :--- | :--- | :--- |
| **ADMIN** | `email:read`, `email:write`, `email:approve`, `email:reject`, `email:escalate`, `knowledge:read`, `knowledge:write`, `admin:audit`, `tenant:manage` | Full administrative control, system auditing, tenant configuration, and draft approval. |
| **OPERATOR** | `email:read`, `email:write`, `email:approve`, `email:reject`, `email:escalate`, `knowledge:read`, `knowledge:write` | Triage operator capable of ingesting emails, editing AI drafts, approving replies, and managing knowledge base. |
| **VIEWER** | `email:read`, `knowledge:read` | Read-only access to email queue and institutional knowledge base. |

---

## 🔌 Key API Endpoints

### Authentication & Authorization
* `POST /api/auth/login` — Log in user, auto-provision account, and issue signed JWT access token & OIDC ID token.
* `POST /api/auth/switch-role` — Switch user role and regenerate JWT token for testing RBAC bounds.
* `GET /api/auth/me` — Return current authenticated user payload and claims.

### Gmail API Sync & Outbound
* `POST /api/gmail/sync` — Fetch live emails from user's Gmail inbox and trigger AI RAG triage.
* `POST /api/gmail/send-reply` — Send MIME-encoded reply directly via Gmail API.

### Email Triage Operations
* `GET /api/emails` — Retrieve multi-tenant isolated email queue.
* `POST /api/emails/ingest` — Ingest new email message, run Gemini 3.6 Flash triage + RAG search.
* `POST /api/emails/:id/approve` — Approve and save draft response.
* `POST /api/emails/:id/reject` — Reject draft response.
* `POST /api/emails/:id/escalate` — Escalate email thread for manual administrative review.

---

## 📜 License

Distributed under the MIT License. See `LICENSE` for more details.

---

<div align="center">
  <sub>Developed for Student Affairs & Academic Operations | Built with Google Gemini API & React 19</sub>
</div>

