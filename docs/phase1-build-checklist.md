# Phase 1 Build Checklist

## Product

- [x] Define MVP scope (caption + image audit + rewrite)
- [x] Define core output contract (score + flags + rewrite)
- [x] Build single-screen operator dashboard
- [x] Build end-to-end user flow from upload to result
- [x] Implement three output blocks (Metrics, Diagnostic Audit, Raw Refactor)
- [x] Add one-command docker-compose startup

## Engineering

- [x] FastAPI microservice scaffold
- [x] `/health` endpoint
- [x] `/audit` endpoint with multipart ingestion
- [x] In-memory image compression and resize
- [x] Base64 multimodal payload pipeline
- [x] OpenAI/Gemini provider abstraction
- [x] Deterministic JSON parsing/validation
- [x] Weighted cringe score engine
- [x] Diagnostic phrase highlighting + text/visual finding synthesis
- [x] Airtable ledger integration
- [x] Multi-user workspace/user actor context
- [x] Seeded demo dataset + prerecorded case runner

## Frontend

- [x] Next.js app scaffold
- [x] Caption editor input
- [x] Drag-and-drop uploader
- [x] Client-side canvas compression
- [x] API result rendering (score, flags, rewrite)
- [x] Mobile-responsive layout

## Ops

- [x] Environment templates
- [x] Local run instructions
- [x] Dockerfiles + compose
- [x] Repo-level README
- [ ] Deploy backend
- [ ] Deploy frontend
- [ ] Configure production secrets

## Demo Readiness

- [x] Happy-path demo ready
- [x] Explainable architecture for hackathon/incubator review
- [ ] Scoring calibration against 20+ benchmark posts
- [ ] Add auth, workspace separation, and role-based access
