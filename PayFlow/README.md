# PayFlow — Digital Wallet & Payment Platform

> **Single Source of Truth (SSOT)**
>
> This document defines the project's purpose, requirements, architecture, technical decisions, development workflow, and implementation status.

---

## 1. Project Overview

**PayFlow** is a simulated digital wallet and peer-to-peer payment platform inspired by Paytm.

The objective is to build a realistic full-stack application that demonstrates industry-level backend engineering, database design, financial consistency, concurrency control, authentication, and system design.

This is not intended to be a basic CRUD project.

The application will allow users to:

- Register and authenticate.
- Create and manage a digital wallet.
- Add simulated money to their wallet.
- Transfer money to other users.
- View transaction history.
- Track financial transactions through a double-entry ledger.

The project is intended to be completed as a focused **2-day development sprint**, prioritizing correctness and engineering quality over unnecessary features.

### Important limitation

PayFlow is a simulated wallet.

It will not process real bank transfers, UPI payments, or real customer funds. Real-money payment processing would require payment-provider integration, reconciliation, security controls, and applicable regulatory compliance.

---

## 2. Technology Stack

### Frontend

- React.js
- Vite
- JavaScript
- Axios
- React Router
- Lucide React

### Backend

- Node.js
- Express.js
- REST API
- JWT authentication
- bcryptjs
- Zod validation

### Database

- PostgreSQL
- Prisma ORM

### Development and testing

- Git
- VS Code
- Postman / Thunder Client
- Nodemon
- Jest
- Supertest

### Optional / future

- Docker
- Docker Compose
- Socket.IO
- Swagger / OpenAPI
- GCP deployment

Do not introduce additional technologies unless they solve a clear requirement and fit the two-day timeline.

---

## 3. Repository Structure

The project uses separate frontend and backend applications.

```text
PayFlow/
│
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma
│   │   └── migrations/
│   │
│   ├── src/
│   │   ├── config/
│   │   ├── modules/
│   │   │   ├── auth/
│   │   │   ├── user/
│   │   │   ├── wallet/
│   │   │   ├── transfer/
│   │   │   ├── ledger/
│   │   │   └── admin/
│   │   │
│   │   ├── middleware/
│   │   ├── validators/
│   │   ├── utils/
│   │   ├── app.js
│   │   └── server.js
│   │
│   ├── .env
│   ├── package.json
│   └── package-lock.json
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── hooks/
│   │   ├── context/
│   │   ├── App.jsx
│   │   └── main.jsx
│   │
│   ├── public/
│   ├── package.json
│   └── package-lock.json
│
├── .gitignore
└── README.md
```

The actual folder structure may evolve, but the separation between frontend and backend must remain clear.

---

## 4. Architecture

PayFlow will use a **modular monolith**.

We will not implement microservices during the initial sprint.

### Backend architecture

```text
React Frontend
      |
      | HTTP / REST API
      |
Express Application
      |
      ├── Authentication Module
      ├── User Module
      ├── Wallet Module
      ├── Transfer Module
      ├── Ledger Module
      └── Admin Module
      |
      ├── Middleware
      ├── Validation
      └── Error Handling
      |
Prisma ORM
      |
PostgreSQL
```

### Module responsibilities

**Controller**

Handles HTTP requests, responses, and status codes.

**Service**

Contains business logic and application rules.

**Repository**

Handles database queries and persistence.

**Routes**

Defines API endpoints and middleware.

Controllers must not contain complex financial business logic.

Financial operations must be implemented in dedicated services.

---

## 5. Core Functional Requirements

### Authentication

- User registration.
- Login using email and password.
- Password hashing using bcryptjs.
- JWT access tokens.
- Refresh tokens.
- Refresh-token rotation.
- Logout and refresh-session revocation.
- Protected routes.
- Role-based authorization.

### Wallet

- Automatically create one wallet per user.
- Retrieve wallet balance.
- Simulated wallet top-up.
- Wallet status management.
- ACTIVE, FROZEN, and CLOSED wallet states.

### Transfers

