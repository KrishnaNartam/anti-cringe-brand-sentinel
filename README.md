# Anti-Cringe Brand Sentinel

AI-powered brand quality assurance and content refinement platform for social content teams.

This repository contains a Phase 1 MVP with:
- `frontend/` Next.js dashboard (upload + caption input + result rendering)
- `backend/` FastAPI multimodal audit microservice
- `docs/` engineering and demo notes

## Phase 1 MVP Capabilities

- Multimodal audit of caption + image
- Cringe scoring engine (0-100 weighted score)
- Structured issue flags (tone, buzzwords, visual clutter, etc.)
- Diagnostic audit block (highlighted phrases + text findings + visual findings)
- Caption rewrite into authentic human style
- In-memory image processing pipeline (no disk writes)
- Image optimization telemetry (bytes, dimensions, reduction %)
- Multi-user demo context (`workspace_id`, `user_id`, token mode)
- Seeded demo profiles + prerecorded test cases for judges/investors
- Optional Airtable audit logging

## Architecture

```text
[Next.js UI]
   -> multipart form upload
[FastAPI /audit]
   -> in-memory image optimize (max 800x800, JPEG quality 70)
   -> base64 encode image
   -> Mock / OpenAI / Gemini multimodal provider
   -> strict JSON parse + score blending
   -> Airtable ledger (optional)
   -> JSON response to UI
```

## One-Command Startup (Docker)

```powershell
Copy-Item .env.compose.example .env
docker compose up --build
```

Then open:
- `http://localhost:3000` (frontend)
- `http://localhost:8000/health` (backend)

Default compose mode uses `AI_PROVIDER=mock` so the demo works without paid API keys.

To use a real model, update `.env`:
- `AI_PROVIDER=openai` + `OPENAI_API_KEY=...`
or
- `AI_PROVIDER=gemini` + `GEMINI_API_KEY=...`

## Local Development

## 1) Backend setup

```powershell
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
Copy-Item .env.example .env
```

For frictionless local demos, keep:
- `AI_PROVIDER=mock`

Start API:

```powershell
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

Health check:

```powershell
Invoke-WebRequest -Uri "http://localhost:8000/health" -UseBasicParsing
```

## 2) Frontend setup

```powershell
cd frontend
Copy-Item .env.local.example .env.local
npm install
npm run dev
```

Add in `frontend/.env.local`:
- `NEXT_PUBLIC_GOOGLE_CLIENT_ID=your_google_oauth_web_client_id`

Dashboard will run on:
- `http://localhost:3000`

API base URL is configured in:
- `frontend/.env.local` via `NEXT_PUBLIC_API_BASE_URL`

App routes:
- `/` landing + project about + Google sign in
- `/dashboard` audit workspace (redirects to `/` if not signed in)

## Auth + Workspace Demo Mode

`POST /audit` accepts optional form fields:
- `user_id`
- `workspace_id`

And optional header:
- `X-Demo-Token`

Behavior:
- `DEMO_AUTH_STRICT=false` (default): token optional; form fields allowed
- `DEMO_AUTH_STRICT=true`: valid `X-Demo-Token` required

Demo profiles are seeded in:
- `backend/data/demo_profiles.json`

## API Contract

`POST /audit` (multipart/form-data):
- `caption`: string
- `image`: image file
- `user_id`: string (optional in open mode)
- `workspace_id`: string (optional in open mode)
- header `X-Demo-Token`: string (optional unless strict mode)

Response:
- `cringe_score` (0-100)
- `breakdown` (`text_fluff`, `visual_clutter`, `authenticity_gap`)
- `flags[]`
- `diagnostic` (`highlighted_phrases`, `text_findings`, `visual_findings`)
- `rewrite` (`caption`, `tone`, `cta`)
- `image_optimization` (`original_bytes`, `optimized_bytes`, `reduction_pct`, `width`, `height`)
- `actor` (`workspace_id`, `user_id`, `role`, `auth_mode`)
- `provider`, `model`, `logged_to_airtable`, `created_at`

Additional demo endpoints:
- `GET /demo/profiles`
- `GET /demo/cases`

## Airtable Logging (Optional)

Set these in `backend/.env`:
- `AIRTABLE_API_KEY`
- `AIRTABLE_BASE_ID`
- `AIRTABLE_TABLE_NAME`

If set, each audit attempt is logged as a ledger record.

## Seeded Demo Dataset + Prerecorded Test Cases

Seed files:
- `backend/data/demo_profiles.json`
- `backend/data/demo_cases.json`
- `backend/data/assets/*.jpg`

Generate/re-generate assets:

```powershell
backend\.venv\Scripts\python backend\scripts\generate_demo_assets.py
```

Run prerecorded judge/investor scenarios:

```powershell
# Start backend first (mock provider recommended)
backend\.venv\Scripts\python backend\scripts\run_demo_cases.py
```

## Tests

```powershell
cd backend
pip install -r requirements-dev.txt
pytest
```

## Repository Structure

```text
.
├─ docker-compose.yml
├─ .env.compose.example
├─ frontend/
├─ backend/
│  ├─ data/
│  │  ├─ demo_profiles.json
│  │  ├─ demo_cases.json
│  │  └─ assets/
│  ├─ scripts/
│  │  ├─ generate_demo_assets.py
│  │  └─ run_demo_cases.py
│  └─ app/
└─ docs/
```

## Roadmap

Phase 2 targets:
- brand tone memory per workspace
- browser extension for LinkedIn/X pre-publish checks
- team collaboration dashboard
- API productization for authenticity scoring
