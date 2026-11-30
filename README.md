# EventHive API

A modular, layered backend API for **EventHive** — an event & ticket booking platform built with **Node.js**, **TypeScript** (strict mode), **Express 5**, **PostgreSQL** (`pg` Pool with parameterized raw SQL), **bcrypt**, **jsonwebtoken**, and **Zod**.

## Live Deployment & Links

- **Live Deployment URL:** `https://b8a2-eventhive-api-by-ab-mannan.vercel.app`
- **Interview Video Link:** `https://drive.google.com/drive/folders/1Vy2cYSqNs3TAzHHYEWgNkf7-HGD1nc8_?usp=sharing`

## Architecture

Layered, feature-based modular architecture (`route` → `controller` → `service` → `repository`):

- `src/app.ts` — Express app setup, middleware registration, route mounting
- `src/server.ts` — Local server entry point
- `api/index.ts` — Vercel serverless entry point
- `src/config/` — Environment configuration (`env.ts`) and PostgreSQL connection pool (`db.ts`)
- `src/db/schema.sql` — PostgreSQL DDL schema with constraints and indexes
- `src/middleware/` — JWT authentication & RBAC (`auth.middleware.ts`), Zod validation (`validate.middleware.ts`), centralized error handling (`error.middleware.ts`)
- `src/modules/` — `auth`, `event`, and `booking` modules

## Setup Instructions

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment variables:**
   Copy `.env.example` to `.env` and fill in your PostgreSQL `DATABASE_URL` and `JWT_SECRET`:
   ```bash
   cp .env.example .env
   ```

3. **Initialize database schema (optional — auto-runs on startup):**
   Execute `src/db/schema.sql` against your PostgreSQL database (NeonDB / Supabase / local PostgreSQL).

4. **Run in development mode:**
   ```bash
   npm run dev
   ```

5. **Build & run in production:**
   ```bash
   npm run build
   npm start
   ```

6. **Run tests & typecheck:**
   ```bash
   npm run typecheck
   npm test
   ```

## API Endpoints

### Auth
- `POST /api/v1/auth/signup` — Register a new user (`attendee` or `organizer`)
- `POST /api/v1/auth/login` — Authenticate and receive a JWT token

### Events
- `POST /api/v1/events` — Create an event (`organizer` only)
- `GET /api/v1/events` — List all events (supports `?search=query`)
- `GET /api/v1/events/:id` — Get single event with organizer details
- `PATCH /api/v1/events/:id` — Update own event (`organizer` owner only)
- `DELETE /api/v1/events/:id` — Delete own event if no confirmed bookings exist (`organizer` owner only)

### Bookings
- `POST /api/v1/bookings` — Book tickets for an event (authenticated `attendee` or `organizer`, not own event)
- `GET /api/v1/bookings` — Get authenticated user's bookings
- `PATCH /api/v1/bookings/:id/cancel` — Cancel own booking and restore available seats
