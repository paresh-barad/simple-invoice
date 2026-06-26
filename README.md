# SimpleInvoice

Full-stack invoice management application built for the 101 Digital Full Stack Assessment (v2.3.1).

## Project overview

SimpleInvoice is a monorepo with a React SPA and a NestJS REST API backed by PostgreSQL. Reviewers can sign in, browse a paginated invoice list with search/filter/sort, view invoice detail (including derived overdue status), and create draft invoices with server-calculated totals.

## Architecture

```
┌─────────────┐     HTTP/JSON      ┌─────────────┐     TypeORM     ┌────────────┐
│   React     │ ─────────────────► │   NestJS    │ ──────────────► │ PostgreSQL │
│  (Vite)     │ ◄───────────────── │   REST API  │ ◄────────────── │            │
└─────────────┘     JWT Bearer     └─────────────┘                 └────────────┘
```

**Layering (backend):** Controllers → Services → TypeORM repositories/entities. DTOs validate input; a global exception filter normalizes errors; Swagger documents the contract.

**Frontend:** Route-level pages, shared layout/components, Axios API client with auth interceptors, and lightweight form validation that mirrors server rules (UX only — totals are never computed client-side).

## Folder structure

```
simple-invoice/
├── frontend/
│   ├── src/
│   │   ├── api/              # Axios client + API helpers
│   │   ├── auth/             # Auth constants
│   │   ├── components/       # Layout, protected route
│   │   ├── context/          # Auth context
│   │   ├── pages/            # Login, list, detail, create
│   │   ├── types/            # Shared TypeScript types
│   │   └── utils/            # Formatting + form validation
│   ├── nginx.conf
│   └── Dockerfile
├── backend/
│   ├── src/
│   │   ├── auth/             # Login, JWT strategy, guards
│   │   ├── invoices/         # Entities, DTOs, service, calculations
│   │   ├── users/
│   │   ├── database/         # Seed script
│   │   └── common/           # Filters, health, constants, utils
│   ├── test/                 # E2E tests
│   └── Dockerfile
├── docker-compose.yml
├── .env.example
└── README.md
```

## Tech stack

| Layer | Technologies |
|---|---|
| Frontend | React 18, TypeScript, Vite, React Router, Axios, Vitest |
| Backend | NestJS 10, TypeORM 0.3, class-validator, Swagger, JWT, bcrypt, Helmet |
| Database | PostgreSQL 16 |
| Runtime | Node 20 (Docker), Docker Compose |

## Default reviewer credentials

| Field | Value |
|---|---|
| Email | `reviewer@simpleinvoice.com` |
| Password | `Reviewer@123` |

Seeded via `npm run seed` or Docker when `RUN_SEED=true`.

## Exposed ports

| Service | Port |
|---|---|
| Frontend (Docker) | `8080` |
| Frontend (local dev) | `5173` |
| Backend API | `3000` |
| Health check | `http://localhost:3000/health` |
| Swagger docs | `http://localhost:3000/api/docs` |
| PostgreSQL | `5432` |

## Quick start with Docker

```bash
cp .env.example .env
docker compose up --build
```

Open:

- App: http://localhost:8080
- API docs: http://localhost:3000/api/docs

The backend waits for PostgreSQL, optionally seeds (`RUN_SEED=true` by default), then starts the API. Set `RUN_SEED=false` in `.env` to keep data across backend restarts.

## Local development without Docker

### 1. Database

Start PostgreSQL and create a database matching `.env.example`.

### 2. Backend

```bash
cd backend
cp ../.env.example .env
npm install
npm run start:dev
```

### 3. Seed data

```bash
cd backend
npm run seed
```

Seed uses Appendix A mock data (fixed UUIDs) plus 35 generated invoices (36 total). Overdue is never stored — only `Draft`, `Pending`, and `Paid` are persisted.

### 4. Frontend

```bash
cd frontend
npm install
npm run dev
```

