from __future__ import annotations

import json
import os
import re
from pathlib import Path

import httpx


SENTENCE_SPLIT_PATTERN = re.compile(r"(?<=[.!?])\s+")


def main() -> None:
    root = Path(__file__).resolve().parents[1]
    cases = json.loads((root / "data" / "demo_cases.json").read_text(encoding="utf-8"))["cases"]
    profiles = json.loads((root / "data" / "demo_profiles.json").read_text(encoding="utf-8"))["profiles"]
    first_profile = profiles[0]

    api_url = os.getenv("DEMO_API_URL", "http://127.0.0.1:8000/audit")
    headers = {"X-Demo-Token": first_profile["token"]}

    print(f"Running {len(cases)} prerecorded demo cases against {api_url}")
    for case in cases:
        image_path = root / "data" / "assets" / case["image_asset"]
        with image_path.open("rb") as image_file:
            files = {"image": (image_path.name, image_file, "image/jpeg")}
            data = {"caption": case["caption"]}
            response = httpx.post(api_url, data=data, files=files, headers=headers, timeout=60)
            if response.status_code >= 400:
                raise RuntimeError(f"{case['id']} failed: {response.status_code} {response.text}")
            payload = response.json()

        validate_case(case, payload)
        print(f"[PASS] {case['id']} -> score={payload['cringe_score']}")

    print("All demo cases passed.")


def validate_case(case: dict, payload: dict) -> None:
    expected = case.get("expected", {})
    score = payload["cringe_score"]
    if "cringe_score_min" in expected and score < expected["cringe_score_min"]:
        raise AssertionError(f"{case['id']} score {score} below min {expected['cringe_score_min']}")
    if "cringe_score_max" in expected and score > expected["cringe_score_max"]:
        raise AssertionError(f"{case['id']} score {score} above max {expected['cringe_score_max']}")

    required_flags = expected.get("required_flag_types", [])
    found_flag_types = {flag["type"] for flag in payload.get("flags", [])}
    for flag_type in required_flags:
        if flag_type not in found_flag_types:
            raise AssertionError(f"{case['id']} missing required flag type: {flag_type}")

    max_sentences = expected.get("max_rewrite_sentences")
    if max_sentences is not None:
        rewrite = payload.get("rewrite", {}).get("caption", "").strip()
        sentences = [s for s in SENTENCE_SPLIT_PATTERN.split(rewrite) if s.strip()]
        if len(sentences) > max_sentences:
            raise AssertionError(f"{case['id']} rewrite has {len(sentences)} sentences (> {max_sentences})")


if __name__ == "__main__":
    main()
