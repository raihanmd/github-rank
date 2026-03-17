---
name: db-migration
description: Safely evolve Prisma/Postgres schema with reviewable migrations
compatibility: opencode
---

## What I do
Walk through planning, generating, and verifying schema changes without risking prod data.

## Steps
1. Confirm the desired data model change with the PRD or ticket.
2. Inspect current schema + migrations; document the delta.
3. Edit `prisma/schema.prisma`, then run `bun run prisma:generate` and `prisma migrate dev --name <change>` (only with approval).
4. Review the generated SQL and describe backward/forward compatibility.
5. Update repositories, DTOs, and shared types affected by the change.
6. Refresh seed data and add tests covering the new entities.
7. Provide rollout instructions (order of commands, backfill steps, feature flags).

## Output checklist
- [ ] Prisma schema + migration file committed.
- [ ] SQL reviewed with notes on impact.
- [ ] Seeds + repositories updated.
- [ ] Tests covering new columns/relations exist.
- [ ] Rollout + rollback guidance documented.