## API overview

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/auth/login` | No | Authenticate and receive JWT |
| GET | `/auth/me` | Yes | Current user profile |
| GET | `/invoices` | Yes | Paginated list with search, filter, sort |
| GET | `/invoices/:id` | Yes | Invoice detail |
| POST | `/invoices` | Yes | Create draft invoice |
| GET | `/health` | No | Liveness probe |

`GET /invoices` query params: `page`, `pageSize`, `sortBy`, `ordering`, `status`, `keyword`, `fromDate`, `toDate`.

### Business rules (server-side)

- `subTotal = quantity × rate`
- `tax = subTotal × (taxPercent / 100)`
- `total = subTotal + tax − discount` (discount validated so total ≥ 0)
- `balance = total − totalPaid`
- New invoices are always **Draft** with `totalPaid = 0`
- **Overdue** is derived at read time when status is not Paid and `dueDate < today`
- `invoiceNumber` is unique (DB constraint + application check)
- `dueDate` must be on or after `invoiceDate`

## Environment variables

| Variable | Default | Description |
|---|---|---|
| `POSTGRES_USER` | `simpleinvoice` | Database user |
| `POSTGRES_PASSWORD` | `simpleinvoice` | Database password |
| `POSTGRES_DB` | `simpleinvoice` | Database name |
| `POSTGRES_PORT` | `5432` | Host port for Postgres |
| `DATABASE_HOST` | `localhost` | DB host (`db` in Docker) |
| `DATABASE_PORT` | `5432` | DB port |
| `DATABASE_USER` | `simpleinvoice` | Backend DB user |
| `DATABASE_PASSWORD` | `simpleinvoice` | Backend DB password |
| `DATABASE_NAME` | `simpleinvoice` | Backend DB name |
| `JWT_SECRET` | *(required in prod)* | Signing secret for access tokens |
| `JWT_EXPIRY` | `3600` | Token lifetime in seconds |
| `PORT` | `3000` | API listen port |
| `CORS_ORIGIN` | `http://localhost:5173` | Comma-separated allowed origins |
| `NODE_ENV` | `development` | Environment mode |
| `RUN_SEED` | `true` | Run seed on backend container start |
| `VITE_API_URL` | `http://localhost:3000` | Frontend API base URL (build-time) |

## Testing

### Backend

```bash
cd backend
npm test
npm run test:e2e
```

Covers invoice calculations, service logic, and HTTP flows (create/list, duplicate invoice number).

### Frontend

```bash
cd frontend
npm test
```

Covers login validation, currency/date formatting, and create-invoice form rules.

## Design decisions

- Customer fields are embedded on `invoices` (assessment allows embedded or separate table).
- Monetary totals and status derivation live only in the backend.
- JWT access token in `localStorage`; 401 responses clear the session via a shared event (no hard reload).
- `RUN_SEED` gates Docker re-seeding so reviewers can preserve data when needed.
- Helmet, CORS, validation pipe whitelist, and escaped LIKE search for keyword queries.

## Assumptions

- Single seeded reviewer user; registration is out of scope.
- Invoice edit/delete is not required.
- UI creates one line item; schema supports multiple items for future use.
- `totalPaid` is seed/display data; new invoices start with `0` paid.

## Known limitations

- Access token only (no refresh token).
- Schema is applied via TypeORM synchronize in development; production Docker relies on seed/migrations alignment.
- No rate limiting (acceptable for assessment scope).
- Frontend does not implement optimistic updates or offline support.

## Future improvements

- Refresh tokens and httpOnly cookie storage.
- Dedicated migrations instead of synchronize in dev.
- Invoice edit, void, and payment recording endpoints.
- Multi-line-item create form.
- E2E tests with Playwright across the full UI flow.

## Submission

Repository includes source, README, Docker setup, Swagger docs, tests, and seed data based on Appendix A plus generated records.
