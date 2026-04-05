# Finance Dashboard Backend API

A production-quality REST API for a **Finance Dashboard System** built with:
- **Node.js + TypeScript + Express.js**
- **Prisma ORM + SQLite** (zero-config, portable database)
- **JWT Authentication** + **Role-Based Access Control (RBAC)**
- **Zod** for request validation

---

## Quick Start

### 1. Install dependencies

```bash
npm install
```

> **Note:** If the installed packages have version mismatches, run:
> ```bash
> npm install --legacy-peer-deps
> ```

### 2. Set up environment variables

Create a `.env` file in the root directory:

```env
DATABASE_URL="file:./dev.db"
JWT_SECRET="finance_dashboard_super_secret_key_2024"
JWT_EXPIRES_IN="7d"
PORT=3000
NODE_ENV="development"
```

### 3. Push schema and seed the database

```bash
npm run setup
```

This will:
- Apply the Prisma schema to SQLite (`npm run prisma:push`)
- Seed the database with 3 users and 25 financial records (`npm run seed`)

### 4. Start the development server

```bash
npm run dev
```

Server starts at: **http://localhost:3000**

Health check: **GET http://localhost:3000/health**

---

## Seed Credentials

| Role    | Email                   | Password      |
|---------|-------------------------|---------------|
| Admin   | admin@finance.com       | Admin@1234    |
| Analyst | analyst@finance.com     | Analyst@1234  |
| Viewer  | viewer@finance.com      | Viewer@1234   |

---

## API Reference

All protected routes require:
```
Authorization: Bearer <token>
```

### Authentication

| Method | Endpoint             | Access  | Description               |
|--------|----------------------|---------|---------------------------|
| POST   | /api/auth/register   | Public  | Register a new user        |
| POST   | /api/auth/login      | Public  | Login and get JWT token    |
| GET    | /api/auth/me         | All     | Get current user profile   |

**Register body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "Password@123",
  "role": "VIEWER"
}
```

**Login body:**
```json
{
  "email": "admin@finance.com",
  "password": "Admin@1234"
}
```

---

### User Management (Admin only)

| Method | Endpoint               | Description                   |
|--------|------------------------|-------------------------------|
| GET    | /api/users             | List all users                |
| GET    | /api/users/:id         | Get user by ID                |
| PUT    | /api/users/:id/role    | Update user role              |
| PUT    | /api/users/:id/status  | Activate or deactivate user   |

**Update role body:**
```json
{ "role": "ANALYST" }
```

**Update status body:**
```json
{ "status": "INACTIVE" }
```

---

### Financial Records

| Method | Endpoint         | Access           | Description                     |
|--------|------------------|------------------|---------------------------------|
| POST   | /api/records     | Admin            | Create a new financial record   |
| GET    | /api/records     | Admin, Analyst   | List records (filterable)       |
| GET    | /api/records/:id | Admin, Analyst   | Get record by ID                |
| PUT    | /api/records/:id | Admin            | Update a record                 |
| DELETE | /api/records/:id | Admin            | Soft-delete a record            |

**Create/Update body:**
```json
{
  "amount": 85000,
  "type": "INCOME",
  "category": "Salary",
  "date": "2024-01-05",
  "notes": "January salary"
}
```

**Query filters for GET /api/records:**
```
?startDate=2024-01-01&endDate=2024-03-31&category=Salary&type=INCOME&page=1&limit=20
```

---

### Dashboard (All authenticated roles)

| Method | Endpoint                          | Description                         |
|--------|-----------------------------------|-------------------------------------|
| GET    | /api/dashboard/summary            | Overall totals, net balance, category breakdown |
| GET    | /api/dashboard/recent-activity    | Last 10 transactions                |
| GET    | /api/dashboard/trends             | Monthly income/expense for 12 months|

**Sample summary response:**
```json
{
  "status": "success",
  "data": {
    "summary": {
      "totalIncome": 495500,
      "totalExpenses": 282900,
      "netBalance": 212600,
      "categoryBreakdown": {
        "salary": { "income": 425000, "expense": 0 },
        "rent":   { "income": 0, "expense": 125000 }
      }
    }
  }
}
```

---

## Access Control (RBAC)

| Action                          | VIEWER | ANALYST | ADMIN |
|---------------------------------|--------|---------|-------|
| Login / Register                | ✅     | ✅      | ✅    |
| View own profile                | ✅     | ✅      | ✅    |
| View dashboard summary          | ✅     | ✅      | ✅    |
| View recent activity            | ✅     | ✅      | ✅    |
| View monthly trends             | ✅     | ✅      | ✅    |
| View financial records          | ❌     | ✅      | ✅    |
| Create financial records        | ❌     | ❌      | ✅    |
| Update financial records        | ❌     | ❌      | ✅    |
| Delete financial records        | ❌     | ❌      | ✅    |
| Manage users (role/status)      | ❌     | ❌      | ✅    |

---

## Project Structure

```
.
├── prisma/
│   ├── schema.prisma     # Database schema (User, FinancialRecord)
│   ├── seed.ts           # Seed script with demo data
│   └── dev.db            # SQLite database (auto-generated)
├── src/
│   ├── app.ts            # Express app setup
│   ├── server.ts         # Server entry point
│   ├── config/
│   │   └── env.ts        # Environment variable validation
│   ├── controllers/      # HTTP request handlers
│   ├── middlewares/
│   │   ├── auth.middleware.ts   # JWT validation
│   │   ├── role.middleware.ts   # RBAC enforcement
│   │   └── error.middleware.ts  # Global error handler
│   ├── routes/           # Express route definitions
│   ├── schemas/          # Zod validation schemas
│   ├── services/         # Business logic layer
│   │   ├── auth.service.ts
│   │   ├── user.service.ts
│   │   ├── record.service.ts
│   │   └── dashboard.service.ts
│   ├── utils/
│   │   ├── AppError.ts   # Custom error class
│   │   ├── catchAsync.ts # Async handler wrapper
│   │   └── jwt.ts        # JWT sign/verify
│   └── lib/
│       └── prisma.ts     # Singleton Prisma client
├── .env                  # Environment variables (not committed)
├── package.json
├── tsconfig.json
└── README.md
```

---

## Assumptions & Tradeoffs

1. **SQLite over Postgres/MySQL** — Chosen for portability and zero configuration. The Prisma schema can be switched to Postgres by changing one line in `schema.prisma`.
2. **Soft deletes** — Financial records are never hard-deleted; `isDeleted: true` flags them. This preserves audit history.
3. **`VIEWER` role has dashboard access** — Viewers can see summary data (totals, trends) but cannot see individual transaction records. This mirrors a typical business dashboard scenario.
4. **Role assignment on register** — Roles can be set during registration for easy testing. In production, this would be removed and all new users defaulted to VIEWER.
5. **Passwords hashed with bcrypt (cost=12)** — Intentionally high to slow brute-force; adjust for test performance if needed.
6. **Category is a free-text string** — Rather than a fixed enum, allowing flexibility in categorization. In production, a separate `Category` table would be preferable.

---

## Scripts

| Command            | Description                                |
|--------------------|--------------------------------------------|
| `npm run dev`      | Start dev server with hot reload           |
| `npm run build`    | Compile TypeScript to `dist/`              |
| `npm start`        | Run compiled production build              |
| `npm run setup`    | Push schema + seed database (first-time)   |
| `npm run seed`     | Re-seed the database                       |
| `npm run prisma:push` | Apply schema changes to SQLite          |
