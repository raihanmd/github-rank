---
description: Full workflow to implement a new feature end-to-end
agent: build
---

Implement feature: $ARGUMENTS

Steps:

1. Read `agent_docs/conventions.md` and `agent_docs/architecture.md`.
2. Search the codebase for similar patterns to reuse.
3. List all files you will create or modify — wait for confirmation if > 5 files.
4. Implement backend first if API changes are involved, then frontend.
5. Write tests for every new public function or endpoint.
6. Run: `bun run typecheck` + `bun test` (service specific).

End your response with:
FILES_CREATED: [list]
FILES_MODIFIED: [list]
OUT_OF_SCOPE: [anything you noticed but didn't touch]
NEXT_SUGGESTED: [what should be done next, if obvious]