- Transfer money using recipient email or phone.
- Validate recipient.
- Prevent self-transfer.
- Validate available balance.
- Prevent negative balances.
- Generate unique transaction references.
- Create debit and credit ledger entries.
- Handle concurrent transfers.
- Prevent duplicate requests using idempotency keys.

### Transaction history

- View sent and received transactions.
- View transaction details.
- Filter by type and status.
- Paginate transaction history.
- Display transaction references.

### Administration

- View users.
- View transactions.
- Freeze and unfreeze wallets.
- Maintain audit logs for sensitive operations.

---

## 6. Database Design

The initial database will contain the following entities.

### User

Stores user identity and authentication information.

Important fields:

- id
- name
- email
- phone
- passwordHash
- role
- createdAt
- updatedAt

### Wallet

Stores the user's current available balance and wallet status.

Important fields:

- id
- userId
- balancePaise
- status
- createdAt
- updatedAt

Each user must have exactly one wallet.

### Transaction

Represents a business-level financial operation.

Important fields:

- id
- reference
- type
- status
- amountPaise
- senderWalletId
- receiverWalletId
- createdAt

### LedgerAccount

Represents an account participating in financial accounting.

Important fields:

- id
- accountType
- walletId

Each wallet will have one corresponding ledger account.

A platform clearing account will represent simulated external funding.

### LedgerEntry

Represents an individual debit or credit.

Important fields:

- id
- transactionId
- accountId
- entryType
- amountPaise
- createdAt

Ledger entries must be immutable.

### IdempotencyRecord

Prevents duplicate financial operations.

Important fields:

- id
- userId
- key
- requestHash
- transactionId
- createdAt

The combination of userId and key must be unique.

### RefreshSession

Manages refresh-token sessions.

Important fields:

- id
- userId
- tokenHash
- expiresAt
- revokedAt
- createdAt

### AuditLog

Tracks sensitive operations such as wallet freezing, administrative actions, and security events.

---

## 7. Financial Engineering Rules

These rules are mandatory.

### Rule 1: Store money in paise

All monetary values must be stored as integer paise using PostgreSQL BIGINT.

Example:

₹500 = 50,000 paise

Never use floating-point values for financial calculations.

### Rule 2: Double-entry ledger

Every successful financial transaction must have balanced ledger entries.

For every transaction:

Total debits = Total credits

Example: ₹500 transfer from User A to User B.

| Account       | Entry  | Amount |
| ------------- | ------ | -----: |
| User A wallet | Debit  | 50,000 |
| User B wallet | Credit | 50,000 |

### Rule 3: Atomic transfers

The following operations must occur inside one PostgreSQL transaction:

- Create transaction record.
- Debit sender wallet.
- Credit receiver wallet.
- Create debit ledger entry.
- Create credit ledger entry.
- Store idempotency result.

If any operation fails, everything must roll back.

### Rule 4: Concurrency control

Transfers must prevent race conditions and overspending.

Use:

- PostgreSQL transactions.
- Row-level locking.
- SELECT FOR UPDATE where appropriate.
- Consistent lock ordering.
- Database constraints.

Prisma interactive transactions may be used with parameterized raw SQL for row locking.

### Rule 5: Idempotency

Every transfer request must include an idempotency key.

Repeated requests with the same key and same payload must not create duplicate transfers.

The database must enforce uniqueness.

A repeated key with a different payload must be rejected.

### Rule 6: Ledger immutability

Ledger entries must not be updated or deleted through normal application operations.

Corrections must use compensating financial transactions.

### Rule 7: Balance consistency

Wallet balance is maintained as a cached balance for efficient reads.

The ledger is the financial record.

Wallet balance and ledger entries must remain consistent.

---

## 8. Authentication Decisions

Authentication will use:

- bcryptjs for password hashing.
- JWT access tokens.
- Refresh tokens.
- Refresh-token rotation.
- Refresh-token hashes stored in PostgreSQL.

Initial token configuration:

| Token         | Lifetime   |
| ------------- | ---------- |
| Access token  | 15 minutes |
| Refresh token | 7 days     |

