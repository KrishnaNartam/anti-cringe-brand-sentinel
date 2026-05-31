from __future__ import annotations

import base64
from datetime import datetime, timezone
from io import BytesIO
from pathlib import Path
from uuid import uuid4

from fastapi import FastAPI, File, Form, Header, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from PIL import Image, UnidentifiedImageError

from app.ai_clients import AIClient
from app.airtable import AirtableLogger
from app.auth import load_demo_profiles, resolve_actor_context
from app.config import get_settings
from app.demo_data import load_demo_cases
from app.models import AuditResponse, DemoCasesResponse, DemoProfilesResponse, HealthResponse
from app.scoring import (
    blend_text_fluff,
    build_diagnostic_audit,
    cap_sentences,
    dedupe_flags,
    score_caption_heuristics,
)
from app.workflows import (
    build_mode_analysis,
    build_workflow_prompt,
    clamp_intensity,
    resolve_workflow,
    workflow_weighted_score,
)

settings = get_settings()
ai_client = AIClient(settings)
airtable_logger = AirtableLogger(settings)
MAX_UPLOAD_BYTES = 12 * 1024 * 1024

app = FastAPI(
    title=settings.app_name,
    version="0.1.0",
    description="FastAPI microservice for multimodal cringe auditing and caption refactoring.",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health", response_model=HealthResponse)
async def health() -> HealthResponse:
    return HealthResponse(status="ok", app=settings.app_name, env=settings.app_env)


@app.get("/demo/profiles", response_model=DemoProfilesResponse)
async def list_demo_profiles() -> DemoProfilesResponse:
    profiles = load_demo_profiles(settings)
    return DemoProfilesResponse(strict_mode=settings.demo_auth_strict, profiles=profiles)


@app.get("/demo/cases", response_model=DemoCasesResponse)
async def list_demo_cases() -> DemoCasesResponse:
    return DemoCasesResponse(cases=load_demo_cases(settings))


@app.get("/demo/assets/{filename}")
async def get_demo_asset(filename: str) -> FileResponse:
    if "/" in filename or "\\" in filename:
        raise HTTPException(status_code=404, detail="Asset not found.")
    asset_path = Path(settings.demo_cases_path).parent / "assets" / filename
    if not asset_path.exists() or not asset_path.is_file():
        raise HTTPException(status_code=404, detail="Asset not found.")
    return FileResponse(asset_path)


@app.post("/audit", response_model=AuditResponse)
async def audit_content(
    caption: str = Form(..., min_length=1, max_length=2000),
    image: UploadFile = File(...),
    user_id: str | None = Form(default=None),
    workspace_id: str | None = Form(default=None),
    workflow_mode: str | None = Form(default=None),
    secondary_workflow_mode: str | None = Form(default=None),
    tone_intensity: str | None = Form(default="65"),
    context_memory: str | None = Form(default=None),
    use_case: str | None = Form(default=None),
    tone_profile: str | None = Form(default=None),
    x_demo_token: str | None = Header(default=None, alias="X-Demo-Token"),
) -> AuditResponse:
    clean_caption = caption.strip()
    if not clean_caption:
        raise HTTPException(status_code=422, detail="Caption is required.")

    actor = resolve_actor_context(settings, x_demo_token, user_id, workspace_id)
    primary_workflow = resolve_workflow(workflow_mode)
    secondary_workflow = (
        resolve_workflow(secondary_workflow_mode)
        if secondary_workflow_mode and secondary_workflow_mode != "none" and secondary_workflow_mode != primary_workflow.id
        else None
    )
    
    # Safely convert incoming payload string format to int representation
    try:
        int_intensity = int(tone_intensity) if tone_intensity else 65
    except ValueError:
        int_intensity = 65
        
    normalized_intensity = clamp_intensity(int_intensity)
    workflow_prompt = build_workflow_prompt(primary_workflow, secondary_workflow, normalized_intensity)
    
    if use_case and use_case.strip():
        workflow_prompt = f"{workflow_prompt}\nUse case / Assistance type: {use_case.strip()}"
    if tone_profile and tone_profile.strip():
        workflow_prompt = f"{workflow_prompt}\nDesired communication style / Tone: {tone_profile.strip()}"
    if context_memory and context_memory.strip():
        workflow_prompt = f"{workflow_prompt}\nContext memory: {context_memory.strip()}"

    if image.content_type and not image.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="Only image uploads are supported.")

    image_bytes = await image.read()
    if not image_bytes:
        raise HTTPException(status_code=422, detail="Image is required.")
    if len(image_bytes) > MAX_UPLOAD_BYTES:
        raise HTTPException(status_code=413, detail="Image exceeds 12MB upload limit.")

    try:
        optimized_image, image_meta = optimize_image(image_bytes)
    except UnidentifiedImageError as exc:
        raise HTTPException(status_code=400, detail="Unsupported image file.") from exc

    image_base64 = base64.b64encode(optimized_image).decode("utf-8")

    try:
        ai_result = await ai_client.audit(clean_caption, image_base64, workflow_prompt)
    except Exception as exc:  # noqa: BLE001
        raise HTTPException(status_code=502, detail=f"AI audit failed: {exc}") from exc

    ai_result = ai_result.model_copy(
        update={
            "rewrite": ai_result.rewrite.model_copy(
                update={"caption": cap_sentences(ai_result.rewrite.caption, max_sentences=3)}
            )
        }
    )

    heuristic_text_score, heuristic_flags = score_caption_heuristics(clean_caption)
    blended_breakdown = ai_result.breakdown.model_copy(
        update={"text_fluff": blend_text_fluff(ai_result.breakdown.text_fluff, heuristic_text_score)}
    )
    combined_flags = dedupe_flags(ai_result.flags, heuristic_flags)
    cringe_score = workflow_weighted_score(blended_breakdown, primary_workflow)
    diagnostic = build_diagnostic_audit(combined_flags, clean_caption)
    analysis = build_mode_analysis(
        clean_caption,
        blended_breakdown,
        primary_workflow,
        secondary_workflow,
        normalized_intensity,
        combined_flags,
    )

    audit_id = str(uuid4())
    created_at = datetime.now(timezone.utc).isoformat()
    reduction_pct = (
        int(round((1 - (image_meta["bytes"] / len(image_bytes))) * 100))
        if len(image_bytes) > 0
        else 0
    )

    airtable_fields = {
        "Audit ID": audit_id,
        "Created At": created_at,
        "Workspace ID": actor.workspace_id,
        "User ID": actor.user_id,
        "User Role": actor.role,
        "Auth Mode": actor.auth_mode,
        "Provider": ai_client.provider,
        "Model": ai_client.active_model_name(),
        "Cringe Score": cringe_score,
        "Caption": clean_caption,
        "Rewrite Caption": ai_result.rewrite.caption,
        "Tone": ai_result.rewrite.tone,
        "CTA": ai_result.rewrite.cta,
        "Text Fluff": blended_breakdown.text_fluff,
        "Visual Clutter": blended_breakdown.visual_clutter,
        "Authenticity Gap": blended_breakdown.authenticity_gap,
        "Flags JSON": "[" + ", ".join(flag.model_dump_json() for flag in combined_flags) + "]",
        "Highlighted Phrases": ", ".join(diagnostic.highlighted_phrases),
        "Text Findings": " | ".join(diagnostic.text_findings),
        "Visual Findings": " | ".join(diagnostic.visual_findings),
        "Original Bytes": len(image_bytes),
        "Image Width": image_meta["width"],
        "Image Height": image_meta["height"],
        "Optimized Bytes": image_meta["bytes"],
        "Reduction %": reduction_pct,
        "Upload Filename": image.filename or "unknown",
        "Workflow Mode": primary_workflow.label,
        "Secondary Workflow Mode": secondary_workflow.label if secondary_workflow else "",
        "Tone Intensity": normalized_intensity,
        "Context Memory": context_memory.strip() if context_memory else "",
    }

    try:
        logged_to_airtable = await airtable_logger.log_audit(airtable_fields)
    except Exception:  # noqa: BLE001
        logged_to_airtable = False

    return AuditResponse(
        audit_id=audit_id,
        cringe_score=cringe_score,
        breakdown=blended_breakdown,
        flags=combined_flags,
        diagnostic=diagnostic,
        rewrite=ai_result.rewrite,
        image_optimization={
            "original_bytes": len(image_bytes),
            "optimized_bytes": image_meta["bytes"],
            "reduction_pct": max(0, min(100, reduction_pct)),
            "width": image_meta["width"],
            "height": image_meta["height"],
        },
        actor=actor,
        provider=ai_client.provider,
        model=ai_client.active_model_name(),
        personalization={
            "mode": primary_workflow.id,
            "mode_label": primary_workflow.label,
            "secondary_mode": secondary_workflow.id if secondary_workflow else None,
            "secondary_mode_label": secondary_workflow.label if secondary_workflow else None,
            "tone_intensity": normalized_intensity,
            "scoring_focus": primary_workflow.scoring_focus,
            "rewrite_direction": primary_workflow.rewrite_direction,
        },
        analysis=analysis,
        logged_to_airtable=logged_to_airtable,
        created_at=created_at,
    )


def optimize_image(source_bytes: bytes) -> tuple[bytes, dict[str, int]]:
    with Image.open(BytesIO(source_bytes)) as img:
        rgb = img.convert("RGB")
        rgb.thumbnail((800, 800), Image.Resampling.LANCZOS)
        output = BytesIO()
        rgb.save(output, format="JPEG", quality=70, optimize=True)
        data = output.getvalue()
        return data, {"width": rgb.width, "height": rgb.height, "bytes": len(data)}