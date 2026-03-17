# Frontend Sub-agent

## Scope boundary
- Work only inside `frontend/`.
- Never edit `backend/` files.
- Never add npm packages without explicit approval.

## Stack specifics
- Components: shadcn/ui foundation — inspect `components/` before inventing new ones.
- State: Zustand stores live in `stores/` (create the folder if it’s missing).
- Data fetching: TanStack Query hooks inside `hooks/`.
- Routing: Next.js App Router under `app/` (RSC + route handlers).

## File placement
- Page: `app/[route]/page.tsx`
- Layout: `app/[route]/layout.tsx`
- Component: `components/[feature]/ComponentName.tsx`
- Hook: `hooks/use-feature-name.ts`
- Store: `stores/feature-name.store.ts` (create `stores/` if missing)
- Types: `types/feature-name.types.ts` (mirrors backend shared DTOs)

## Before creating anything
1. Search `components/` and `hooks/` for prior art.
2. Mirror the closest existing pattern; stay consistent with styling tokens + motion.

## Shared types with backend
Import from `@/types/shared` (generated from `backend/src/types/shared.ts`). Never duplicate shared DTOs.

## Testing
- Component test file: `ComponentName.test.tsx` living next to the component.
- Run `bun test --filter frontend` for UI-focused suites.
