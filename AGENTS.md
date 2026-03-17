# GitRank

## What this is

GitHub account intelligence and rating platform that turns GitHub profile data into an AI-scored report for developers, hiring teams, and students.

## Progress tracking (mandatory)

After completing ANY task:

1. Update agent_docs/progress.md — check off the task
2. Fill LAST_WORKING_ON, NEXT_ACTION

Before ending any session:

- Write a 3-sentence summary under "Last Session Summary"
- Commit progress.md: `git add agent_docs/progress.md && git commit -m "progress: [task ID] done"`

## Stack

- Frontend: Next.js App Router + Tailwind + shadcn/ui (`frontend/`)
- Backend: NestJS on Bun runtime + Prisma + Redis (`backend/`)
- DB: PostgreSQL managed via Prisma migrations
- AI: Kilo AI JSON API for the scoring engine

## Key commands

- `cd frontend && bun dev` — run landing + result UI
- `cd backend && bun dev` — start API with Bun watcher
- `cd backend && bun test` — backend unit + integration tests
- `cd backend && bun run prisma:generate` — sync Prisma client
- `cd frontend && bun run typecheck` — strict TS check

## Before every task

1. Read relevant files and the matching agent_docs section before editing.
2. State a plan in ≤3 bullets, wait for confirmation, then code.
3. If something stays ambiguous, ask one targeted question before continuing.

## Routing rules

- Frontend-only work → follow `frontend/AGENTS.md`
- Backend-only work → follow `backend/AGENTS.md`
- Cross-service changes → read `agent_docs/cross_service_patterns.md`
- Architecture uncertainty → read `agent_docs/architecture.md` first

## Scope discipline

List unrelated findings under `OUT_OF_SCOPE:` at the end of your reply. Do not fix them unless explicitly asked.

## Definition of done

Services build, relevant `bun test` suites pass, `bun run typecheck` is clean, and no TODOs remain.
