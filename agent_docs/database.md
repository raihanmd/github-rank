# Database

## Stack
- PostgreSQL is the source of truth.
- Prisma manages schema + client generation.
- Redis caches full analysis results for 6 hours (not a source of truth).

## Migrations
- All schema changes must go through Prisma migrations.
- Never run `prisma migrate reset` or deploy without explicit confirmation.
- Generate a migration, review SQL, then commit both the Prisma change and generated SQL.
- Keep seed scripts idempotent; they run via `bun run seed`.

## Access rules
- Only repositories in `backend/src/repositories/` may call Prisma.
- Use transactions for multi-step writes that must stay consistent.
- Favor parameterized filters; no string concatenation in queries.
- Store GitHub or AI payload digests, not raw secrets or tokens.

## Data retention
- Cached analyses expire after 6 hours; eviction happens via CacheService.
- Store timestamps (`cached_at`) when persisting results to trace staleness.
