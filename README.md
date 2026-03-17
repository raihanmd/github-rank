# GitRank

GitRank is an AI-assisted intelligence platform that turns any public GitHub profile into an actionable rating. A GitHub username flows through a Bun-powered NestJS backend that orchestrates GitHub REST + GraphQL collection, data normalization, and structured calls to the Kilo AI JSON API. The Next.js App Router frontend renders the resulting grade, dimension breakdown, strengths, and advice in under a minute.

## Monorepo layout

```
.
├── frontend/    # Next.js App Router + Tailwind + shadcn/ui landing + report UI
├── backend/     # NestJS + Prisma + Redis-ready API running on Bun
├── agent_docs/  # Architecture, conventions, cross-service rules, progress log
├── .opencode/   # Agent + command configs for OpenCode orchestrations
├── gitrank-prd.md        # Product requirements document (v1)
└── opencode-setup.md     # OpenCode setup blueprint
```

## Getting started

```bash
bun install    # installs frontend + backend deps via workspaces

bun run dev:frontend
bun run dev:backend
```

Additional helpers:

| Script | Description |
| ------ | ----------- |
| `bun run typecheck` | Runs `frontend` strict TypeScript + placeholder backend checks |
| `bun run lint` | Lints both apps using their local configs |
| `bun run test:backend` | Executes backend Jest suites via Bun |

> **Note:** Each service directory also advertises its own scripts in `package.json`.

## Environment

Backend `.env` files expect the variables defined in [`backend/.env.example`](backend/.env.example):

- `DATABASE_URL` — Prisma PostgreSQL database
- `GITHUB_TOKEN` — PAT for GitHub REST + GraphQL calls
- `AI_API_KEY` — Kilo AI API key
- `REDIS_URL` — connection string for caching analysis results
- `RATE_LIMIT_MAX_PER_IP` — Upstash rate limit quota per hour

Frontend env vars (defined when deploying) include `NEXT_PUBLIC_BACKEND_URL`.

## Development protocol

1. Read the relevant `AGENTS.md` + `agent_docs/*` before coding.
2. Write a ≤3-bullet plan, wait for confirmation, then implement.
3. Update `agent_docs/progress.md` after **every** task (checkbox + status fields).
4. End sessions with a 3-sentence recap and commit the updated progress log.

Refer to [`gitrank-prd.md`](gitrank-prd.md) §2–§4 for the end-to-end flow, scoring schema, and API contracts.
