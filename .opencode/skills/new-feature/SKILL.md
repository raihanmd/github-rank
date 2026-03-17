---
name: new-feature
description: Plan and deliver a GitRank feature across frontend + backend
compatibility: opencode
---

## What I do
Provide a reusable workflow for features that may span services, ensuring contracts stay consistent with the PRD.

## Steps
1. Re-read the relevant section of `gitrank-prd.md` and summarize the acceptance criteria.
2. Decide the scope (frontend, backend, or both) and list all affected files.
3. Follow `agent_docs/cross_service_patterns.md` when touching both services.
4. Implement backend logic first (routes → controller → service → repository).
5. Sync shared types, then connect frontend hooks + components.
6. Write or update tests on every touched layer.
7. Run `bun run typecheck` + appropriate `bun test` suites and capture results.

## Output checklist
- [ ] Acceptance criteria restated + satisfied.
- [ ] Shared DTOs synced between backend and frontend.
- [ ] Tests added for every new public API or component.
- [ ] Follow-up tasks captured under `OUT_OF_SCOPE` if deferred.
