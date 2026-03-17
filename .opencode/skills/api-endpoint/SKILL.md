---
name: api-endpoint
description: Create a complete REST API endpoint with validation, service, repository, and tests
compatibility: opencode
---

## What I do
Guide creation of a full REST endpoint following the project's layered architecture.

## Steps
1. Define the route with a Zod validation schema.
2. Create or update the controller (parse input + call service).
3. Create or update the service (business logic, no Prisma).
4. Create or update the repository (Prisma queries only).
5. Add to shared types if the request/response is new.
6. Write integration tests for the new endpoint.

## Output checklist
- [ ] Route added to `backend/src/routes/`.
- [ ] Zod schema validates every input.
- [ ] Controller calls the service, never the repository.
- [ ] Service returns `Result<T, AppError>`.
- [ ] Integration test covers success + error cases.
- [ ] Shared types updated if the response shape changed.
