# Architecture

## Service map

```
Browser (Next.js App Router)
  └─ POST /api/analyze { username }
         ↓
Backend (NestJS on Bun)
  ├─ RateLimitService → guard IP + username quota
  ├─ CacheService → read/write Redis (6h TTL)
  ├─ GitHubService → REST + GraphQL data pulls
  ├─ DataNormService → map raw GitHub payload → AnalysisInput DTO
  ├─ AIService → call Kilo AI for AnalysisResult JSON
  └─ CacheService → persist + return response
```

## Decision boundaries

- Authentication: backend issues and validates tokens; frontend only forwards headers.
- GitHub access: only `GitHubService` talks to GitHub REST/GraphQL APIs.
- AI analysis: `AIService` encapsulates the Kilo AI call + schema validation.
- Rate limiting: `RateLimitService` (Upstash) is checked before any expensive work.
- Caching: Redis holds completed analyses keyed by username for 6 hours minimum.
- Frontend state: UI state (search, filters) lives in Zustand; server data via TanStack Query.

## What lives where

| Concern                     | Location                                                                   |
| --------------------------- | -------------------------------------------------------------------------- |
| API contracts & shared DTOs | `backend/src/types/shared.ts` (mirrored to `frontend/src/types/shared.ts`) |
| GitHub/AI orchestration     | `backend/src/(domain))/`                                                   |
| Persistent storage rules    | `agent_docs/database.md`                                                   |
| Landing + result UI         | `frontend/src/app/` + `frontend/src/components/`                           |
| Cross-service flow          | `agent_docs/cross_service_patterns.md`                                     |
