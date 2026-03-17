---
description: Sync shared types from backend to frontend
agent: build
---

Sync shared types:

1. Read `backend/src/types/shared.ts`.
2. Compare with `frontend/src/types/shared.ts`.
3. List all differences.
4. Update `frontend/src/types/shared.ts` to match backend.
5. Search `frontend/src/` for usages of the changed types.
6. Report files that need updates because of type changes.

Do NOT update those usage files — only report them.
