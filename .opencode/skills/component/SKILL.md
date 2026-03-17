---
name: component
description: Create a React component following project patterns with tests
compatibility: opencode
---

## What I do
Guide creation of a UI component with proper placement, types, and tests.

## Steps
1. Check `src/components/` for similar existing components.
2. Decide placement: feature component vs shared component.
3. Define a props interface (no `any`, use shared types if backend data).
4. Implement with shadcn/ui primitives where possible.
5. Add a TanStack Query hook in `src/hooks/` if data fetching is required.
6. Write a component test.

## Output checklist
- [ ] Props typed (no `any`).
- [ ] Uses existing shadcn/ui primitives.
- [ ] Data fetching extracted to a hook.
- [ ] Test file next to the component.
- [ ] Component exported as a named export.
