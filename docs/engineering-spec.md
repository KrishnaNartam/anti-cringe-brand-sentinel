# Engineering Spec: Anti-Cringe Brand Sentinel (Phase 1 MVP)

## Problem

AI-assisted social content is increasingly uniform and over-automated. Typical outputs are heavy on buzzwords, sterile tone, and templated visuals, causing audience fatigue and authenticity loss.

## Objective

Create a multimodal QA layer that evaluates caption + creative before publishing, scores cringe risk, and returns a cleaner human rewrite with explainable diagnostics.

## Scope (Phase 1)

- Caption + image audit endpoint
- Deterministic JSON output contract
- Weighted cringe scoring (0-100)
- Diagnostics: phrase highlights, text findings, visual findings
- Rewrite generation
- Multi-user actor context (workspace + user + role)
- Airtable ledger logging
- Single-page frontend for upload, review, and copy

## Architecture

```text
[Next.js Frontend]
  -> multipart form
  -> client-side image compression (800x800, JPEG 70)
[FastAPI Backend]
  -> in-memory processing
  -> base64 multimodal request
  -> OpenAI/Gemini structured output
  -> score blending + diagnostic synthesis
  -> Airtable ledger write
  -> JSON response
```

## Non-Functional Requirements

- No temporary disk writes for image processing
- Async request handling
- Structured validation via Pydantic models
- Upload limit: 12MB
- Mobile-responsive dashboard
- Containerized one-command startup with Docker Compose

## Core Output Blocks

1. The Metrics
- `cringe_score`
- `text_fluff`, `visual_clutter`, `authenticity_gap`

2. The Diagnostic Audit
- `highlighted_phrases`
- `text_findings`
- `visual_findings`
- normalized `flags` list with severity

3. The Raw Refactor
- concise rewrite
- tone label
- CTA

4. Actor Context
- `workspace_id`
- `user_id`
- `role`
- `auth_mode`

## Future Expansion (Phase 2+)

- team workspaces and role-based access
- browser extension for pre-publish checks
- brand tone memory and policy profiles
- authenticity scoring API for third-party tools
