# SkillUp — Frontend

SkillUp is a beginner-friendly course enrollment platform built for the Programming Hero Web Instructor Trainee Assessment. This is the Next.js frontend; the Express + Prisma backend lives in the `Course-Enrollment-Platform-Server` repository.

## Problem it solves

Learners need a simple place to browse courses, enroll, and pay, while instructors need to create and manage their own courses and lessons, and admins need to moderate users and monitor platform activity. SkillUp implements all three roles with real server-side authorization, real database records, and Stripe test-mode payments.

## Roles & features

| Role | What they can do |
| --- | --- |
| **Student** | Register/login (email/password or Google), browse/search/filter/sort courses, view course details and lessons, pay via Stripe test Checkout, view enrollments and payment history, see personal stats. |
| **Instructor** | Create/edit/publish/archive/delete own courses, manage lessons (CRUD + position), view enrollments for own courses and revenue stats, update enrollment statuses for own courses. |
| **Admin** | View all users/courses/enrollments/payments, change user roles, block/unblock users (self-protection enforced), update any enrollment status, view platform-wide stats. |

## Tech stack

- Next.js 16 (App Router) + TypeScript + Tailwind CSS v4
- `@base-ui/react` Button + Lucide icons + shared design tokens in `src/app/globals.css`
- TanStack Query (server state, caching, invalidation)
- React Hook Form + Zod (client validation)
- ofetch with `credentials: "include"` (HttpOnly cookie auth)
- Next.js 16 proxy (`src/proxy.ts`) + client role guard in `(dashboard)/layout.tsx`
- Loading skeletons, empty/error states, toast notifications, and confirmation dialogs

## Live links (Vercel)

| Item | Link |
| --- | --- |
| Client (Vercel) | https://skillup-frontend-eta.vercel.app (also https://skillup-frontend-imranh-dev-portfolio.vercel.app) |
| Server (Vercel) | https://skillup-backend-imranh-dev-portfolio.vercel.app (also https://skillup-backend-five.vercel.app) |

Both projects are in the `imranh-dev-portfolio` Vercel team. Vercel Authentication (SSO deployment protection) has been disabled on these two projects so the public app and API are reachable without a Vercel login. See the backend README for the environment variables that still need to be configured in Vercel before live data, login, and payments work.

## Test logins (seeded demo accounts)

| Role | Email | Password |
| --- | --- | --- |
| **Admin** | `admin@skillup.com` | `Admin@123` |
| Instructor | `instructor@skillup.com` | `Instructor@123` |
| Student | `student@skillup.com` | `Student@123` |

The admin login is required to demonstrate role changes and blocking users. New public registrations always create `STUDENT` accounts.

## Key design decision

**Keep the HttpOnly auth cookie first-party with a Next.js API proxy.** The backend sets a JWT in an `HttpOnly`, `SameSite=Lax` cookie. In production the client and API are deployed on different domains, so calling the API directly from the browser would make the cookie cross-site and browsers could block it. `next.config.ts` therefore proxies `/api/:path*` to `BACKEND_URL`, and production sets `NEXT_PUBLIC_API_URL="/api"`. The browser only ever talks to its own origin, so cookies, logout, and protected routes work reliably without weakening cookie security. Another core decision: the frontend never sends a price — the backend reads the real course price from PostgreSQL and only confirms enrollment after the signed Stripe webhook arrives.

## Setup (local)

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env.local` and set values:
   ```env
   NEXT_PUBLIC_API_URL="/api"
   BACKEND_URL="http://localhost:5000"
   NEXT_PUBLIC_GOOGLE_CLIENT_ID=""
   ```
   The local `/api` proxy forwards to `BACKEND_URL`, keeping cookie behavior identical in dev and production. Set `NEXT_PUBLIC_GOOGLE_CLIENT_ID` to enable the Google Sign-In button.
3. Start the dev server:
   ```bash
   npm run dev
   ```
   Open `http://localhost:3000`.

Useful commands: `npm run build`, `npm run lint`, `npm run format`.

## Production deployment (Vercel)

Two Vercel projects are used: `skillup-frontend` (this directory) and `skillup-backend` (`../backend`).

Frontend project settings:

- Framework preset: **Next.js** (`vercel project update skillup-frontend --framework nextjs`)
- Root directory: `.` (this repository root)
- Environment variables (Production and Preview):
  - `NEXT_PUBLIC_API_URL` = `/api`
  - `BACKEND_URL` = `https://skillup-backend-imranh-dev-portfolio.vercel.app` (no trailing slash; server-side only)
  - `NEXT_PUBLIC_GOOGLE_CLIENT_ID` = your Google OAuth Web Client ID (optional)
- `next.config.ts` fails fast on Vercel if `BACKEND_URL` is missing, so a proxy misconfiguration cannot ship silently.

Backend project settings (see `../backend/README.md`):

- `CLIENT_URL` = `https://skillup-frontend-eta.vercel.app,https://skillup-frontend-imranh-dev-portfolio.vercel.app` (comma-separated allowlist used for CORS; first origin is used for Stripe success/cancel redirects)
- `DATABASE_URL` (pooled PostgreSQL), `JWT_SECRET`, `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` must be set manually in Vercel; never commit them.

Additional production steps:

1. Add the Vercel origin(s) to Google OAuth "Authorized JavaScript origins" if Google login is enabled.
2. Configure the Stripe webhook endpoint `https://skillup-backend-imranh-dev-portfolio.vercel.app/api/payments/webhook` and set `STRIPE_WEBHOOK_SECRET` on `skillup-backend`.
3. Run `npx prisma migrate deploy` (and `npm run seed` only if you want demo data) against the production database.
4. After changing Vercel environment variables, redeploy both projects so the new values are attached to the deployment.

## Payment flow (test mode)

1. Student clicks **Enroll & Pay** on a published course → `POST /api/enrollments/checkout`.
2. Backend reads the real price, creates a `PENDING` enrollment + payment, and returns a Stripe Checkout URL.
3. Student pays with a Stripe test card (`4242 4242 4242 4242`).
4. Stripe calls the signed webhook; only a verified `checkout.session.completed` event with `payment_status: "paid"` marks the payment `SUCCESS` and enrollment `PAID`. Duplicate webhooks are ignored (idempotent).
5. Locally, forward webhooks with `stripe listen --forward-to localhost:5000/api/payments/webhook` and put the printed `whsec_...` in `backend/.env`.

## Project structure

- `src/app/(public)` — home, course catalog, course details
- `src/app/(auth)` — login/register pages
- `src/app/(dashboard)` — role-guarded Student, Instructor, Admin dashboards
- `src/app/payment` — Stripe success/cancel return pages
- `src/lib/env.ts` — client-side production API base guard (`/api` only)
- `src/services` — typed API calls grouped by feature
- `src/components` — forms, dashboard widgets, shared UI
- `src/providers` — AuthProvider (loads `/auth/me`) and QueryProvider
- `src/proxy.ts` — Next.js 16 proxy; redirects unauthenticated users from `/student`, `/instructor`, `/admin` to `/login?next=...`
