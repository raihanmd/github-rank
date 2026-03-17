# API Contracts

## POST /api/analyze
- **Purpose:** Kick off a fresh GitHub analysis.
- **Body:** `{ "username": string }` (1–39 chars, alphanumeric + hyphen).
- **Flow:** Rate limit → cache lookup → GitHub fetch → AI analysis → cache persist → response.
- **Responses:**
  - `200` — `AnalysisResult` JSON (see `shared.ts`).
  - `404` — `{ "error": "user_not_found" }`.
  - `429` — `{ "error": "rate_limited" }`.
  - `500` — `{ "error": "analysis_failed" }` with trace ID.

## GET /api/result/:username
- **Purpose:** Return cached analysis if it is less than 6 hours old.
- **Responses:**
  - `200` — `{ ...AnalysisResult, cached_at: ISO8601 }`.
  - `404` — `{ "error": "not_found" }`.

## Shared payloads
- `AnalysisResult` includes:
  - `overall_grade`, `overall_score`, `summary`.
  - `dimensions` keyed by `consistency`, `impact`, `breadth`, `depth`, `collaboration`, `presentation`.
  - `strengths[]`, `gaps[]`.
  - `advice[]` entries with `{ title, action, impact }`.
  - `developer_archetype`.
- All DTOs are defined in `backend/src/types/shared.ts` and mirrored to the frontend.
