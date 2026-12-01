# PulseOps — Multi-Tenant Task & Incident Management System

PulseOps is a production-grade, multi-tenant project and incident management platform (inspired by Linear and Jira) built with **React , **Node.js (Express)**, **PostgreSQL**, **Drizzle ORM**, and **Socket.io**.

<img width="948" height="433" alt="Screenshot 2026-12-01 133703" src="https://github.com/user-attachments/assets/b8623531-d37a-4e82-969e-95463cf0323f" />
<img width="959" height="440" alt="Screenshot 2026-12-01 133613" src="https://github.com/user-attachments/assets/b09d6274-43a3-4c95-867b-0d8561cdfb68" /><img width="948" height="436" alt="Screenshot 2026-12-01 133751" src="https://github.com/user-attachments/assets/d9359d75-7553-4050-a160-4b881dbe71f0" />
<img width="959" height="442" alt="Screenshot 2026-12-01 133733" src="https://github.com/user-attachments/assets/47a1b317-7e4e-4bee-9faf-7c07857681ed" />
<img width="959" height="433" alt="Screenshot 2026-12-01 133717" src="https://github.com/user-attachments/assets/3c51e297-ddd9-4eb1-aca7-883ea3ef8803" />

<img width="942" height="436" alt="Screenshot 2026-12-01 133641" src="https://github.com/user-attachments/assets/cf5291e0-27fb-4134-803f-ae223273728c" />

# PulseOps — Multi-Tenant Task & Incident Management System

PulseOps is a production-grade, multi-tenant project and incident management platform (inspired by Linear and Jira) built with **React , **Node.js (Express)**, **PostgreSQL**, **Drizzle ORM**, **Redis**, and **Socket.io**.

---