Refresh tokens should be stored in HttpOnly cookies with appropriate Secure and SameSite settings.

Sensitive tokens must never be logged.

The refresh endpoint must validate and rotate refresh sessions.

---

## 9. API Design

Initial REST API endpoints:

### Authentication

```text
POST /api/auth/register
POST /api/auth/login
POST /api/auth/refresh
POST /api/auth/logout
```

### User

```text
GET /api/users/me
```

### Wallet

```text
GET /api/wallet
POST /api/wallet/topup
```

### Transfers

```text
POST /api/transfers
GET /api/transfers
GET /api/transfers/:id
```

### Ledger

```text
GET /api/ledger
```

### Administration

```text
GET /api/admin/users
GET /api/admin/transactions
PATCH /api/admin/wallets/:id/status
```

All protected endpoints must validate authentication and authorization.

Users must only access their own wallet and private transaction details.

---

## 10. Error Handling

The backend must use centralized error handling.

Expected error categories:

- Validation errors.
- Authentication errors.
- Authorization errors.
- Insufficient balance.
- Wallet frozen.
- Recipient not found.
- Duplicate idempotency key.
- Database transaction failure.
- Internal server errors.

Use consistent JSON responses.

Example:

```json
{
  "success": false,
  "message": "Insufficient balance",
  "code": "INSUFFICIENT_BALANCE"
}
```

Do not expose database credentials, stack traces, or internal implementation details in production responses.

---

## 11. Testing Requirements

The project must test financial correctness, not only successful API responses.

Important test scenarios:

1. User registration creates a wallet.
2. Duplicate email registration is rejected.
3. Login returns valid authentication tokens.
4. Wallet top-up increases balance correctly.
5. Successful transfer debits sender and credits receiver.
6. Insufficient balance fails.
7. Self-transfer is rejected.
8. Frozen wallet cannot transfer.
9. Duplicate idempotency request does not duplicate the transfer.
10. Concurrent transfers cannot overspend.
11. Failed financial operations roll back completely.
12. Ledger entries remain balanced.
13. Users cannot access other users' private transactions.
14. Admin-only operations reject normal users.

Use Jest and Supertest for backend testing.

---

## 12. Development Workflow

The project uses separate npm applications.

### Backend

Run commands inside the backend directory.

```powershell
cd backend
```

Install runtime dependencies:

```bash
npm install express cors dotenv bcryptjs jsonwebtoken cookie-parser helmet express-rate-limit zod
```

Install development dependencies:

```bash
npm install -D nodemon prisma
```

Install Prisma Client:

```bash
npm install @prisma/client
```

Initialize Prisma:

```bash
npx prisma init
```

### Frontend

Run commands inside the frontend directory.

```powershell
cd frontend
```

If the Vite project has not been initialized:

```bash
npm create vite@latest . -- --template react
```

Install dependencies:

```bash
npm install
npm install axios react-router-dom lucide-react
```

### Database

PostgreSQL database name:

```text
payflow_db
```

Default PostgreSQL port:

```text
5432
```

The actual database credentials must be stored in environment variables.

Never commit `.env` files.

### Seeded demo accounts

For a fresh local setup, create the `payflow_db` PostgreSQL database, copy `backend/.env.example` to `backend/.env`, and set `DATABASE_URL` to match your local PostgreSQL credentials. Then run the applications in separate terminals:

```powershell
cd backend
npm install
npm run db:migrate
npm run db:seed
npm run dev
```

```powershell
cd frontend
npm install
npm run dev
```

The frontend opens at `http://localhost:5173`. The API defaults to `http://localhost:5000`.

To seed the local demo accounts after applying the Prisma migration:

```powershell
cd backend
npm run db:seed
```

Use an account to sign in at `http://localhost:5173`:

| Account | Email | Password | Starting balance |
| --- | --- | --- | ---: |
| Sender | `demo@payflow.test` | `PayFlowDemo123!` | ₹5,000.00 |
| Recipient | `receiver@payflow.test` | `PayFlowDemo123!` | ₹0.00 |
| Administrator | `admin@payflow.test` | `PayFlowDemo123!` | ₹0.00 |

