# Conventions

## Naming
- Files: kebab-case.ts for backend and lowercase folders for frontend features.
- React components: PascalCase `.tsx`.
- Hooks: `useFeatureName.ts`.
- Prisma models + DB tables: snake_case in schema, singular model names.
- Env vars: SCREAMING_SNAKE_CASE, always read through `src/config.ts`.

## Patterns
- Backend services depend on repositories + other services via constructor injection; no singletons.
- Result pattern: services return `Result<T, AppError>` and let controllers map to HTTP responses.
- Validation happens once per request inside the route layer using Zod; no duplicate DTO validation downstream.
- TanStack Query handles server data on the frontend; no manual `fetch` in components.
- Cache hits must exit early; cache misses always re-populate Redis before returning.
- Rate limit failures always throw `AppError.rateLimitExceeded()` to standardize responses.

## Hard rules
- Never use `any`; prefer explicit interfaces or `unknown` with guards.
- No direct Prisma calls outside repositories.
- No hardcoded API keys, tokens, or usernames. Read from env + config helpers.
- Every new public function, hook, or service needs tests.
- Frontend + backend must share types via `shared.ts` sync; never redefine shapes manually.
