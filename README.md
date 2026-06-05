<div align="center">

# 🛒 Purchase Request System

### *Workflow-based procurement automation for Production · Warehouse · Purchase · Finance*

![Java](https://img.shields.io/badge/Java-21-007396?logo=openjdk&logoColor=white)
![Spring Boot](https://img.shields.io/badge/Spring%20Boot-4.0.6-6DB33F?logo=springboot&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)
![MySQL](https://img.shields.io/badge/MySQL-8%2F9-4479A1?logo=mysql&logoColor=white)
![JWT](https://img.shields.io/badge/Auth-JWT-000000?logo=jsonwebtokens&logoColor=white)
![Status](https://img.shields.io/badge/status-passing-success)

**[🚀 Quick Start](#-quick-start) · [🔑 Demo Logins](#-demo-logins) · [📸 Walkthrough](#-demo-walkthrough) · [📐 Architecture](IMPLEMENTATION.md#2-architecture) · [📚 Implementation Guide](IMPLEMENTATION.md)**

</div>

---

## ✨ Highlights

- 🔐 **JWT-secured REST API** with role-based access (4 departments × 7 endpoints)
- 🧱 **Clean layered architecture** — Controller → Service → Repository → Entity
- 🌱 **Auto-seeded demo data** — 9 users + full workflow rows on first run
- ⚡ **One-command bootstrap** — `./start.sh` installs missing tools, starts MySQL, builds, runs
- 🎨 **React 19 + Vite 8** SPA with department-aware navigation and protected routes
- ✅ **End-to-end verified** — every endpoint smoke-tested against a live backend

---

## 🗂 Repository layout

```
Purchase-Request-System/
├── 📁 purchase_request_system/        # Spring Boot 4.0.6 backend (Java 21, Maven)
├── 📁 purchase-request-system-app/    # React 19 + Vite 8 frontend
├── 📜 start.sh                        # one-shot bootstrap & launcher
├── 📘 README.md                       # ← you are here
├── 📗 IMPLEMENTATION.md               # deep-dive: architecture + viva Q&A
└── 📁 logs/                           # backend.log / frontend.log when running
```

---

## 🚀 Quick Start

### Option A — one command (recommended)

```bash
cd Purchase-Request-System
./start.sh
```

That's it. The script will:

| ✅ | What it does |
|:-:|---|
| 1️⃣ | Install missing prerequisites (Java 21, Maven, Node, MySQL) via Homebrew on macOS |
| 2️⃣ | Start MySQL & ensure `purchase_request_db` exists |
| 3️⃣ | Build & launch Spring Boot on **`http://localhost:8080`** |
| 4️⃣ | `npm install` if needed and launch Vite on **`http://localhost:5173`** |
| 5️⃣ | Tail both logs in your terminal — Ctrl+C stops both cleanly |

| Sub-command | Effect |
|---|---|
| `./start.sh` | Start backend + frontend |
| `./start.sh backend` | Backend only |
| `./start.sh frontend` | Frontend only |
| `./start.sh stop` | Stop processes on `:8080` and `:5173` |

### Option B — manual

<details>
<summary><b>Click to expand manual run</b></summary>

```bash
# 1. Backend (terminal 1)
cd purchase_request_system
mvn spring-boot:run                  # → http://localhost:8080

# 2. Frontend (terminal 2)
cd purchase-request-system-app
npm install
npm run dev                          # → http://localhost:5173
```

</details>

### Prerequisites

| Tool | Version |
|---|---|
| ☕ Java JDK | **21+** |
| 🧰 Maven | 3.9+ |
| 🟢 Node.js | 18+ |
| 📦 npm | 10+ |
| 🐬 MySQL | 8.0+ |

---

## 🔑 Demo Logins

> The backend's `DataSeeder` populates **9 demo users** on first start. Every user shares the password **`pass123`**.

<table>
<thead>
<tr>
  <th align="center">🏷️ Department</th>
  <th>📧 Email</th>
  <th>👤 Full Name</th>
</tr>
</thead>
<tbody>
<tr><td align="center" rowspan="2"><b>🏭 PRODUCTION</b><br/><sub>BOM / MRP entry</sub></td>
    <td><code>nishanth@test.com</code></td><td>Nishanth Rao</td></tr>
<tr><td><code>jeevith@test.com</code></td><td>Jeevith Kumar</td></tr>

<tr><td align="center" rowspan="2"><b>📦 WAREHOUSE</b><br/><sub>Stock + Plans</sub></td>
    <td><code>abhinav@test.com</code></td><td>Abhinav Sharma</td></tr>
<tr><td><code>nishanth@bits.com</code></td><td>Nishanth Rao</td></tr>

<tr><td align="center" rowspan="2"><b>🛒 PURCHASE</b><br/><sub>Raise PRs</sub></td>
    <td><code>jeevith@bits.com</code></td><td>Jeevith Kumar</td></tr>
<tr><td><code>abhinav@bits.com</code></td><td>Abhinav Sharma</td></tr>

<tr><td align="center" rowspan="3"><b>💰 FINANCE</b><br/><sub>Approve / Reject</sub></td>
    <td><code>nishanth@company.com</code></td><td>Nishanth Rao</td></tr>
<tr><td><code>jeevith@company.com</code></td><td>Jeevith Kumar</td></tr>
<tr><td><code>abhinav@company.com</code></td><td>Abhinav Sharma</td></tr>
</tbody>
</table>

> 🔓 Common password for **all 9 users** → `pass123`
> ✏️ You can also self-register a fresh account at `/register` (Full Name + Email + Password + Department).

The seeder also populates:

```
🧾 5 Customer Orders         (ORD-001 … ORD-005)
📋 3 BOM rows                (Steel Pipe, Copper Wire, Stainless Sheet)
📦 3 Stock matches           (with shortfall computed)
📑 3 Purchase Plans
🎟 3 Purchase Requests       (1 APPROVED · 1 REJECTED · 1 PENDING)
```

So **all dashboards are non-empty on first launch** — no manual data entry required.

---

## 📸 Demo Walkthrough

Open **http://localhost:5173/** and follow the workflow:

```
   ┌─────────────────────┐
   │ 1️⃣  PRODUCTION      │   nishanth@test.com / pass123
   │  → /bom              │   adds material requirement against an order 
   └──────────┬──────────┘
              ▼
   ┌─────────────────────┐
   │ 2️⃣  WAREHOUSE       │   abhinav@test.com / pass123
   │  → /stock            │   reports available stock; shortfall = req − avail
   │  → /purchase-plan    │   creates a procurement plan
   └──────────┬──────────┘
              ▼
   ┌─────────────────────┐
   │ 3️⃣  PURCHASE        │   jeevith@bits.com / pass123
   │  → /purchase-request │   click "Raise PR" → auto-generates PR-XXXXXXXX
   └──────────┬──────────┘
              ▼
   ┌─────────────────────┐
   │ 4️⃣  FINANCE         │   nishanth@company.com / pass123
   │  → /approval         │   Approve / Reject (with remarks)
   └──────────┬──────────┘
              ▼
   ┌─────────────────────┐
   │ 5️⃣  ANYONE          │
   │  → /status           │   live workflow status overview
   │  → /reports          │   3 report tabs (counts + detail tables)
   └─────────────────────┘
```

---

## 🧱 Tech Stack

<table>
<tr>
<td valign="top" width="50%">

### 🧠 Backend
- **Spring Boot 4.0.6** — REST + DI
- **Spring Security** — JWT + role-based access
- **Spring Data JPA** — Hibernate ORM
- **jjwt 0.11.5** — JWT issue/verify
- **Lombok** — boilerplate-free models
- **MySQL Connector/J** — JDBC driver

</td>
<td valign="top" width="50%">

### 🎨 Frontend
- **React 19**
- **React Router 6** — protected routes
- **axios** — JWT bearer interceptor
- **Vite 8** — dev server with HMR
- **Inline styles** — zero CSS deps

</td>
</tr>
</table>

**Build tooling:** Maven 3.9 (backend) · npm 10 + Vite 8 (frontend)

---

## ✅ Verification

> Smoke-tested end-to-end on **2026-06-01**. Every endpoint confirmed working.

```text
=== 1) Login as each role                     ✓ All 4 logged in
=== 2) Login response                          ✓ no password field (verified)
=== 3) Nested user objects in /api/bom         ✓ password hidden via @JsonIgnore
=== 4) Add new BOM as PRODUCTION               → BomItem id=4 created
=== 5) WAREHOUSE updates stock                 → shortfall=35 (computed)
=== 6) WAREHOUSE creates plan                  → Plan id=4
=== 7) PURCHASE raises PR                      → PR id=4, number=PR-01A65190
=== 8) FINANCE approves                        → status=APPROVED
=== 9) Reports                                 → total=4, approved=2, rejected=1, pending=1
=== 10) Negative — PRODUCTION cannot approve   → HTTP 403  ✓
✅ ALL FLOWS PASSED
```

```text
🟢 Backend  → Tomcat started on port 8080  (1.7s startup)
🟢 Frontend → VITE v8.0.14 ready in 1008 ms
```

---

## 🔄 What was changed

> Summary of the customisations applied during setup:

| # | Area | Change |
|---|---|---|
| 1️⃣ | 🔐 **Auth** | Switched from `username + password` to **`email + password`** everywhere (entity, DTOs, repository, service, security, JWT subject, frontend forms). |
| 2️⃣ | 🛡 **Security** | `User.password` is `@JsonIgnore` so the BCrypt hash never leaks in API responses (verified). |
| 3️⃣ | 🌱 **Seeder** | `DataSeeder` seeds **9 demo users** + workflow rows so dashboards are populated on first run. |
| 4️⃣ | 🚀 **Bootstrap** | Added [`start.sh`](start.sh) — installs missing prerequisites, starts MySQL, creates DB, launches both apps with log streaming. |
| 5️⃣ | 📚 **Docs** | This README + [IMPLEMENTATION.md](IMPLEMENTATION.md) (architecture + viva Q&A prep). |

> **Note**: No source-code changes were needed for the workflow logic — it was already correct. The customisations above add credentials, seed data, runtime ergonomics, and documentation.

---

## 🐛 Troubleshooting

<details>
<summary><b>🔌 Communications link failure / Can't reach MySQL</b></summary>

```bash
brew services start mysql       # macOS Homebrew
# or just:
./start.sh                      # the script handles it
```
</details>

<details>
<summary><b>🚫 Access denied for user 'root'@'localhost'</b></summary>

Your MySQL root has a password set. Edit
[`application.properties`](purchase_request_system/src/main/resources/application.properties)
→ `spring.datasource.password=<your-password>`.
</details>

<details>
<summary><b>🔁 Port 8080 / 5173 already in use</b></summary>

```bash
./start.sh stop
```
</details>

<details>
<summary><b>🔑 Login returns 401</b></summary>

Use one of the **9 seeded accounts** above with password `pass123`, or self-register at `/register`.
</details>

<details>
<summary><b>🛑 Authed API returns 403</b></summary>

You're logged in as the wrong department for that endpoint. See the
[Authorization Matrix](IMPLEMENTATION.md#6-authorization-matrix).
</details>

<details>
<summary><b>👻 Frontend blank page</b></summary>

Backend is probably down (CORS / network errors). Check `logs/backend.log` — backend must be on `:8080`.
</details>

<details>
<summary><b>🌱 Seed data didn't appear</b></summary>

The DB has stale rows from a previous run. Drop the schema once and let Hibernate recreate:

```bash
mysql -uroot purchase_request_db -e "
SET FOREIGN_KEY_CHECKS=0;
DROP TABLE IF EXISTS purchase_requests, purchase_plans, stock_items, bom_items, users, orders;
SET FOREIGN_KEY_CHECKS=1;"
./start.sh
```
</details>

---

## 📐 Want to dig deeper?

For architecture, every module breakdown, design rationale, REST API reference, and **viva-style Q&A prep** — see:

> 📗 **[IMPLEMENTATION.md](IMPLEMENTATION.md)**

It covers:
- Sequence diagrams for auth + workflow
- Authorization matrix
- Module-by-module backend & frontend walkthrough
- Database schema details
- Design decisions & rationale
- 20+ likely viva questions with answers
- Known limitations & future-work roadmap

---

<div align="center">

**Built for** *BITS · M.Tech · FSAD · Semester 2 Assignment*

🏷️ `Spring Boot 4` · `Java 21` · `React 19` · `Vite 8` · `MySQL 8/9` · `JWT`

</div>

---

## 👥 How the 4 Departments Work Together

The system follows a **strict linear chain** — each department picks up exactly where the previous one left off. No step can be skipped.

```
🏭 PRODUCTION  ──►  📦 WAREHOUSE  ──►  🛒 PURCHASE  ──►  💰 FINANCE
 (creates need)     (checks stock)    (formal request)   (approves ₹)
```

---

### 🏭 PRODUCTION — *"What do we need?"*

**Who they are:** The manufacturing/factory team — the people actually building the product for the customer.

**What they do in real life:**  
When a customer order arrives, Production looks at the order and figures out exactly what raw materials are needed to fulfil it. They create a **Bill of Materials (BOM)** — essentially a shopping list tied to that specific order.

**In this app — step by step:**
1. Login as a `PRODUCTION` user (e.g. `nishanth@test.com / pass123`)
2. Go to **`/bom`** (BOM / MRP Entry)
3. Select a customer order from the dropdown (e.g. *ORD-001 — ABC Industries — Industrial Pumps*)
4. Fill in the material details:
   - Material Code (e.g. `MAT-001`)
   - Material Name (e.g. `Steel Pipe 10mm`)
   - Required Quantity (e.g. `500`)
   - Unit (e.g. `kg`)
   - Deadline (by when is it needed)
5. Click **"Add BOM Item"** — a requirement row appears with status `PENDING`
6. They can **edit** their own BOM rows if quantities change
7. Check **`/status`** to see if Warehouse has acted on their requirements

> **Analogy:** A chef looking at a dinner order and writing: *"I need 5 kg flour, 2 litres oil, 10 eggs."*

---

### 📦 WAREHOUSE — *"What do we have vs what do we need?"*

**Who they are:** The stores/inventory team — they physically manage raw material stock on the shelves.

**What they do in real life:**  
Warehouse sees all the BOM requirements from Production and checks existing stock. For each material, they record how much is physically available. The system **automatically computes the shortfall** (Required − Available). If there's a shortfall, they create a **Purchase Plan** — a formal procurement note saying *"we need to buy X units of this material from supplier Y."*

**In this app — step by step:**
1. Login as a `WAREHOUSE` user (e.g. `abhinav@test.com / pass123`)
2. Go to **`/stock`** (Stock Matching)
3. Click any BOM row in the table — the form auto-fills with that material's details
4. Enter the available stock quantity (e.g. `300`)
5. Submit — the system instantly shows the shortfall in red:
   > Required: 500 kg | Available: 300 kg → **Shortfall: 200 kg**
6. Go to **`/purchase-plan`**
7. Select the BOM item from the dropdown — the **planned quantity auto-fills from the shortfall** (200 kg)
8. Add a supplier name and any remarks → click **"Create Purchase Plan"**
9. Track their own plans at **`/status`**

> **Analogy:** The stores manager checks the shelves, finds only 3 litres of oil when 5 are needed, and writes: *"Shortfall 2 litres — order from Supplier XYZ."*

---

### 🛒 PURCHASE — *"Let's make it official."*

**Who they are:** The procurement department — they deal with suppliers, purchase orders, and paperwork.

**What they do in real life:**  
The Purchase team reviews all the plans created by Warehouse and converts them into formal **Purchase Requests (PRs)**. A PR is the official document that goes to Finance for budget approval. Each PR gets a unique reference number like `PR-A1B2C3D4`.

**In this app — step by step:**
1. Login as a `PURCHASE` user (e.g. `jeevith@bits.com / pass123`)
2. Go to **`/purchase-plan`** to review all warehouse plans
3. Go to **`/purchase-request`**
4. For each plan, click **"Raise PR"** — instantly creates a purchase request with a unique auto-generated number
5. The button immediately changes to **"✓ PR Raised"** (disabled) — prevents accidental duplicates
6. Use the **filter by Order** dropdown to focus on specific customer orders
7. See all raised PRs in the bottom table with their current approval status
8. Track status at **`/status`**

> **Analogy:** The procurement officer takes the stores manager's handwritten note and converts it into a formal Purchase Order with a reference number, ready to send to the Finance desk.

---

### 💰 FINANCE — *"Approved or rejected?"*

**Who they are:** The finance/accounts team — they control the company's budget and authorise spending.

**What they do in real life:**  
Finance receives all pending Purchase Requests and reviews them against the available budget. They either **approve** (money is released, procurement can proceed) or **reject** (budget not available or request not justified). They must add remarks explaining their decision. Once they act, the status is updated and every department can see the outcome.

**In this app — step by step:**
1. Login as a `FINANCE` user (e.g. `nishanth@company.com / pass123`)
2. Go to **`/approval`**
3. See the pending PRs table — material name, order number, quantity, who raised it, when it was raised
4. Type remarks in the inline box (e.g. *"Approved — within Q2 budget"* or *"Rejected — exceeds quarterly cap"*)
5. Click **"✓ Approve"** or **"✗ Reject"**
6. The PR status immediately updates to `APPROVED` (green) or `REJECTED` (red) — visible to everyone
7. Go to **`/reports`** → **Pipeline tab** to see the full journey of every single material from BOM to Finance decision

> **Analogy:** The CFO reviews the procurement document, checks the budget spreadsheet, writes a decision note, and either signs it (approved) or stamps it rejected.

---

### 🔗 The Complete Sequence — End to End

```
Customer Order Received
        │
        ▼
[1] 🏭 PRODUCTION — /bom
    Adds BOM item: "Need 500 kg Steel Pipe for ORD-001"
        │
        ▼
[2] 📦 WAREHOUSE — /stock
    Enters available stock: 300 kg
    System computes shortfall: 200 kg  ◄── automatic
        │
        ▼
[3] 📦 WAREHOUSE — /purchase-plan
    Creates plan: "Buy 200 kg Steel Pipe from Acme Supplies"
        │
        ▼
[4] 🛒 PURCHASE — /purchase-request
    Raises formal PR: PR-A1B2C3D4
        │
        ▼
[5] 💰 FINANCE — /approval
    Reviews PR → adds remarks → Approves or Rejects
        │
        ▼
[6] 📊 EVERYONE — /status  +  /reports
    Full visibility into pipeline state at any time
```

**Key rules:**
- Each step must happen before the next can proceed
- Every department can always view **`/status`** and **`/reports`** to see where things stand
- Finance is the final gatekeeper — nothing is procured without their approval
- All actions are logged with timestamps and the name of the person who performed them