## Table of Contents
1. [Tech Stack](#tech-stack)
2. [System Architecture & Layered Design](#system-architecture--layered-design)
3. [Database Indexing Strategy](#database-indexing-strategy)
4. [Solving the N+1 Query Problem](#solving-the-n1-query-problem)
5. [Concurrency & Data Integrity (OCC, Transactions & Idempotency)](#concurrency--data-integrity)
6. [Authentication & Token Refresh Queue](#authentication--token-refresh-queue)
7. [Local Setup & Installation](#local-setup--installation)
8. [Running Migrations, Seeding & Tests](#running-migrations-seeding--tests)

---

## Tech Stack

### Frontend (`/apps/web`)
- **Framework:** React 18 + Vite
- **Styling:** Tailwind CSS + Layout-matched Skeleton Loaders
- **Server State & Optimistic UI:** TanStack Query (React Query v5)
- **Forms & Validation:** React Hook Form + Zod
- **Real-Time Client:** Socket.io Client (org-scoped rooms)

### Backend (`/apps/api`)
- **Runtime & Framework:** Node.js + Express
- **Validation:** Zod request & environment schemas
- **Database & ORM:** PostgreSQL 16 + Drizzle ORM (`pg-core`) + `drizzle-kit`
- **Caching, Rate Limiting & Idempotency:** 
- **Real-Time Events:** Socket.io

---

## System Architecture & Layered Design

The backend enforces a strict unidirectional dependency flow so business logic and database queries remain decoupled from HTTP transport:

```text
Routes (Validation & Middleware)
  └── Controllers (HTTP Request/Response Mapping)
        └── Services (Transactions, OCC Logic, RBAC Rules, WS Broadcasts)
              └── Repositories (Pure Drizzle ORM Queries)
```

### Multi-Tenant Isolation & RBAC
Every workspace endpoint (`/api/orgs/:orgSlug/...`) passes through `requireTenantAccess`:
1. Verifies the authenticated `userId` against `organization_members` joined with `organizations.slug`.
2. Rejects unauthorized cross-tenant requests with `403 Forbidden` before hitting any controller.
3. Attaches `{ orgId, role }` to the request context to enforce granular permissions:
   - **MEMBER:** Create issues, update assigned issues, add comments.
   - **ADMIN:** Manage projects, assign any issue, soft-delete issues.
   - **OWNER:** Manage organization members and roles.

---

## Database Indexing Strategy

All schema changes are managed via `drizzle-kit generate` and `drizzle-kit migrate`. Key indexes include:

| Table | Index Columns | Type | Purpose |
| :--- | :--- | :--- | :--- |
| `organization_members` | `(org_id, user_id)` | Composite PK | Fast O(log n) tenant membership & role lookup on every workspace request. |
| `projects` | `(org_id, key)` | Unique Composite | Prevents duplicate project keys (e.g., `OPS`) within the same org while allowing reuse across different orgs. |
| `issues` | `(project_id, issue_number)` | Unique Composite | Enforces sequential, collision-free ticket IDs (`OPS-1`, `OPS-2`) per project. |
| `issues` | `(project_id, deleted_at, created_at, id)` | Composite B-Tree | Powers active issue filtering (`deletedAt IS NULL`) and deterministic keyset cursor pagination without `OFFSET` degradation. |
| `issues` | `to_tsvector('english', title \|\| description)` | GIN | Enables sub-millisecond full-text keyword search across titles and descriptions. |
| `audit_logs` | `(org_id, created_at, id)` | Composite B-Tree | Optimizes chronological cursor pagination for workspace audit feeds. |

---

## Solving the N+1 Query Problem

Fetching a Kanban board with nested assignee details and comment counts naively triggers `1` query for issues + `N` queries for assignees + `N` queries for comment counts.

PulseOps resolves this in **a single SQL query** inside `IssueRepository.listProjectBoard`:
- Uses `LEFT JOIN users` on `issues.assigneeId` to hydrate assignee metadata (`id`, `name`, `email`).
- Uses `LEFT JOIN comments` on `comments.issueId` combined with `GROUP BY issues.id, users.id` and `count(comments.id)::int` to compute exact comment counts in the database engine.
- Fetches `limit + 1` rows using `(createdAt, id)` keyset comparison to determine `nextCursor` in constant time regardless of table depth.

---

## Concurrency & Data Integrity

### 1. Atomic Issue Numbering & Audit Logging
Creating an issue runs inside `db.transaction()`:
1. Acquires a row-level lock (`SELECT id FROM projects WHERE id = $1 FOR UPDATE`) on the parent project to serialize concurrent issue creation within that project without blocking other projects.
2. Computes `MAX(issue_number) + 1`, inserts the issue, and writes an entry to `audit_logs`.
3. If either operation fails, the entire transaction rolls back automatically.

### 2. Optimistic Concurrency Control (OCC)
Every issue tracks an integer `version` column (default `1`):
- Clients send their current `version` when updating or moving an issue.
- Drizzle executes `UPDATE issues SET ..., version = version + 1 WHERE id = $1 AND version = $2`.
- If `0` rows are affected, the server responds with **`409 Conflict`** and the latest server state. On the frontend, TanStack Query catches the `409`, rolls back the optimistic Kanban card move, and notifies the user via toast.

### 3. Idempotency Keys
`POST /issues` supports an `Idempotency-Key` header backed by Redis (`TTL: 24h`). Duplicate network retries return the cached HTTP status and JSON payload without creating duplicate tickets.

---

## Authentication & Token Refresh Queue

PulseOps uses a dual-token JWT strategy:
- **Access Token:** Short-lived (`15m`), stored in memory on the client to prevent XSS extraction.
- **Refresh Token:** Long-lived (`7d`), stored in an `HttpOnly; Secure; SameSite=Strict` cookie with token rotation on every refresh.

### Concurrent 401 Request Queue (Frontend)
When multiple dashboard widgets fire simultaneous API calls just as the `15m` access token expires:
1. The first request receiving `401 Unauthorized` sets `isRefreshing = true` and initiates a single `POST /auth/refresh` call.
2. Any concurrent requests that also fail with `401` while `isRefreshing === true` are suspended as Promises inside `failedQueue`.
3. Once `/auth/refresh` resolves with a new access token, `processQueue()` replays all queued requests with the updated `Authorization: Bearer` header. If refresh fails, the queue rejects and redirects to `/login`.

---

## Local Setup & Installation

### 1. Prerequisites
- Node.js `>= 20`
- Docker & Docker Compose




### 3. Configure Environment Variables
Create `apps/api/.env`:
```env
PORT=5000
NODE_ENV=development
DATABASE_URL=postgresql://pulseops:pulseops_dev_password@localhost:5432/pulseops
REDIS_URL=redis://localhost:6379
JWT_ACCESS_SECRET=replace_with_strong_random_secret_1
JWT_REFRESH_SECRET=replace_with_strong_random_secret_2
CLIENT_URL=http://localhost:5173
```

Create `apps/web/.env`:
```env
VITE_API_URL=http://localhost:5000

```

### 4. Install Dependencies
```bash
npm install
```

---

## Running Migrations, Seeding & Tests

### Database Migrations
```bash
# Generate SQL migration files from schema changes
npm run db:generate --workspace=apps/api

# Apply pending migrations to PostgreSQL
npm run db:migrate --workspace=apps/api
```

### Seed Realistic Workspace Data
Populates **2 organizations**, **5 users** (`OWNER`, `ADMIN`, `MEMBER`), **3 projects**, and **50+ issues**:
```bash
npm run db:seed --workspace=apps/api
```

### Run Automated Integration Tests
Runs Vitest + Supertest suites verifying tenant isolation, OCC `409` conflicts, and transaction rollbacks:
```bash
npm run test --workspace=apps/api
```

### Start Development Servers
```bash
npm run dev
```
- **Frontend:** `http://localhost:5173`
- **Backend API:** `http://localhost:5000`
