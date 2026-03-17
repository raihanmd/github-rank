# GitRank — Product Requirements Document

**v1.0 · Confidential**

# GitRank

## GitHub Account Intelligence & Rating Platform

**Product Requirements Document · v1.0 · 2025**

| Field    | Value                 |
| -------- | --------------------- |
| Document | GitRank PRD           |
| Version  | 1.0.0                 |
| Status   | Ready for Development |
| Stack    | Next.js + Nest.js     |
| Author   | Product Team          |
| Date     | 2026                  |

---

# 1. Product Overview

## 1.1 Problem Statement

GitHub profiles contain a wealth of signal about a developer — contribution patterns, code quality indicators, consistency, breadth of work, and collaboration habits. Yet there is no tool that synthesises all of this into a clear, actionable rating and personalised advisory. Developers and hiring teams are left to manually parse raw stats with no context.

## 1.2 Solution

GitRank is a web application that accepts a GitHub username, fetches comprehensive profile data via the GitHub API, runs it through an AI analysis engine, and returns a structured rating report with dimension scores, strengths, gaps, and personalised advice — all in under 60 seconds.

## 1.3 Value Proposition

| Audience     | What they get                                                                    |
| ------------ | -------------------------------------------------------------------------------- |
| Developers   | Honest assessment of their GitHub profile with specific, actionable improvements |
| Hiring teams | Fast, objective signal on candidates beyond vanity metrics like stars            |
| Students     | Clear roadmap on what to build and demonstrate before entering job market        |

---

# 2. Functional Requirements

## 2.1 User Flow

- User lands on homepage single input field, with clean, elegant AI SaaS landing page design CTA button
- User enters a GitHub username and submits
- App shows a loading state with live progress steps
- App fetches data from GitHub API (REST + GraphQL)
- Raw data is passed to the AI analysis engine
- AI generates dimensional scores + narrative analysis
- Result page renders: overall grade, dimension breakdown, advice
- User can share, copy link, or analyse another account

---

## 2.2 Data Collection — GitHub API

The backend fetches the following data for a given username:

| Category      | Data Points                                                              | API Endpoint                      |
| ------------- | ------------------------------------------------------------------------ | --------------------------------- |
| Profile       | name, bio, company, location, followers, following, avatar, created_at   | GET /users/{username}             |
| Repositories  | name, stars, forks, language, topics, size, updated_at, is_fork, license | GET /users/{u}/repos              |
| Contributions | contribution graph (52 weeks), total commits, streaks, active days       | GraphQL — contributionsCollection |
| Languages     | bytes per language across owned repos (top 10)                           | GET /repos/{u}/{r}/languages      |
| Social        | followers count, following count, starred repos count                    | REST API                          |
| Activity      | recent events (push, PR, review, issue, comment) — last 90 days          | GET /users/{u}/events             |
| README        | profile README content (if exists)                                       | GET /repos/{u}/{u}/readme         |

---

## 2.3 AI Analysis Engine

Raw collected data is structured into a JSON payload and sent to the AI model with a carefully engineered system prompt.

The model returns a structured JSON response with the following shape:

```json
{
  "overall_grade": "A | B | C | D | F",
  "overall_score": 0-100,
  "summary": "2-3 sentence narrative",
  "dimensions": {
    "consistency": { "score": 0-100, "label": "...", "insight": "..." },
    "impact": { ... },
    "breadth": { ... },
    "depth": { ... },
    "collaboration": { ... },
    "presentation": { ... }
  },
  "strengths": ["...", "..."],
  "gaps": ["...", "..."],
  "advice": [
    { "title": "...", "action": "...", "impact": "high|medium|low" }
  ],
  "developer_archetype": "The Builder | Maintainer | Explorer | ..."
}
```

---

## 2.4 Scoring Dimensions

| Dimension     | Weight | What is measured                                                              |
| ------------- | ------ | ----------------------------------------------------------------------------- |
| Consistency   | 20%    | Contribution frequency, streak lengths, active days per year, gap analysis    |
| Impact        | 25%    | Stars, forks, watchers on owned repos; downstream usage signals               |
| Breadth       | 15%    | Number of distinct languages, frameworks (via topics), domain variety         |
| Depth         | 20%    | Repo age and longevity, commit volume per project, project complexity signals |
| Collaboration | 12%    | PR activity, issue engagement, code reviews, comments on others' work         |
| Presentation  | 8%     | Profile README quality, repo descriptions, topics, documentation presence     |

---

# 3. Technical Architecture

## 3.1 Stack Decision

