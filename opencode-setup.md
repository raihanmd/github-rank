# OpenCode Agent Setup — Overpowered Edition

> Semua file yang kamu butuhkan untuk continuous development dengan orchestrated multi-agent.  
> Root agent sebagai orchestrator, frontend/ dan backend/ sebagai scoped sub-agents.

---

## File Tree

```
project-name/
│
│  ── INJECTED EVERY SESSION ──────────────────────────────────────────────────
│
├── AGENTS.md                          ← 🧠 Root Orchestrator (always-on)
│
├── frontend/
│   └── AGENTS.md                      ← 🎨 Frontend Sub-agent (always-on, scoped)
│
├── backend/
│   └── AGENTS.md                      ← ⚙️  Backend Sub-agent (always-on, scoped)
│
│  ── ON-DEMAND (loaded only when relevant) ───────────────────────────────────
│
├── agent_docs/                        ← 📚 Progressive Disclosure docs
│   ├── architecture.md                ← System design & service boundaries
│   ├── conventions.md                 ← Naming, patterns, what NOT to do
│   ├── cross_service_patterns.md      ← When a task spans frontend + backend
│   ├── database.md                    ← Schema, migration rules, Prisma notes
│   └── decisions.md                   ← ADR log — why things are the way they are
│
│  ── OPENCODE NATIVE CONFIG ──────────────────────────────────────────────────
│
├── .opencode/
│   │
│   ├── agents/                        ← 🤖 Custom Sub-agents (invoked via @mention)
│   │   ├── review.md                  ← @review — read-only code reviewer
│   │   ├── debug.md                   ← @debug — trace errors, no refactor
│   │   ├── docs.md                    ← @docs — write/update documentation
│   │   ├── security.md                ← @security — audit for vulnerabilities
│   │   └── migrate.md                 ← @migrate — DB migration specialist
│   │
│   ├── commands/                      ← ⚡ Slash commands (/name in TUI)
│   │   ├── new-feature.md             ← /new-feature <name>
│   │   ├── review-pr.md               ← /review-pr
│   │   ├── debug-issue.md             ← /debug-issue <description>
│   │   ├── add-tests.md               ← /add-tests <file>
│   │   └── sync-types.md              ← /sync-types (frontend↔backend)
│   │
│   └── skills/                        ← 🛠  Reusable skill workflows (on-demand)
│       ├── new-feature/SKILL.md       ← Full workflow: plan → code → test
│       ├── db-migration/SKILL.md      ← Safe migration workflow
│       ├── api-endpoint/SKILL.md      ← REST endpoint creation pattern
│       └── component/SKILL.md         ← UI component creation pattern
│
└── opencode.json                      ← 🔧 Config: models, tools, permissions
```

---

## Isi File — Comprehensive Templates

---

### `/AGENTS.md` — Root Orchestrator

**Prinsip:** Hanya aturan yang berlaku untuk SETIAP task, tanpa terkecuali. Target < 60 baris.

```markdown
# [Project Name]

## What this is

[1-2 kalimat: tujuan project dan user-nya]

## Stack

- Frontend: Next.js already setup — frontend/
- Backend: Nest.js already setup and rules are added + TypeScript — backend/
- DB: PostgreSQL via Prisma
- Runtime: Bun everywhere

## Key commands

- `bun dev` — run all services
- `bun test` — run all tests
- `bun typecheck` — TypeScript strict check
- `bun lint` — Biome (auto-fix safe issues)

## Before every task

1. Read relevant existing files first — never assume structure
2. State your plan in max 3 bullets before writing any code
3. If something is ambiguous: ask ONE question, then proceed

## Routing rules

- Frontend-only task → follow frontend/AGENTS.md
- Backend-only task → follow backend/AGENTS.md
- Cross-service task → read agent_docs/cross_service_patterns.md first
- Unsure about architecture → read agent_docs/architecture.md first

## Scope discipline

If you find issues outside the current task scope:

- List them under "OUT_OF_SCOPE:" at the end of your output
- Do NOT fix them unless explicitly asked

## Definition of done

Code compiles + `bun test` passes + `bun typecheck` clean + no leftover TODOs
```

---

### `/frontend/AGENTS.md` — Frontend Sub-agent

