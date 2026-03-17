---
description: Review all changes since main branch
agent: review
---

Review all changes in: $(git diff main --name-only)

For each changed file, check:

- [ ] No `any` type
- [ ] No direct DB calls outside the repository layer
- [ ] All new functions have tests
- [ ] Error handling uses `Result<T, AppError>`
- [ ] No hardcoded config values
- [ ] Follows naming conventions in `agent_docs/conventions.md`

Output a markdown table:

| File | Issues | Verdict |
