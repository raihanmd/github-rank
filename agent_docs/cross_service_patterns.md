# Cross-service Patterns

## When a task touches both frontend and backend

### Order of operations
1. Update shared DTOs in `backend/src/types/shared.ts`.
2. Implement or adjust backend route → controller → service → repository.
3. Cover happy + error paths with backend integration tests.
4. Sync `frontend/src/types/shared.ts` from backend output (see `.opencode/commands/sync-types.md`).
5. Wire TanStack Query hooks + UI components to the updated API.
6. Add/refresh frontend tests (component + hook) to cover the new contract.

### Shared types flow
`backend/src/types/shared.ts` → export script → `frontend/src/types/shared.ts`. Never fork types.

### API contract changes
- Update the Zod schema + OpenAPI snippet in the backend route.
- Revise shared DTOs + regenerate clients.
- Search for the affected endpoint string (e.g., `/api/analyze`, `/api/result`) and update all frontend usages.
- Update documentation in `agent_docs/api_contracts.md` if the surface changes materially.