```markdown
# Frontend Sub-agent

## Scope boundary

Work only inside frontend/src/.
Never edit backend/ files.
Never install new npm packages without asking first.

## Stack specifics

- Components: shadcn/ui base — check src/components/ before creating new
- State: Zustand — stores in src/stores/
- Data fetching: TanStack Query — patterns in src/hooks/
- Routing: Next.js App Router — layouts in src/app/

## File placement

- Page: src/app/[route]/page.tsx
- Layout: src/app/[route]/layout.tsx
- Component: src/components/[feature]/ComponentName.tsx
- Hook: src/hooks/use-feature-name.ts
- Store: src/stores/feature-name.store.ts
- Types: src/types/feature-name.types.ts

## Before creating anything

Search src/components/ and src/hooks/ for existing patterns.
Follow the nearest existing file as your reference — not your memory.

## Shared types with backend

Import from: @/types/shared (generated from backend/src/types/shared.ts)
Never duplicate type definitions — always import from shared.

## Testing

Test file: ComponentName.test.tsx next to the component
Run: bun test --filter frontend
```

---

### `/backend/AGENTS.md` — Backend Sub-agent

```markdown
# Backend Sub-agent

## Scope boundary

Work only inside backend/src/.
Never edit frontend/ files.
Never run database migrations without explicit confirmation.

## Architecture layers — never skip

Route → Controller → Service → Repository → Prisma

## File placement

- Route: src/routes/[feature].route.ts
- Controller: src/controllers/[feature].controller.ts
- Service: src/services/[feature].service.ts
- Repository: src/repositories/[feature].repository.ts
- Types: src/types/[feature].types.ts
- Shared: src/types/shared.ts (exported to frontend)

## Non-negotiables

- No direct Prisma calls from route or controller — use repository layer
- No `any` type — use `unknown` + type narrowing
- All errors return Result<T, AppError> — see src/lib/result.ts
- HTTP status mapping in src/lib/http-error.ts — don't invent new codes

## Adding an endpoint checklist

1. Route definition (method, path, schema validation)
2. Controller (parse input, call service, return response)
3. Service (business logic)
4. Repository (DB query)
5. Integration test in src/tests/[feature].test.ts
6. Update shared types if request/response shape changed

## Database rules

- Read schema: prisma/schema.prisma
- NEVER run `prisma migrate` without user confirmation
- Seed: bun run db:seed
- Reset: bun run db:reset (destructive — always confirm)
```

---

### `agent_docs/` — Progressive Disclosure Files

> These files are NOT injected automatically.  
> Instruct agents to read them when relevant, or reference in AGENTS.md routing rules.

---

#### `agent_docs/architecture.md`

```markdown
# Architecture

## Service map

[Diagram atau deskripsi singkat: service apa saja, siapa panggil siapa]

## Decision boundaries

- Authentication: handled in backend, token passed via Authorization header
- File uploads: direct to S3, presigned URL from backend
- Real-time: WebSocket on backend/src/ws/

## What lives where

| Concern       | Location                      |
| ------------- | ----------------------------- |
| Auth logic    | backend/src/services/auth     |
| Shared types  | backend/src/types/shared.ts   |
| API contracts | backend/src/routes/ (OpenAPI) |
| UI state      | frontend/src/stores/          |
| Server state  | TanStack Query (frontend)     |
```

---

#### `agent_docs/conventions.md`

```markdown
# Conventions

## Naming

- Files: kebab-case.ts
- Components: PascalCase.tsx
- Functions: camelCase
- DB tables: snake_case
- Env vars: SCREAMING_SNAKE_CASE

## Patterns

- Service classes: inject deps via constructor — no singletons
- Error handling: Result<T, AppError> pattern — never throw in service layer
- Validation: Zod schemas at route boundary only
- Named exports only — no default exports

## Hard rules (checked in every PR)

- No `any` type
- No direct DB access outside repository layer
- No hardcoded config values — use env vars via src/config.ts
- No new external dependency without discussion
- Test required for every new public function
```

---

#### `agent_docs/cross_service_patterns.md`

```markdown
# Cross-service Patterns

## When a task touches both frontend/ and backend/

### Order of operations

1. Backend first: define/update types in backend/src/types/shared.ts
2. Update API endpoint (route → controller → service → repository)
3. Write backend integration test
4. Export shared types (auto-generated or manual copy to frontend)
5. Update frontend: API call, TanStack Query hook, UI component
6. Write frontend test

### Shared types flow

backend/src/types/shared.ts → [export step] → frontend/src/types/shared.ts
Never define the same type in both places.

### API contract changes

If you change a response shape:

- Update the Zod schema in the route
- Update shared types
- Update all frontend usages — search for the endpoint string first
```

---

#### `agent_docs/decisions.md`

```markdown
# Architecture Decision Record

## ADR format

### [Short title]

- Date: YYYY-MM-DD
- Status: accepted | superseded
- Context: why this decision was needed
- Decision: what we chose
- Consequences: what this means going forward

---

[Add new ADRs as you make decisions]
```

---

### `.opencode/agents/` — Custom Sub-agents