These are fictional local demo accounts for this simulated wallet. The seed command creates the initial sender top-up once and can be rerun safely. The administrator account can view users, transactions, and audit history, and manage wallet status. Do not reuse these credentials outside local development.

### Run the full app with Docker Compose

Install and start Docker Desktop, then run from the repository root:

```powershell
docker compose up --build
```

Compose starts PostgreSQL, applies migrations, seeds the demo users, starts the API, and serves the UI through Nginx. Open `http://localhost:8080` and sign in with one of the accounts above. The API is also available at `http://localhost:5000/api/health`.

The Compose passwords and JWT secrets are local demo defaults. Replace them and configure HTTPS before exposing the app outside local development. Stop the containers with `docker compose down`; the database volume is preserved.

---

## 13. Environment Variables

Backend `.env` will contain:

```env
PORT=5000

DATABASE_URL="postgresql://USER:PASSWORD@localhost:5432/payflow_db"

JWT_ACCESS_SECRET="replace-with-secure-secret"
JWT_REFRESH_SECRET="replace-with-secure-secret"

ACCESS_TOKEN_EXPIRES_IN="15m"
REFRESH_TOKEN_EXPIRES_IN="7d"

CLIENT_URL="http://localhost:5173"

NODE_ENV="development"
```

These are configuration placeholders.

Do not use the example secrets in a real deployment.

Frontend environment variables must use the Vite `VITE_` prefix.

Never expose database credentials or JWT signing secrets through frontend environment variables.

---

## 14. Git and Code Quality

Use Git from the root PayFlow directory.

Recommended commit sequence:

```text
chore: initialize project structure
chore: configure backend dependencies
chore: configure frontend dependencies
feat: initialize prisma and postgres
feat: implement authentication
feat: implement wallet module
feat: implement transfer engine
feat: implement double-entry ledger
feat: implement idempotency
feat: implement transaction history
feat: implement admin controls
test: add financial correctness tests
docs: finalize project documentation
```

Use meaningful commits.

Do not commit:

- node_modules
- .env
- secrets
- generated build artifacts
- unnecessary local configuration

---

## 15. Two-Day Development Plan

### Day 1 — Backend

1. Project setup.
2. PostgreSQL configuration.
3. Prisma schema and migration.
4. Authentication.
5. Wallet module.
6. Transfer service.
7. Ledger implementation.
8. Idempotency.
9. Financial correctness tests.

### Day 2 — Frontend and finalization

1. Login and registration UI.
2. Wallet dashboard.
3. Send money interface.
4. Transaction history.
5. Admin dashboard.
6. API integration.
7. Error handling.
8. Testing.
9. README and architecture documentation.
10. Docker setup if time permits.

Prioritize a correct financial backend over decorative UI or optional features.

---

## 16. Current Project Status

This section must be updated as development progresses.

### Completed

- [x] Project named PayFlow.
- [x] Backend folder created.
- [x] Frontend folder created.
- [x] Backend runtime dependencies installed:
  - express
  - cors
  - dotenv
  - bcryptjs
  - jsonwebtoken
  - cookie-parser
  - helmet
  - express-rate-limit
  - zod
- [x] Prisma schema and initial migration.
- [x] Registration, login, refresh rotation, and logout endpoints.
- [x] Authenticated wallet, top-up, transfer, history, transaction detail, and ledger endpoints.
- [x] Serializable transfer service with row locking and idempotency records.
- [x] Admin user/transaction endpoints and audited wallet status changes.
- [x] Responsive React wallet dashboard with sign-in, registration, top-up, transfer, and activity views.

### In progress

- [x] Backend development dependencies.
- [x] Prisma initialization.
- [x] Frontend Vite initialization.
- [x] Frontend dependencies.
- [x] PostgreSQL database creation through Docker Compose.
- [x] Local Docker Compose environment configuration.

### Not yet implemented

- [ ] Automated integration tests (Jest/Supertest are not configured yet).
- [ ] Real-money payment processing (out of scope; PayFlow is simulated).

