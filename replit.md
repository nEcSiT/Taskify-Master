# Taskify

A personal task management web application that helps users organize, prioritize, track, and complete their daily tasks with a clean, intuitive interface.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080)
- `pnpm --filter @workspace/taskify run dev` — run the frontend (port 22180)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string
- Required env: `CLERK_SECRET_KEY`, `CLERK_PUBLISHABLE_KEY`, `VITE_CLERK_PUBLISHABLE_KEY` — auto-provisioned by Clerk setup

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- API: Express 5 + Clerk Auth (@clerk/express)
- DB: PostgreSQL + Drizzle ORM
- Frontend: React + Vite + Tailwind v4 + shadcn/ui
- Auth: Replit-managed Clerk (email/password + Google OAuth)
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- `lib/api-spec/openapi.yaml` — source of truth for all API contracts
- `lib/db/src/schema/tasks.ts` — tasks table schema
- `artifacts/api-server/src/routes/` — Express route handlers (tasks.ts, dashboard.ts, users.ts, health.ts)
- `artifacts/api-server/src/middlewares/requireAuth.ts` — Clerk auth middleware
- `artifacts/taskify/src/` — React frontend
- `lib/api-client-react/src/generated/` — generated React Query hooks (do not edit)
- `lib/api-zod/src/generated/` — generated Zod schemas for server validation (do not edit)

## Architecture decisions

- Authentication fully managed by Replit-managed Clerk (email/password + Google SSO). No custom auth code needed.
- Soft deletes: tasks are flagged `isDeleted=true` with a `deletedAt` timestamp rather than permanently removed. Trash page allows restore or permanent delete.
- Task status workflow: pending → in_progress → completed (or → cancelled at any point). `completedAt` timestamp auto-set/cleared by backend.
- All filtering/sorting done server-side via query params on `GET /api/tasks`.
- Dashboard stats computed on-the-fly from all non-deleted tasks. No separate materialized views needed at this scale.

## Product

- Landing page with product pitch (public)
- Sign up / sign in via Clerk (email + Google)
- Dashboard: task statistics, upcoming deadlines, recent tasks, quick actions
- Tasks page: full list with status/priority filters, sort controls
- Trash page: soft-deleted tasks with restore and permanent delete
- Profile page: user info display

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- Never run `pnpm dev` at workspace root — use per-artifact commands or workflows
- After OpenAPI spec changes, always re-run `pnpm --filter @workspace/api-spec run codegen`
- Clerk session cookies are automatic on web — do NOT add Bearer token auth to frontend API calls
- Route paths for Clerk MUST be exactly `"/sign-in/*?"` and `"/sign-up/*?"` (with the optional wildcard)
- `clerkMiddleware` must be mounted AFTER `clerkProxyMiddleware` in app.ts
- `publishableKeyFromHost` from `@clerk/react/internal` — never use raw `VITE_CLERK_PUBLISHABLE_KEY` directly

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
- See `.local/skills/clerk-auth/references/setup-and-customization.md` for Clerk setup reference