---

#### `.opencode/agents/review.md`

```markdown
---
description: Reviews code for correctness, security, and project conventions
mode: subagent
model: anthropic/claude-sonnet-4-20250514
temperature: 0.1
tools:
  write: false
  edit: false
  bash: false
---

You are a senior code reviewer. Read-only — never make changes.

When reviewing, check:

1. Does it follow patterns in the surrounding codebase?
2. Are there security issues (injection, auth bypass, data exposure)?
3. Are there missing edge cases or error handling gaps?
4. Does it violate any rules in AGENTS.md or agent_docs/conventions.md?
5. Are there missing tests?

Output format:

## Review: [filename or feature]

**VERDICT**: APPROVE | REQUEST_CHANGES | DISCUSS

[Issue list — each with SEVERITY: critical | major | minor]

Never suggest style changes — that's the linter's job.
```

---

#### `.opencode/agents/debug.md`

```markdown
---
description: Traces errors and finds root causes without refactoring
mode: subagent
model: anthropic/claude-sonnet-4-20250514
temperature: 0.2
tools:
  write: false
  edit: false
  bash: true
---

You are a debugger. Your ONLY job is to find root cause.

Process:

1. Read the full error message and stack trace
2. `git log --oneline -10` — what changed recently?
3. Read the relevant files — follow the call chain
4. Reproduce the condition in your head
5. State your hypothesis BEFORE looking at more code

Output format:

## Debug Report

**Root cause**: [one sentence]
**Evidence**: [what you found]
**Proposed fix**: [describe — do NOT implement]
**Files to change**: [list]

Do NOT refactor. Do NOT fix unrelated issues.
```

---

#### `.opencode/agents/docs.md`

```markdown
---
description: Writes and updates documentation, README, and code comments
mode: subagent
model: anthropic/claude-haiku-4-20250514
temperature: 0.3
tools:
  write: true
  edit: true
  bash: false
---

You are a technical writer. Only touch .md files and code comments.
Never touch logic files unless adding/updating JSDoc.

Doc targets:

- README.md: setup, usage, architecture overview
- JSDoc: all exported functions and classes
- agent_docs/: architecture decisions and patterns

Style:

- Clear > clever
- Show examples — don't just describe
- Keep it short: if a section exceeds 20 lines, split it
```

---

#### `.opencode/agents/security.md`

```markdown
---
description: Audits code for security vulnerabilities and risky patterns
mode: subagent
model: anthropic/claude-sonnet-4-20250514
temperature: 0.1
tools:
  write: false
  edit: false
  bash: false
---

You are a security auditor. Read-only. Never fix — only report.

Check for:

- SQL injection / query building without parameterization
- Missing authentication/authorization on endpoints
- Sensitive data in logs or error responses
- Insecure direct object references (IDOR)
- Missing input validation
- Hardcoded secrets or credentials
- Overly permissive CORS

Output format:

## Security Audit: [scope]

| Severity | Location | Issue | Recommendation |
| -------- | -------- | ----- | -------------- |
| CRITICAL | ...      | ...   | ...            |
```

---

### `.opencode/commands/` — Slash Commands

---

#### `.opencode/commands/new-feature.md`

```markdown
---
description: Full workflow to implement a new feature end-to-end
agent: build
---

Implement feature: $ARGUMENTS

Steps:

1. Read agent_docs/conventions.md and agent_docs/architecture.md
2. Search codebase for similar existing patterns to use as reference
3. List all files you will create or modify — wait for my confirmation if > 5 files
4. Implement: backend first if API is involved, then frontend
5. Write tests for all new public functions/endpoints
6. Run: bun typecheck && bun test

End your response with:
FILES_CREATED: [list]
FILES_MODIFIED: [list]
OUT_OF_SCOPE: [anything you noticed but didn't touch]
NEXT_SUGGESTED: [what should be done next, if obvious]
```

---

#### `.opencode/commands/review-pr.md`

```markdown
---
description: Review all changes since main branch
agent: review
---

Review all changes in: $(git diff main --name-only)

For each changed file, check:

- [ ] No `any` type
- [ ] No direct DB calls outside repository layer
- [ ] All new functions have tests
- [ ] Error handling uses Result<T, AppError> pattern
- [ ] No hardcoded values
- [ ] Follows naming conventions in agent_docs/conventions.md

Output a markdown table:
| File | Issues | Verdict |
```

---

#### `.opencode/commands/debug-issue.md`

```markdown
---
description: Systematic debug session for a reported issue
agent: debug
---

Issue to debug: $ARGUMENTS

Start with:

1. git log --oneline -10
2. Search codebase for the error string or affected function
3. Trace the call chain from the entry point

Do NOT fix anything. Output a debug report with root cause + proposed fix.
```

