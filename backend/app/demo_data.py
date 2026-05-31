from __future__ import annotations

import json
from pathlib import Path

from pydantic import ValidationError

from app.auth import resolve_data_path
from app.config import Settings
from app.models import DemoCase


def load_demo_cases(settings: Settings) -> list[DemoCase]:
    path = resolve_data_path(settings.demo_cases_path)
    if not path.exists():
        return []

    raw = json.loads(path.read_text(encoding="utf-8"))
    rows = raw.get("cases", [])
    cases: list[DemoCase] = []
    for row in rows:
        try:
            cases.append(DemoCase.model_validate(row))
        except ValidationError:
            continue
    return cases


def resolve_asset_path(asset_name: str) -> Path:
    return (resolve_data_path("data/assets") / asset_name).resolve()
