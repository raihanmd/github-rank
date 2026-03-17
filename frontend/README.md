# GitRank Frontend

Next.js App Router UI for GitRank. It renders the landing hero, username capture flow, loading steps, and final score breakdown once the backend completes the AI analysis.

## Scripts

```bash
bun dev           # run the local dev server
bun run build     # production build
bun run lint      # eslint
bun run typecheck # strict TypeScript
```

## Stack

- Next.js 15 App Router with React Server Components
- Tailwind CSS + `tw-animate-css` for motion, shadcn/ui primitives for inputs/buttons
- Geist/Geist Mono font pairing with CSS variables defined in `app/globals.css`
- Future data fetching flows through TanStack Query hooks and shared DTOs from `@/types/shared`

## File map

```
app/
  layout.tsx      # Fonts + theme provider
  page.tsx        # Landing experience + CTA
components/
  search/
    SearchForm.tsx
  ui/
    button.tsx
    input.tsx
hooks/
lib/
  utils.ts        # cn helper
public/
types/
  shared.ts       # mirrored from backend/src/types/shared.ts
```

Components are grouped by feature (`components/search/*`, `components/result/*`, etc.) per the PRD file tree. Use the shared types to keep analysis inputs/results consistent with the backend.