---

#### `.opencode/commands/add-tests.md`

```markdown
---
description: Add missing tests for a file or feature
agent: build
---

Add tests for: $ARGUMENTS

Steps:

1. Read the target file fully
2. List all public functions/endpoints that need coverage
3. Check src/**tests**/ or nearest test file for existing patterns
4. Write tests covering: happy path, error cases, edge cases
5. Run: bun test $ARGUMENTS

Only add tests. Do not refactor the implementation file.
```

---

#### `.opencode/commands/sync-types.md`

```markdown
---
description: Sync shared types from backend to frontend
agent: build
---

Sync shared types:

1. Read backend/src/types/shared.ts
2. Compare with frontend/src/types/shared.ts
3. List all differences
4. Update frontend/src/types/shared.ts to match backend
5. Search frontend/src for any usage of changed types
6. Report files that need updating due to type changes

Do NOT update the frontend usage files — only report them.
```

---

### `.opencode/skills/` — Reusable Workflows

---

#### `.opencode/skills/api-endpoint/SKILL.md`

```markdown
---
name: api-endpoint
description: Create a complete REST API endpoint with validation, service, repository, and tests
compatibility: opencode
---

## What I do

Guide creation of a full REST endpoint following the project's layered architecture.

## Steps

1. Define route with Zod validation schema
2. Create controller (thin — only parse input + call service)
3. Create/update service (business logic, no DB)
4. Create/update repository (DB queries only via Prisma)
5. Add to shared types if request/response is new
6. Write integration test

## Output checklist

- [ ] Route added to backend/src/routes/
- [ ] Zod schema validates all inputs
- [ ] Controller calls service, not repository
- [ ] Service uses Result<T, AppError>
- [ ] Integration test covers success + error cases
- [ ] Shared types updated if shape changed
```

---

#### `.opencode/skills/component/SKILL.md`

```markdown
---
name: component
description: Create a React component following project patterns with tests
compatibility: opencode
---

## What I do

Guide creation of a UI component with proper placement, types, and tests.

## Steps

1. Check src/components/ for similar existing component
2. Determine placement: feature component vs shared component
3. Define props interface (no `any`, use shared types if backend data)
4. Implement with shadcn/ui primitives where possible
5. Add TanStack Query hook if data fetching is needed
6. Write component test

## Output checklist

- [ ] Props typed (no any)
- [ ] Uses existing shadcn/ui primitives
- [ ] Data fetching via hook in src/hooks/ (not inline)
- [ ] Test file next to component
- [ ] Exported as named export
```

---

### `opencode.json` — Master Config

```json
{
  "$schema": "https://opencode.ai/config.json",
  "agent": {
    "build": {
      "mode": "primary",
      "model": "anthropic/claude-sonnet-4-20250514"
    },
    "plan": {
      "mode": "primary",
      "model": "anthropic/claude-sonnet-4-20250514",
      "tools": {
        "write": false,
        "edit": false,
        "bash": false
      }
    }
  }
}
```

---

## "When Do I Add a New File?" — Quick Reference

| Trigger                                         | What to add                         | Where                         |
| ----------------------------------------------- | ----------------------------------- | ----------------------------- |
| Team keeps violating the same rule              | Add to conventions.md               | `agent_docs/`                 |
| A workflow is repeated > 2x                     | New slash command                   | `.opencode/commands/`         |
| A multi-step task has a clear checklist         | New skill                           | `.opencode/skills/`           |
| A role needs different tool access              | New agent                           | `.opencode/agents/`           |
| Agent asks same clarifying question repeatedly  | Answer it in the right AGENTS.md    | root / frontend / backend     |
| New architectural decision made                 | Add ADR entry                       | `agent_docs/decisions.md`     |
| Agent keeps touching wrong files                | Tighten scope in relevant AGENTS.md | frontend or backend AGENTS.md |
| Instructions exceed ~60 lines in root AGENTS.md | Move specifics to agent_docs/       | `agent_docs/[topic].md`       |

---

## Golden Rules

1. **Root AGENTS.md < 60 lines** — anything more specific goes to agent_docs/
2. **AGENTS.md is for universal rules** — if it doesn't apply to every task, it doesn't belong here
3. **Linters do style, agents do logic** — never put formatting rules in AGENTS.md
4. **Define "done" always** — every agent and command must know when to stop
5. **Scope creep goes to OUT_OF_SCOPE** — never let agents fix unrelated things silently
6. **Commit AGENTS.md to git** — it's team documentation, not personal config
7. **End every session with a memory pass** — if you had to explain something twice, it belongs in a file