### Local verification

- Frontend production build in Docker: passed.
- Frontend lint in Docker: passed with two React `set-state-in-effect` advisory warnings and no errors.
- Backend JavaScript syntax checks and Prisma schema validation in Docker: passed.
- Docker Compose rebuilt successfully; PostgreSQL, backend, and frontend are healthy.
- HTTP smoke checks: health returned 200 and wallet access without a token returned 401.
- Browser UI flow: signed in, added ₹1,000 simulated funds, and sent ₹250; balance and activity updated.
- Disposable-account API audit: registration, login, protected routes, top-up, transfer, idempotency, transaction detail/ledger, search, date/type/status filters, pagination, and recipient lookup passed; test account and transactions were removed afterward.
- Validation checks: invalid transaction type/date and too-short recipient lookup were rejected; seeded demo balance remained ₹5,000.00.
- Browser walkthrough in Chrome: dashboard loaded with summary/chart/activity; transaction navigation and reference search worked; receipt detail displayed the amount/reference; recipient lookup verified the demo recipient; the transfer review displayed the correct total and resulting balance. The final send action was intentionally left unsubmitted.
- Ledger balances matched for every tested top-up and transfer. Refresh rotation, logout revocation, admin authorization, and wallet freeze/unfreeze with audit logging passed.
- Concurrent transfer check: one request succeeded, the competing request returned insufficient balance, and no overspend occurred. Serialization conflicts are retried up to three times.
- Seeded demo credentials were verified by login; rerunning the seed did not add funds twice.
- These are manual smoke/integration checks; Jest/Supertest automation is not configured yet. The current UI lint also reports two non-blocking React effect warnings.
- Transaction search, date/status/type filters, pagination, wallet summaries, recipient lookup, shareable receipts, and admin UI are implemented. Their backing API flows passed; the core user browser flow was checked, but a separate browser walkthrough of the admin screen and every filter combination remains outstanding.

Start the backend with `cd backend; npm run dev` and the frontend with `cd frontend; npm run dev`. Vite proxies `/api` to `http://localhost:5000` during local development; set `VITE_API_URL` only when using a different API URL.

Do not mark any feature as completed until it has actually been implemented and verified.

---

## 17. Instructions for AI Agents

Any AI agent working on PayFlow must follow these instructions.

1. Read this README before making changes.
2. Treat this document as the project's source of truth.
3. Do not change the agreed technology stack without approval.
4. Do not introduce microservices during the initial sprint.
5. Do not implement financial operations as simple balance updates outside database transactions.
6. Do not use floating-point values for money.
7. Do not omit ledger entries from successful transfers.
8. Do not ignore concurrency or idempotency.
9. Do not generate large amounts of code without explaining the design.
10. Keep code modular and maintainable.
11. Follow the existing project structure.
12. Do not assume a feature is implemented based on this document alone.
13. Verify existing files before modifying them.
14. Preserve working code and avoid unnecessary rewrites.
15. Update the project status section when completing work.

### Expected response format from AI agents

When working on this project, provide:

- Current task.
- Files to create or modify.
- Design reasoning.
- Implementation.
- Commands to execute.
- Testing instructions.
- Expected result.
- Any remaining issues.

If an architectural decision conflicts with this README, explain the conflict and ask before changing the established design.

---

## 18. Definition of Done

PayFlow is considered complete when:

- Authentication works.
- Users have wallets.
- Simulated top-ups work.
- Transfers work correctly.
- Concurrent transfers cannot overspend.
- Duplicate requests are handled safely.
- Ledger entries balance.
- Financial operations are atomic.
- Transaction history works.
- Admin wallet controls work.
- Authorization is enforced.
- Critical tests pass.
- The application can be started locally.
- The README and setup instructions are accurate.

---

## Final Principle

PayFlow is being built to demonstrate real engineering ability.

The primary objective is not to maximize the number of features.

The primary objective is to build a system whose financial operations are correct, whose database design is defensible, whose failure scenarios are handled properly, and whose architecture can be explained confidently in a software engineering interview.
