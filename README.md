# Anti-Cringe Brand Sentinel

> **Demo Showcase:** This repository is a working product prototype that uses simulated authentication, mock AI responses, seeded content, and browser-local persistence. It demonstrates the intended product experience and architecture; it is not a production SaaS deployment.

Anti-Cringe Brand Sentinel is a pre-publish brand quality workspace for auditing copy and creative assets, identifying credibility risks, and producing clearer rewrites.

## Showcase Positioning

This project is designed for portfolio visitors, recruiters, product demonstrations, and client discussions. It should be described as:

- a product prototype
- a working MVP
- a SaaS product demonstration
- a proof of concept

It should not be represented as production-ready. The persistent **Demo Mode** indicator and disclosure in the interface make the current simulation boundaries explicit.

## Demonstrated Experience

- polished responsive SaaS landing page and full-screen dashboard
- demo login and sign-up without external OAuth dependencies
- text, visual, and combined brand-audit workflows
- content quality scoring and structured issue flags
- diagnostic text and visual findings
- authentic rewrite generation and rewrite history
- image upload, optimization, preview, and telemetry
- reusable workflow presets and seeded content templates
- settings, workspace context, themes, notifications, and export
- mock-first FastAPI API with deterministic showcase data

## Demo Boundaries

| Capability | Showcase implementation | Production replacement |
| --- | --- | --- |
| Authentication | Browser-local demo profile | Clerk or Supabase Auth |
| AI analysis | Deterministic mock provider | Gemini API with server-side keys |
| Persistence | Seed data, memory, and local storage | PostgreSQL with Prisma ORM |
| File storage | In-memory image processing | Supabase Storage |
| Email | Not connected | Resend |
| Billing | Not connected | Stripe |
| Monitoring | Local logs | Sentry |
| Analytics | Not connected | PostHog |

## Architecture

```text
[Next.js showcase UI]
   -> demo session stored in the browser
   -> multipart audit request
[FastAPI audit service]
   -> validate request and demo actor context
   -> optimize images in memory
   -> mock multimodal analysis provider
   -> score blending and structured response
   -> optional external ledger adapter (disabled by default)
```

Provider and persistence boundaries are isolated so production integrations can replace demo adapters without rebuilding the user workflow.

## Local Setup

### Backend

```powershell
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
Copy-Item .env.example .env
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

### Frontend

```powershell
cd frontend
Copy-Item .env.local.example .env.local
npm install
npm run dev
```

Open `http://localhost:3000`. The default configuration requires no paid services or third-party credentials.

## Demo Configuration

Frontend:

```dotenv
NEXT_PUBLIC_API_BASE_URL=http://localhost:8000
NEXT_PUBLIC_DEMO_MODE=true
NEXT_PUBLIC_GOOGLE_CLIENT_ID=
```

Backend:

```dotenv
APP_ENV=development
CORS_ORIGINS=http://localhost:3000
AI_PROVIDER=mock
OPENAI_API_KEY=
GEMINI_API_KEY=
AIRTABLE_API_KEY=
AIRTABLE_BASE_ID=
DEMO_AUTH_STRICT=false
```

`NEXT_PUBLIC_DEMO_MODE=true` enables the disclosure UI and deployment-safe demo access. `AI_PROVIDER=mock` guarantees that the audit workflow remains usable without an AI account.

## Docker Startup

```powershell
Copy-Item .env.compose.example .env
docker compose up --build
```

Services:

- frontend: `http://localhost:3000`
- API health: `http://localhost:8000/health`

## API Summary

`POST /audit` accepts multipart form data:

- `caption`
- `analysis_mode`
- `images` (optional, up to four)
- `user_id`
- `workspace_id`
- workflow and tone settings
- optional `X-Demo-Token` header

The response includes the score, score breakdown, flags, diagnostics, rewrite, image optimization metadata, actor context, provider metadata, and creation time.

Additional showcase endpoints:

- `GET /health`
- `GET /demo/profiles`
- `GET /demo/cases`
- `GET /demo/assets/{asset_name}`

## Security Rules

- Real API keys and personal credentials must never be stored in this repository.
- `.env` and `.env.local` are ignored; committed example files contain only empty values or safe mock configuration.
- Browser-visible `NEXT_PUBLIC_*` values must never contain secrets.
- AI and service credentials belong only in backend deployment environment variables.
- Any key exposed in source control, chat, logs, or screenshots must be revoked and rotated at its provider.

## Verification

```powershell
cd frontend
npm run lint
npm run build

cd ..\backend
.venv\Scripts\python.exe -m pytest
```

## Demo Deployment

Recommended low-cost showcase topology:

1. Deploy `frontend/` to Vercel.
2. Deploy `backend/` to Railway or Render.
3. Set `NEXT_PUBLIC_API_BASE_URL` to the public backend URL.
4. Set `NEXT_PUBLIC_DEMO_MODE=true` and keep `AI_PROVIDER=mock`.
5. Set backend `CORS_ORIGINS` to the exact public frontend origin.
6. Leave all service credentials empty for the showcase.

The repository can also be deployed as the included two-service Docker Compose application.

## Production Roadmap

1. Replace demo session storage with Clerk or Supabase Auth.
2. Add PostgreSQL and Prisma for users, workspaces, audits, and history.
3. Move assets to Supabase Storage with signed upload URLs.
4. Enable Gemini through server-side secret management and usage controls.
5. Add Resend transactional email and Stripe subscriptions.
6. Add Sentry monitoring and PostHog product analytics.
7. Add rate limiting, abuse controls, authorization tests, data retention, and privacy workflows.
8. Deploy through Vercel plus Railway or Render with managed secrets and observability.

## Repository Structure

```text
.
|-- frontend/          Next.js App Router interface
|-- backend/           FastAPI audit service
|-- docs/              Engineering and demo notes
|-- docker-compose.yml Local two-service deployment
`-- .env.compose.example
```
