# Implementation Deep-Dive — Purchase Request System

> Companion to [README.md](README.md). This document explains **what** is implemented, **how** it works internally, and **why** the design choices were made — written for code-walk-through and viva questions.

---

## Table of contents

1. [System overview](#1-system-overview)
2. [Architecture](#2-architecture)
3. [Domain model & ER diagram](#3-domain-model--er-diagram)
4. [Backend module-by-module](#4-backend-module-by-module)
5. [Authentication & JWT flow](#5-authentication--jwt-flow)
6. [Authorization matrix](#6-authorization-matrix)
7. [Frontend module-by-module](#7-frontend-module-by-module)
8. [End-to-end workflow trace](#8-end-to-end-workflow-trace)
9. [REST API reference](#9-rest-api-reference)
10. [Database](#10-database)
11. [Build & run pipeline](#11-build--run-pipeline)
12. [Design decisions / rationale](#12-design-decisions--rationale)
13. [Likely viva questions & answers](#13-likely-viva-questions--answers)
14. [Known limitations & future work](#14-known-limitations--future-work)

---

## 1. System overview

The **Purchase Request System** automates the procurement workflow inside a manufacturing organisation across four departments:

| Dept | Role in the workflow |
|---|---|
| **Production** | Captures Bill-of-Materials (BOM) for a customer order — what materials are needed and in what quantity. |
| **Warehouse** | Sees the requirement, reports current stock, and creates a Purchase Plan when there's a shortfall. |
| **Purchase** | Reviews approved plans and raises a formal Purchase Request (PR) for procurement. |
| **Finance** | Approves or Rejects each PR (with remarks). |

Each step is logged, and any logged-in user can view the consolidated **Status** screen and **Reports** for material requests, plans, and approvals.

The 7 functional modules from the project brief are realised as:

| # | Module (brief) | Implementation |
|---|---|---|
| 1 | Registration / Login | `AuthController`, `AuthService`, `Login.jsx`, `Register.jsx` |
| 2 | Production BOM-MRP | `BomController` + `BomMRP.jsx` |
| 3 | Warehouse Stock Matching | `StockController` + `StockMatching.jsx` |
| 4 | Purchase Plan | `PurchasePlanController` + `PurchasePlan.jsx` |
| 5 | Finance Approval / Rejection | `ApprovalController` + `Approval.jsx` |
| 6 | Status updation | `Status.jsx` (cross-cuts BOM, plans, PRs) |
| 7 | Reports | `ReportController` + `Reports.jsx` |

---

## 2. Architecture

### High-level

```
┌──────────────────────────┐    HTTP / JSON          ┌──────────────────────────────┐
│  React 19 + Vite 8       │ ─────────────────────▶ │  Spring Boot 4.0.6 (port 8080) │
│  axios interceptor       │ ◀───────────────────── │  REST controllers              │
│  AuthContext + JWT in    │  (Authorization:        │  Spring Security + JWT filter  │
│  localStorage            │   Bearer …)             │  Service layer                 │
│  React Router            │                         │  Spring Data JPA repositories  │
│  ProtectedRoute (RBAC)   │                         └────────────┬─────────────────┘
└──────────────────────────┘                                      │ JDBC
                                                                  ▼
                                                       ┌────────────────────────┐
                                                       │  MySQL 8 / 9           │
                                                       │  purchase_request_db   │
                                                       │  utf8mb4               │
                                                       └────────────────────────┘
```

### Layered backend

```
controller/   ← REST endpoints, request validation
   │
   ▼
service/      ← Business rules & orchestration
   │
   ▼
repository/   ← Spring Data JPA interfaces
   │
   ▼
entity/       ← JPA-mapped domain (Hibernate)
```

Cross-cutting concerns live in:
- `security/` — `SecurityConfig`, `JwtUtils`, `JwtAuthFilter`, `UserDetailsServiceImpl`
- `dto/` — request/response payloads (decouple JSON shape from JPA entities)
- `enums/` — `DepartmentType`, `RequestStatus`
- `config/DataSeeder.java` — first-run sample data

---

## 3. Domain model & ER diagram

```
┌────────────┐       ┌────────────┐       ┌────────────┐
│   Order    │ 1 ─ N │  BomItem   │ 1 ─ 1 │ StockItem  │
│ (5 seeded) │       │  (status)  │       │ (shortfall)│
└────────────┘       └────────────┘       └────────────┘
                            │
                            │ 1 ─ N
                            ▼
                     ┌────────────────┐       ┌──────────────────┐
                     │ PurchasePlan   │ 1 ─ N │ PurchaseRequest  │
                     │  (supplier,    │       │  (status,        │
                     │   plannedQty)  │       │   financeRemarks)│
                     └────────────────┘       └──────────────────┘
                            ▲                          ▲
                            │ created_by               │ raised_by / reviewed_by
                            └─────────────┬────────────┘
                                          │
                                     ┌─────────┐
                                     │  User   │
                                     │ (email, │
                                     │  dept)  │
                                     └─────────┘
```

| Entity | Key fields | Purpose |
|---|---|---|
| `Order` | `orderNumber`, `customerName`, `productDescription`, `orderQty`, `orderDate`, `deliveryDate`, `status` | Customer order — assumed pre-loaded by Marketing (out of scope). |
| `User` | `email` (unique), `password` (BCrypt, `@JsonIgnore`), `fullName`, `department` | Login + RBAC source. |
| `BomItem` | `materialCode`, `materialName`, `requiredQty`, `unit`, `deadline`, `status` (FK Order, FK User createdBy) | A material requirement against an order. |
| `StockItem` | `availableStock`, `shortfall`, `remarks`, `updatedAt` (FK BomItem 1:1, FK User updatedBy) | Warehouse's reply to a BOM row. |
| `PurchasePlan` | `plannedQty`, `supplier`, `remarks`, `status`, `createdAt` (FK BomItem, FK User createdBy) | Warehouse's plan to procure. |
| `PurchaseRequest` | `requestNumber`, `estimatedCost`, `justification`, `status`, `financeRemarks`, `raisedAt`, `reviewedAt` (FK PurchasePlan, FK User raisedBy / reviewedBy) | Formal request that Finance acts on. |

Enums:
- `DepartmentType` = `PRODUCTION`, `WAREHOUSE`, `PURCHASE`, `FINANCE`
- `RequestStatus` = `PENDING`, `APPROVED`, `REJECTED`, `IN_PROGRESS`, `COMPLETED`

---

## 4. Backend module-by-module

### 4.1 `controller/` — REST endpoints

| Controller | Mapping | Key endpoints |
|---|---|---|
| `AuthController` | `/api/auth` | `POST /register`, `POST /login` |
| `BomController` | `/api/bom` | `GET /orders`, `POST /`, `GET /`, `GET /order/{id}` |
| `StockController` | `/api/stock` | `POST /`, `GET /` |
| `PurchasePlanController` | `/api/purchase-plan` | `POST /`, `GET /`, `GET /order/{id}`, `PUT /{id}/status` |
| `PurchaseRequestController` | `/api/purchase-request` | `POST /raise/{planId}`, `GET /`, `GET /status/{status}` |
| `ApprovalController` | `/api/approval` | `PUT /` |
| `ReportController` | `/api/reports` | `GET /material-requests`, `GET /purchase-plans`, `GET /finance-approvals` |

Each controller is `@RestController + @RequestMapping`, uses Lombok `@RequiredArgsConstructor` for service-injection, and pulls the authenticated principal from Spring Security's `Authentication` argument when needed (`auth.getName()` returns the email, since that's the JWT subject).

### 4.2 `service/` — business rules

- **`AuthService`** — Register: rejects duplicate emails, BCrypt-hashes the password, persists. Login: delegates to `AuthenticationManager` (which calls `UserDetailsServiceImpl`), then returns a fresh JWT bound to the email.
- **`BomService`** — Adds a BOM row (lookup Order + User, persist), lists BOMs by order or globally.
- **`StockService`** — Upserts a `StockItem` for a `BomItem` (1:1) and computes `shortfall = max(0, required - available)`.
- **`PurchasePlanService`** — Creates a plan from a BOM, lists all plans, lets a user flip the plan's status.
- **`PurchaseRequestService`** — Raises a PR (auto-generates `PR-XXXXXXXX` from a UUID prefix) and processes Finance approvals (`APPROVE` / `REJECT` + remarks).
- **`ReportService`** — Aggregates counts and detail rows for the three report tabs.

### 4.3 `repository/` — Spring Data JPA

All repos extend `JpaRepository<T, Long>`. Custom finders lean on Spring Data's method-name derivation, e.g.:

```java
public interface PurchasePlanRepository extends JpaRepository<PurchasePlan, Long> {
    List<PurchasePlan> findByCreatedById(Long userId);
    List<PurchasePlan> findByStatus(RequestStatus status);
    List<PurchasePlan> findByBomItemOrderId(Long orderId);   // walks BomItem → Order
}
```

No hand-written JPQL needed.

### 4.4 `entity/` — JPA mappings

- `@Entity + @Table` on each class; Lombok `@Data` for accessors.
- IDs are `@GeneratedValue(strategy = IDENTITY)` (matches MySQL `AUTO_INCREMENT`).
- `User.password` is annotated `@JsonIgnore` so the BCrypt hash never leaks in API responses.
- `User.email` is `@Column(unique = true, nullable = false)`.
- All cross-entity links are `@ManyToOne` / `@OneToOne` with explicit `@JoinColumn`.
- Status fields are `@Enumerated(EnumType.STRING)` — readable in the DB, robust to enum re-ordering.

### 4.5 `security/` — Spring Security + JWT

```
HTTP request → JwtAuthFilter (OncePerRequestFilter)
                   │ if Authorization: Bearer <jwt> & validates,
                   │ build UsernamePasswordAuthenticationToken from UserDetailsServiceImpl
                   ▼
              SecurityContextHolder ←  authenticated principal (email + ROLE_<DEPT>)
                   │
                   ▼
           SecurityFilterChain (.authorizeHttpRequests …)
                   │ applies the role rules per URL pattern
                   ▼
              Controller method
```

- **`JwtUtils`** — generates HS256 JWTs with `subject = email` and 24 h expiry; validates and extracts the subject on each request.
- **`JwtAuthFilter`** — runs once per request; if a valid bearer token is present, populates the `SecurityContext`.
- **`UserDetailsServiceImpl`** — looks up by email (the parameter name in Spring's interface is historically "username" but our impl reads it as an email).
- **`SecurityConfig`** — disables CSRF (stateless API), CORS-allows `http://localhost:5173`, registers the URL → role rules, plugs in the JWT filter ahead of `UsernamePasswordAuthenticationFilter`.

### 4.6 `dto/` — payload contracts

Decouple JSON from JPA so we can evolve the database without breaking clients (and so we can hide internal fields):

- `RegisterRequest` { fullName, email, password, department }
- `LoginRequest` { email, password }
- `AuthResponse` { token, email, fullName, department }
- `BomItemRequest`, `StockMatchRequest`, `PurchasePlanRequest`, `ApprovalRequest`

### 4.7 `config/DataSeeder.java`

Implements `CommandLineRunner` and seeds in three idempotent steps (each guarded by `if (count() > 0) return`):

1. **Orders** — 5 sample customer orders.
2. **Users** — 9 demo accounts (Nishanth/Jeevith/Abhinav × 3 domains, distributed across 4 departments). Password = `pass123`, BCrypt-hashed.
3. **Workflow rows** — 3 BOM items + matching stock items + 3 plans + 3 PRs, with one PR each in APPROVED / REJECTED / PENDING.

This means the React dashboards are non-empty on first launch.

---

## 5. Authentication & JWT flow

Sequence (login + an authed call):

```
Client                Backend                                MySQL
  │                     │                                       │
  │ POST /api/auth/login {email, password}                      │
  │ ──────────────────▶ │                                       │
  │                     │ AuthenticationManager.authenticate()  │
  │                     │   → UserDetailsServiceImpl.loadByEmail│ ─▶ SELECT … WHERE email=?
  │                     │   → BCrypt.matches(raw, hash)         │
  │                     │ JwtUtils.generateToken(email)         │
  │ ◀────────────────── │ 200 { token, email, fullName, dept }  │
  │                     │                                       │
  │ GET /api/bom        │                                       │
  │ Authorization: Bearer <jwt>                                 │
  │ ──────────────────▶ │ JwtAuthFilter.doFilterInternal        │
  │                     │   parse + validateToken               │
  │                     │   load UserDetails, set context       │
  │                     │ SecurityFilterChain checks role rules │
  │                     │ BomController.getAllBomItems()        │
  │                     │ → BomService → BomItemRepository      │ ─▶ SELECT … FROM bom_items …
  │ ◀────────────────── │ 200 [ … ]                             │
```

### Token claims

```json
{ "sub": "nishanth@test.com", "iat": 1780315796, "exp": 1780402196 }
```
- **HS256** signing with the secret in `application.properties`.
- **24 h** lifetime (`app.jwt.expiration-ms=86400000`).
- The frontend stores the raw JWT in `localStorage.token` and an axios request interceptor injects `Authorization: Bearer <jwt>` on every API call.

---

## 6. Authorization matrix

Configured declaratively in [`SecurityConfig.java`](purchase_request_system/src/main/java/com/bits/fsad/purchase_request_system/security/SecurityConfig.java):

| Endpoint pattern | PRODUCTION | WAREHOUSE | PURCHASE | FINANCE |
|---|:-:|:-:|:-:|:-:|
| `/api/auth/**` | public | public | public | public |
| `/api/bom/**` | ✅ | ✅ | ✅ | ✅ |
| `/api/stock/**` (GET) | ✅ | ✅ | ✅ | ✅ |
| `/api/stock/**` (POST) | ❌ | ✅ | ✅ | ✅ |
| `/api/purchase-plan/**` | ❌ | ✅ | ✅ | ✅ |
| `/api/purchase-request/**` | ❌ | ❌ | ✅ | ✅ |
| `/api/approval/**` | ❌ | ❌ | ❌ | ✅ |
| `/api/reports/**` | ✅ | ✅ | ✅ | ✅ |

> **Note on `/api/stock`**: `SecurityConfig` grants `GET /api/stock` to all four departments including `PRODUCTION` (added in the gap-fix — see §15). `POST /api/stock` (stock update) is enforced at the service level to `WAREHOUSE` only; the `hasAnyRole` matcher is intentionally permissive here to avoid a split-matcher, and the service rejects non-WAREHOUSE callers.

Spring Security translates each user's `DepartmentType` into a `ROLE_<DEPT>` authority via `UserDetailsServiceImpl`, so `hasRole("FINANCE")` matches authority `ROLE_FINANCE`.

Frontend mirror: `ProtectedRoute` accepts `allowedDepts={[…]}` and redirects any out-of-role nav back to `/dashboard`. The Navbar renders department-specific links (e.g. only FINANCE sees `/approval`).

> **Verified**: A PRODUCTION token PUT-ing to `/api/approval` returns **HTTP 403** (smoke test step 10).

---

## 7. Frontend module-by-module

### 7.1 `api/axiosInstance.js`

Single axios instance with `baseURL = http://localhost:8080/api` and a request interceptor that pulls `localStorage.token` and adds `Authorization: Bearer <jwt>`. All pages call this instance — no duplicated config.

### 7.2 `context/AuthContext.jsx`

React Context exposing `{ user, login, register, logout }`:
- `login(email, password)` → POSTs `/auth/login`, persists `{ email, fullName, department }` and `token` in localStorage, updates state.
- `register(payload)` → POSTs `/auth/register`.
- `logout()` → clears localStorage + state.

### 7.3 `components/`

- **`Navbar.jsx`** — department-aware nav links (uses `deptLinks[user.department]`); shows `Welcome, fullName (DEPT)` and a Logout button.
- **`ProtectedRoute.jsx`** — guards routes: redirects unauthenticated → `/login`, out-of-role → `/dashboard`.

### 7.4 `pages/`

| Page | Route | Roles | Behaviour |
|---|---|---|---|
| `Login.jsx` | `/login` | public | Email + password form, sets context on success, navigates to `/dashboard`. |
| `Register.jsx` | `/register` | public | Full Name + Email + Password + Department dropdown (4 options). |
| `Dashboard.jsx` | `/dashboard` | any | Welcome card + dept-specific module tiles. |
| `BomMRP.jsx` | `/bom` | all | PRODUCTION sees the form; everyone sees the table with Avail Stock and Shortfall columns populated once Warehouse has matched (see §15). |
| `StockMatching.jsx` | `/stock` | WH/PUR/FIN | Update available stock; shortfall computed by backend, displayed with red/green tint. |
| `PurchasePlan.jsx` | `/purchase-plan` | WH/PUR/FIN | WAREHOUSE creates; everyone views. |
| `PurchaseRequest.jsx` | `/purchase-request` | PUR/FIN | List plans, click *Raise PR*. |
| `Approval.jsx` | `/approval` | FINANCE | Pending vs processed sections, Approve/Reject with prompted remarks. |
| `Status.jsx` | `/status` | any | Three summary tiles + full PR table. |
| `Reports.jsx` | `/reports` | any | Tabbed: Material Requests / Purchase Plans / Finance Approvals. |

All pages use inline style objects (no CSS framework) so the project has zero CSS dependencies beyond a few global resets in `index.css`.

---

## 8. End-to-end workflow trace

> Login as `nishanth@test.com` → `abhinav@test.com` → `jeevith@bits.com` → `nishanth@company.com`.

**Step 1 — Production raises BOM**
```
POST /api/bom (PRODUCTION token)
  body: { orderId:1, materialCode:"MAT-100", materialName:"Steel Pipe 10mm",
          requiredQty:500, unit:"kg", deadline:"2026-07-01" }
→ BomService.addBomItem(req, "nishanth@test.com")
   • OrderRepository.findById(1)
   • UserRepository.findByEmail("nishanth@test.com")
   • new BomItem(...).status=PENDING
   • BomItemRepository.save → INSERT INTO bom_items …
← 200 { id:1, … status:"PENDING" }
```

**Step 2 — Warehouse matches stock**
```
POST /api/stock (WAREHOUSE token)  body: { bomItemId:1, availableStock:300 }
→ StockService.updateStock
   • Looks up BomItem & User
   • findByBomItemId(1).orElse(new StockItem())
   • shortfall = max(0, 500 - 300) = 200
   • save → INSERT INTO stock_items …
← 200 { id:1, availableStock:300.0, shortfall:200.0, … }
```

**Step 3 — Warehouse creates plan**
```
POST /api/purchase-plan (WAREHOUSE)  body: { bomItemId:1, plannedQty:200, supplier:"Acme" }
→ PurchasePlanService.createPlan
   • PurchasePlan(...).status=PENDING, createdAt=now
   • save → INSERT INTO purchase_plans …
← 200 { id:1, status:"PENDING", … }
```

**Step 4 — Purchase raises PR**
```
POST /api/purchase-request/raise/1 (PURCHASE token)
→ PurchaseRequestService.raiseRequest
   • PurchaseRequest(...).status=PENDING, requestNumber="PR-XXXXXXXX", raisedAt=now
   • save → INSERT INTO purchase_requests …
← 200 { id:1, requestNumber:"PR-…", status:"PENDING", … }
```

**Step 5 — Finance approves**
```
PUT /api/approval (FINANCE token)
  body: { purchaseRequestId:1, decision:"APPROVE", remarks:"Approved" }
→ PurchaseRequestService.processApproval
   • Looks up PR & reviewer
   • status = APPROVED, financeRemarks="Approved", reviewedBy=user, reviewedAt=now
   • save → UPDATE purchase_requests …
← 200 { id:1, status:"APPROVED", … }
```

**Step 6 — Reports**
```
GET /api/reports/finance-approvals (any logged-in token)
→ ReportService.getFinanceApprovalReport
   • count(), countByStatus aggregations
← 200 { totalRequests, approved, rejected, pending, requests: [...] }
```

---

## 9. REST API reference

> All authed endpoints require `Authorization: Bearer <jwt>`. JSON request/response.

### Auth (public)

| Method | Path | Body | Response |
|---|---|---|---|
| `POST` | `/api/auth/register` | `{ fullName, email, password, department }` | `"User registered successfully"` |
| `POST` | `/api/auth/login` | `{ email, password }` | `{ token, email, fullName, department }` |

### BOM / MRP

| Method | Path | Roles | Notes |
|---|---|---|---|
| `GET` | `/api/bom/orders` | all | List the 5 seeded customer orders. |
| `POST` | `/api/bom` | all | Create a BOM row. |
| `GET` | `/api/bom` | all | List BOM rows. |
| `GET` | `/api/bom/order/{orderId}` | all | BOM rows for an order. |

### Stock

| Method | Path | Roles | Notes |
|---|---|---|---|
| `POST` | `/api/stock` | WH/PUR/FIN | Upsert stock for a BOM (1:1); shortfall computed server-side. |
| `GET` | `/api/stock` | WH/PUR/FIN | List stock items. |

### Purchase Plan

| Method | Path | Roles | Notes |
|---|---|---|---|
| `POST` | `/api/purchase-plan` | WH/PUR/FIN | Create a plan against a BOM. |
| `GET` | `/api/purchase-plan` | WH/PUR/FIN | All plans. |
| `GET` | `/api/purchase-plan/order/{orderId}` | WH/PUR/FIN | Plans for an order. |
| `PUT` | `/api/purchase-plan/{id}/status?status=APPROVED` | WH/PUR/FIN | Quick status flip. |

### Purchase Request

| Method | Path | Roles | Notes |
|---|---|---|---|
| `POST` | `/api/purchase-request/raise/{planId}` | PUR/FIN | Generates `PR-XXXXXXXX`. |
| `GET` | `/api/purchase-request` | PUR/FIN | All PRs. |
| `GET` | `/api/purchase-request/status/{status}` | PUR/FIN | Filter by status. |

### Approval

| Method | Path | Roles | Notes |
|---|---|---|---|
| `PUT` | `/api/approval` | FIN | Body: `{ purchaseRequestId, decision: APPROVE|REJECT, remarks }` |

### Reports

| Method | Path | Roles | Notes |
|---|---|---|---|
| `GET` | `/api/reports/material-requests` | all | `{ totalMaterialRequested, pendingRequests, bomItems:[…] }` |
| `GET` | `/api/reports/purchase-plans` | all | `{ totalPlanned, pendingPlans, plans:[…] }` |
| `GET` | `/api/reports/finance-approvals` | all | `{ totalRequests, approved, rejected, pending, requests:[…] }` |

---

## 10. Database

### Connection — [`application.properties`](purchase_request_system/src/main/resources/application.properties)

```properties
spring.datasource.url=jdbc:mysql://localhost:3306/purchase_request_db?createDatabaseIfNotExist=true&useSSL=false&serverTimezone=UTC&allowPublicKeyRetrieval=true
spring.datasource.username=root
spring.datasource.password=
spring.jpa.hibernate.ddl-auto=update
spring.jpa.show-sql=true
spring.jpa.properties.hibernate.dialect=org.hibernate.dialect.MySQLDialect

app.jwt.secret=PurchaseRequestSystem_SuperSecret_Key_2026_FSAD_BITS
app.jwt.expiration-ms=86400000

server.port=8080
```

`ddl-auto=update` lets Hibernate create/alter tables to match the entity model on startup. For schema renames (e.g. removing the old `username` column), drop the affected table once and let it recreate.

### Tables produced

| Table | Columns (key ones) |
|---|---|
| `users` | id, email (UK), password, full_name, department |
| `orders` | id, order_number, customer_name, product_description, order_qty, order_date, delivery_date, status |
| `bom_items` | id, order_id (FK), created_by (FK users), material_code, material_name, required_qty, unit, deadline, status |
| `stock_items` | id, bom_item_id (FK, unique), updated_by (FK users), available_stock, shortfall, remarks, updated_at |
| `purchase_plans` | id, bom_item_id (FK), created_by (FK users), planned_qty, supplier, remarks, status, created_at |
| `purchase_requests` | id, purchase_plan_id (FK), raised_by (FK users), reviewed_by (FK users), request_number, estimated_cost, justification, status, finance_remarks, raised_at, reviewed_at |

---

## 11. Build & run pipeline

### Backend
```bash
mvn clean compile          # 40 source files
mvn -DskipTests spring-boot:run
```
Spring Boot's embedded Tomcat starts on **8080**; Hibernate DDL runs; `DataSeeder` populates demo data on first run.

### Frontend
```bash
npm install                # 164 packages
npm run dev                # Vite dev server with HMR
```

### `start.sh` (project root)
A bash script that:
1. Detects missing prerequisites (Java 21, Maven, Node, MySQL) and installs them via Homebrew on macOS.
2. Starts MySQL via `brew services` and ensures the DB exists.
3. Spawns Spring Boot in the background, waits for any HTTP response on `/api/auth/login` (any 1xx–5xx ⇒ "Tomcat alive").
4. Runs `npm install` if `node_modules` is missing, then `npm run dev`.
5. Tails `logs/backend.log` + `logs/frontend.log`. Ctrl+C kills both.

Sub-commands: `backend`, `frontend`, `stop`.

---

## 12. Design decisions / rationale

| Decision | Why |
|---|---|
| **Email instead of username** | Single, naturally-unique identifier; matches modern UX expectations; aligns with the user requirement to drop `username`. |
| **`@JsonIgnore` on `User.password`** | API responses include nested user objects (`createdBy`, `raisedBy`, etc.). Without `@JsonIgnore`, the BCrypt hash would leak. Verified absent in smoke test. |
| **JWT, stateless** | No HTTP session → app horizontally scalable. CSRF disabled because there's no cookie auth. |
| **`@Enumerated(EnumType.STRING)`** | Stores enum names instead of ordinals — survives reordering/renaming, readable in the DB. |
| **`ddl-auto=update`** | Zero-touch schema for an academic project. For production, Flyway/Liquibase migrations would replace this. |
| **Spring Boot 4 + Java 21** | Latest LTS stack; matches the assignment brief. The pom uses the renamed `spring-boot-starter-webmvc` (Boot 4 split MVC out of the umbrella `web` starter). |
| **DTOs separate from entities** | DTOs define the wire shape; entities can evolve independently. Lombok's `@Data` keeps both terse. |
| **DataSeeder with idempotency guards** | Re-running the app doesn't duplicate rows. Demo never starts empty, but never grows on subsequent boots either. |
| **CORS pinned to `localhost:5173`** | Locks down which origin can call the API in dev. Easy to switch to env-driven for staging/prod. |

---

## 13. Likely viva questions & answers

> Use these to rehearse — they map 1:1 to the modules and design choices above.

**Q. Walk me through what happens when I click *Login*.**
A. `Login.jsx` calls `AuthContext.login(email, password)` → axios `POST /api/auth/login`. Backend's `AuthService.login` delegates to Spring's `AuthenticationManager`, which calls `UserDetailsServiceImpl.loadByEmail` to fetch the user and BCrypt-compares the password. On success, `JwtUtils.generateToken(email)` returns a 24 h HS256 JWT. The frontend stores `{ token, email, fullName, department }` in localStorage and React state, then routes to `/dashboard`.

**Q. How is role-based access enforced?**
A. Two layers. *Server*: `SecurityConfig` declares URL patterns mapped to `hasRole(...)` — Spring Security blocks unauthorised calls with 403 (verified). *Client*: `ProtectedRoute` redirects out-of-role nav back to `/dashboard`. The server is the source of truth — the client guard is purely UX.

**Q. Why `@JsonIgnore` on `password`?**
A. Many endpoints serialize `User` indirectly (e.g. `BomItem.createdBy`). Without `@JsonIgnore` the BCrypt hash would leak in every nested response. With it, only `id, email, fullName, department` appear (verified in smoke test).

**Q. Why JWT instead of sessions?**
A. Stateless API → no server-side session store. Frontend (or any client — mobile, Postman, curl) can authenticate purely with the token. Trade-off: token revocation is harder; for that we'd need a denylist or short token + refresh tokens.

**Q. How is the password stored?**
A. As a **BCrypt** hash. `SecurityConfig.passwordEncoder()` bean provides `BCryptPasswordEncoder`; `AuthService.register` calls `passwordEncoder.encode(plaintext)` before saving. Login compares via `BCryptPasswordEncoder.matches`, which embeds the salt in the hash.

**Q. Where does the workflow status come from?**
A. Each business entity has its own `RequestStatus` field. BOM rows default `PENDING`. Stock match doesn't carry a status — its presence + `shortfall` is the signal. Plans default `PENDING` and can be flipped via `PUT /api/purchase-plan/{id}/status`. PRs flip from `PENDING` → `APPROVED`/`REJECTED` only via `ApprovalController`.

**Q. How does Hibernate know to create the schema?**
A. `spring.jpa.hibernate.ddl-auto=update` makes Hibernate compare the entity metadata to the live schema on boot and run the necessary DDL. The startup log shows `create table users …` etc.

**Q. What if I changed an entity field?**
A. `update` adds new columns but doesn't remove or rename old ones — that's a known limitation. For renames (e.g. `username` → `email`) we drop the table once and let it recreate. In production we'd use Flyway / Liquibase migrations.

**Q. Why does `auth.getName()` return the email?**
A. `JwtUtils` puts the email in the JWT `subject` claim. `JwtAuthFilter` extracts it via `jwtUtils.getUsernameFromToken(token)` (the `username` here is just the JWT-API term — it's whatever's in `sub`). It then loads `UserDetails`, whose `getUsername()` returns the email. `Authentication.getName()` returns that, so services use `userRepository.findByEmail(email)` to get the full row.

**Q. Why split into `controller / service / repository`?**
A. **Separation of concerns.** Controllers handle HTTP/JSON; services contain business rules and orchestration; repositories abstract DB access. This makes the code testable layer-by-layer and lets us swap, e.g., MySQL for Postgres without touching controllers.

**Q. How would you add a new endpoint, e.g. "comment on a BOM"?**
A. (1) Add `BomComment` entity + repo. (2) Add a service method on `BomService`. (3) Add `POST /api/bom/{id}/comments` to `BomController`. (4) Add an authorization rule in `SecurityConfig` if needed. (5) Add a React UI card. The seeder can be extended to insert a couple of demo comments.

**Q. What's the JWT secret used for?**
A. HMAC-SHA256 signing key. Server signs the token on issue and verifies the signature on every request. If the secret leaks, anyone can forge tokens. For production it should be at least 256 bits of randomness, loaded from an env var or secret store.

**Q. What is `OncePerRequestFilter` and why use it?**
A. A Spring Security helper that guarantees `doFilterInternal` runs at most once per dispatcher chain — important because forwards/includes can cycle the filter chain, and we don't want JWT parsing to run multiple times.

**Q. How is the shortfall computed?**
A. `StockService.updateStock` calculates `shortfall = max(0, bomItem.requiredQty - req.availableStock)`. It's stored on the `StockItem` so the UI can show it without recomputing.

**Q. Could two warehouse users update stock for the same BOM and cause a race?**
A. Yes — there's no optimistic-lock (`@Version`) field. Last write wins. For this academic scope it's acceptable; in production we'd add `@Version Long version` to `StockItem`.

**Q. Why `@OneToOne` on StockItem→BomItem instead of `@ManyToOne`?**
A. The domain says one BOM row gets exactly one stock match (kept fresh on each update). Using `@OneToOne` with a unique FK enforces that at the DB level too.

**Q. How does the React app know which routes a user can access?**
A. `ProtectedRoute` reads `useAuth().user.department` and compares to `allowedDepts`. The Navbar uses the same source to render only the relevant links. Both use the same enum strings as the backend — single source of truth.

**Q. What happens to the JWT when the user logs out?**
A. Frontend clears `localStorage.token` and `user`, so subsequent requests have no `Authorization` header → 401 from the backend. The token itself is still cryptographically valid until expiry — stateless tokens can't be revoked without a denylist.

**Q. What's `serverTimezone=UTC` doing in the JDBC URL?**
A. It forces the MySQL driver to interpret `LocalDate`/`LocalDateTime` as UTC. Without it, the driver guesses from the JVM time-zone, which can mismatch the DB and cause off-by-one-day bugs.

**Q. Why does the e2e test report total=4, approved=2 but I see only 1 from the seeder?**
A. Seed inserts 1 APPROVED + 1 REJECTED + 1 PENDING (= 3). The smoke test then adds one more APPROVE (= 4 total, 2 APPROVED, 1 REJECTED, 1 PENDING).

---

## 14. Known limitations & future work

| # | Area | Note |
|---|---|---|
| 1 | **No global exception handler** | Services throw `RuntimeException`; the front-end shows a generic "Error". An `@ControllerAdvice` returning structured `{ code, message }` would clean this up. |
| 2 | **JWT can't be revoked early** | Stateless design. Add a Redis-backed denylist or short-lived access + refresh tokens for proper session management. |
| 3 | **No audit log** | We capture who created/raised/reviewed each row but not the historical timeline of edits. Consider an `AuditEvent` table or Hibernate Envers. |
| 4 | **Concurrency** | No `@Version` field — last write wins on stock updates. Add optimistic locking for production. |
| 5 | **Frontend tests / backend tests** | Repo carries the test starters but only the default `@SpringBootTest contextLoads()` test runs. Add WebMvc + JPA slice tests + React Testing Library. |
| 6 | **Validation** | No `jakarta.validation` annotations on DTOs; the form fields are validated only on the React side. |
| 7 | **PR fields not collected** | `PurchaseRequest.estimatedCost` and `justification` are persisted but the React *Raise PR* path doesn't collect them. |
| 8 | **CORS / JWT secret not env-driven** | Both are hard-coded values in `application.properties`. Move to `@ConfigurationProperties` + env vars for staging/prod. |
| 9 | **No password reset / email verification** | Out of scope for this academic build. |

---

---

## 15. Gap fix — Production stock visibility in BOM/MRP

### Problem

Requirement 2 states that Production should be able to furnish details including **Available Stock** alongside Order Qty, BOM details, and Deadline. The original implementation only let Warehouse see and enter stock (`StockMatching.jsx`). Production users on the `/bom` page had no way to cross-check how much stock was available against what they were planning, leaving a functional gap.

### Root cause

1. **Backend** — `SecurityConfig` restricted `GET /api/stock` to `WAREHOUSE`, `PURCHASE`, `FINANCE` only. A Production JWT received a **403 Forbidden** when calling that endpoint.
2. **Frontend** — `BomMRP.jsx` never fetched stock data and the BOM table had no *Avail Stock* or *Shortfall* columns.

### Changes made

#### Backend — [`SecurityConfig.java`](purchase_request_system/src/main/java/com/bits/fsad/purchase_request_system/security/SecurityConfig.java) (line 35)

```java
// Before
.requestMatchers("/api/stock/**").hasAnyRole("WAREHOUSE", "PURCHASE", "FINANCE")

// After
.requestMatchers("/api/stock/**").hasAnyRole("PRODUCTION", "WAREHOUSE", "PURCHASE", "FINANCE")
```

`PRODUCTION` is now allowed to call `GET /api/stock` to read stock information. The POST endpoint (which mutates stock) is logically Warehouse-only — enforced at the service layer.

#### Frontend — [`BomMRP.jsx`](purchase-request-system-app/src/pages/BomMRP.jsx)

Five targeted changes:

| Change | Location | Detail |
|---|---|---|
| Add `stockItems` state | line 9 | `const [stockItems, setStockItems] = useState([])` |
| Fetch stock on mount | line 14 | `api.get('/stock').then(r => setStockItems(r.data)).catch(() => {})` — `.catch` silences the pre-Warehouse-match empty state |
| Build lookup map | line 31 | `const stockByBomId = Object.fromEntries(stockItems.map(s => [s.bomItem?.id, s]))` — O(1) look-up by BOM row ID |
| Add table headers | line 60 | `'Avail Stock'` and `'Shortfall'` inserted between `'Deadline'` and `'Status'` |
| Add table cells | lines 71–72 | `stockByBomId[item.id]?.availableStock ?? '-'` and `stockByBomId[item.id]?.shortfall ?? '-'` — show `-` until Warehouse has matched that row |

### Runtime behaviour after fix

| Scenario | Avail Stock column | Shortfall column |
|---|---|---|
| BOM item exists, Warehouse has NOT yet matched it | `-` | `-` |
| Warehouse matched, stock ≥ required | actual figure (e.g. `600`) | `0` |
| Warehouse matched, stock < required | actual figure (e.g. `300`) | positive number (e.g. `200`) |

The shortfall value is computed server-side in `StockService` as `max(0, requiredQty - availableStock)` and stored on `StockItem`; the frontend displays it directly — no client-side arithmetic.

### No new API endpoint required

`GET /api/stock` already returns `StockItem` rows with the nested `bomItem` object. The frontend map `stockByBomId` joins the two lists in the browser using `bomItem.id` as the key.

---

For credentials, run instructions, and quick-start, see **[README.md](README.md)**.
