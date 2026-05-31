# Demo Runbook (Judge / Investor)

## Goal

Deliver a consistent 5-minute demo that proves:
- multimodal audit works
- multi-user workspace context works
- prerecorded scenarios pass deterministically

## Fastest Path (Docker)

```powershell
Copy-Item .env.compose.example .env
docker compose up --build
```

Open:
- Frontend: `http://localhost:3000`
- Backend health: `http://localhost:8000/health`

## Recommended Demo Script

1. Select a profile preset in the UI.
2. Select a prerecorded case caption.
3. Upload the matching demo image from `backend/data/assets/`.
4. Run audit.
5. Explain the 3 output blocks:
- The Metrics
- The Diagnostic Audit
- The Raw Refactor
6. Show actor metadata (workspace/user/auth mode) in the result panel.

## Prerecorded Case Verification

Run this before presentations:

```powershell
backend\.venv\Scripts\python backend\scripts\run_demo_cases.py
```

Expected output: all `[PASS]` and `All demo cases passed.`

## Strict Token Mode (Multi-User Simulation)

In `.env` or compose env:
- `DEMO_AUTH_STRICT=true`

Then `/audit` requires:
- header `X-Demo-Token` matching a profile in `backend/data/demo_profiles.json`

## Fallback Plan

If external model APIs are unavailable:
- keep `AI_PROVIDER=mock`
- run the same demo flow with deterministic outputs