| Layer      | Technology                                              | Rationale                                       |
| ---------- | ------------------------------------------------------- | ----------------------------------------------- |
| Frontend   | Next.js latest version, TypeScript, Tailwind, shadcn/ui | App Router for streaming, RSC for data fetching |
| Backend    | NestJS, TypeScript, Bun runtime                         | Fast startup, strong TypeScript ecosystem       |
| AI Engine  | Kilo AI — https://api.kilo.ai/api/openrouter/           | Structured JSON output                          |
| Cache      | Redis local                                             | Cache analysis results for 6h                   |
| Rate limit | Upstash Ratelimit                                       | Protect GitHub API quota and AI spend           |
| Deploy     | Own VPS                                                 | Dockerfile + docker compose                     |

---

## 3.2 Service Architecture

The system follows a clean separation of concerns.

```
Browser (Next.js)

  └─ POST /api/analyze { username }

       │

  Nestjs Backend

  ├─ RateLimitService   → check IP + username quota
  ├─ CacheService       → check Redis for existing result
  ├─ GitHubService      → fetch REST + GraphQL data
  ├─ DataNormService    → shape raw data → AnalysisInput
  ├─ AIService          → call Anthropic API → AnalysisResult
  └─ CacheService       → store result → return to frontend
```

---

## 3.3 Key API Contracts

### POST /api/analyze

Initiates analysis.

| Field    | Type              | Notes                             |
| -------- | ----------------- | --------------------------------- |
| username | string (required) | 1–39 chars, alphanumeric + hyphen |

Responses:

**200**

```
AnalysisResult JSON
```

**404**

```
{ "error": "user_not_found" }
```

**429**

```
{ "error": "rate_limited" }
```

---

### GET /api/result/:username

Retrieve cached result.

| Response | Type                       | Notes                 |
| -------- | -------------------------- | --------------------- |
| 200      | AnalysisResult + cached_at | Cached result if < 6h |
| 404      | `{ "error": "not_found" }` | No cached result      |

---

# 4. Project File Structure

```
gitrank/
├── AGENTS.md
├── opencode.json
├── agent_docs/
│   ├── architecture.md
│   ├── conventions.md
│   ├── api_contracts.md
│   └── decisions.md
├── .opencode/
│   ├── agents/
│   ├── commands/
│   └── skills/
├── frontend/
│   ├── AGENTS.md
│   ├── src/app/
│   │   ├── page.tsx
│   │   └── result/[username]/page.tsx
│   └── src/components/
│       ├── search/SearchForm.tsx
│       ├── result/OverallGrade.tsx
│       ├── result/DimensionCard.tsx
│       ├── result/AdviceList.tsx
│       └── result/ShareButton.tsx
└── backend/
    ├── AGENTS.md
    └── src/
        ├── routes/analyze.route.ts
        ├── services/github.service.ts
        ├── services/ai.service.ts
        ├── services/cache.service.ts
        ├── services/ratelimit.service.ts
        └── types/shared.ts
```

---

# 5. Agent Task Breakdown & Dependency Map

Each task is classified as **INDEPENDENT** or **DEPENDENT**.

| ID  | Task                           | Type        | Depends on | Agent | Phase |
| --- | ------------------------------ | ----------- | ---------- | ----- | ----- |
| T01 | Init repo + monorepo structure | INDEPENDENT | —          | build | P0    |
| T02 | Write shared types             | INDEPENDENT | —          | build | P0    |
| T03 | Setup AGENTS.md files          | INDEPENDENT | —          | docs  | P0    |

(remaining tasks unchanged from the original document)

---

# 6. Root Agent Orchestration Commands

These are commands given to the root agent in OpenCode.

## Phase 0 — Foundation Setup

```
@build T01: Init with opencode setup...
@build T02+T03 in parallel...
@build T04: Create shared types...
@docs T05+T06...
```

## Phase 1 — Backend Core

```
@build T07+T08 in parallel
@build T09
@build T10+T11+T12 in parallel
@build T13
```

## Phase 2 — Tests + Prompt Engineering

```
@build T14+T15+T16
@build T17
@security T18
```

## Phase 3 — Frontend

```
@build T19
@build T20
@build T21+T22+T23+T26
@build T24+T25
```

## Phase 4 — Polish & QA

```
@build T27
@build T28
@review T29
@docs T30
@build T31
@review T32
```

---

# 7. Environment Variables

| Variable              | Service  | Notes                    |
| --------------------- | -------- | ------------------------ |
| GITHUB_TOKEN          | Backend  | GitHub PAT for GraphQL   |
| AI_API_KEY            | Backend  | Kilo AI API key          |
| REDIS_URL             | Backend  | Redis cache              |
| BACKEND_URL           | Frontend | Backend URL              |
| RATE_LIMIT_MAX_PER_IP | Backend  | Default 10 requests/hour |

---

# 8. Success Metrics (MVP)

- Analysis completes in **< 30 seconds**
- AI advice is **specific to the user**
- `bun test` passes with **> 80% coverage**
- `bun typecheck` passes with **zero errors**
- Handles: private user, 0-repo user, rate limit hit
- Result page shareable via `/result/[username]`

---

GitRank PRD
