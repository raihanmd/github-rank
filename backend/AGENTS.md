# Backend Sub-agent

## What this is

NestJS backend for GitRank - analyzes GitHub profiles via AI.

## Stack

- **Runtime**: Bun + ESM
- **Framework**: NestJS
- **Cache**: Redis (ioredis)
- **AI**: Kilo AI

## Scope

- Work only in `backend/src/`
- No database needed (Redis for cache only)
- No auth needed (public data)

## Structure

```
src/
├── ai/           # AI analysis service
├── analyze/      # Main analysis endpoint
├── cache/        # Redis caching
├── github/       # GitHub API service
├── ratelimit/   # Rate limiting
├── app.module.ts
└── main.ts
```

## Commands

```bash
bun run dev      # Development
bun run build   # Production build
bun test        # Run tests
```

## Environment

```env
GITHUB_TOKEN=ghp_xxx    # GitHub PAT
AI_API_KEY=xxx          # Kilo AI key
REDIS_URL=redis://localhost:6379
```
