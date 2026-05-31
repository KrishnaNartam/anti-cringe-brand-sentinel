from __future__ import annotations

import json
from pathlib import Path

from fastapi import HTTPException
from pydantic import ValidationError

from app.config import Settings
from app.models import ActorContext, DemoProfile


def resolve_actor_context(
    settings: Settings,
    token: str | None,
    requested_user_id: str | None,
    requested_workspace_id: str | None,
) -> ActorContext:
    profiles = load_demo_profiles(settings)
    profile_by_token = {profile.token: profile for profile in profiles}

    if token:
        profile = profile_by_token.get(token.strip())
        if not profile:
            raise HTTPException(status_code=401, detail="Invalid X-Demo-Token.")
        return ActorContext(
            workspace_id=profile.workspace_id,
            user_id=profile.user_id,
            role=profile.role,
            auth_mode="strict_token" if settings.demo_auth_strict else "optional_token",
        )

    if settings.demo_auth_strict:
        raise HTTPException(status_code=401, detail="X-Demo-Token is required in strict auth mode.")

    user_id = (requested_user_id or settings.demo_default_user_id).strip()
    workspace_id = (requested_workspace_id or settings.demo_default_workspace_id).strip()
    if not user_id or not workspace_id:
        raise HTTPException(status_code=422, detail="user_id and workspace_id are required.")

    return ActorContext(
        workspace_id=workspace_id,
        user_id=user_id,
        role=settings.demo_default_role,
        auth_mode="open_form",
    )


def load_demo_profiles(settings: Settings) -> list[DemoProfile]:
    path = resolve_data_path(settings.demo_profiles_path)
    if not path.exists():
        return []

    raw = json.loads(path.read_text(encoding="utf-8"))
    rows = raw.get("profiles", [])
    profiles: list[DemoProfile] = []
    for row in rows:
        try:
            profiles.append(DemoProfile.model_validate(row))
        except ValidationError:
            continue
    return profiles


def resolve_data_path(relative_path: str) -> Path:
    return (Path(__file__).resolve().parents[1] / relative_path).resolve()
