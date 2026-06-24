from __future__ import annotations

import asyncio
import base64
import json
from typing import Any

import google.generativeai as genai
from openai import OpenAI
from pydantic import ValidationError

from app.config import Settings
from app.models import AuditBreakdown, AuditFlag, AuditModelOutput, RewriteOutput
from app.prompting import SYSTEM_PROMPT, build_user_prompt
from app.scoring import score_caption_heuristics


class AIClient:
    def __init__(self, settings: Settings):
        self.settings = settings
        self.provider = settings.ai_provider.strip().lower()

    async def audit(self, caption: str, image_base64s: list[str], workflow_context: str | None = None) -> AuditModelOutput:
        if self.provider == "mock":
            return await asyncio.to_thread(self._audit_with_mock, caption, image_base64s, workflow_context)
        if self.provider == "gemini":
            return await asyncio.to_thread(self._audit_with_gemini, caption, image_base64s, workflow_context)
        return await asyncio.to_thread(self._audit_with_openai, caption, image_base64s, workflow_context)

    def active_model_name(self) -> str:
        if self.provider == "mock":
            return "mock-sentinel-v1"
        if self.provider == "gemini":
            return self.settings.gemini_model
        return self.settings.openai_model

    def _audit_with_mock(self, caption: str, image_base64s: list[str], workflow_context: str | None = None) -> AuditModelOutput:
        text_score, heuristic_flags = score_caption_heuristics(caption)
        normalized = caption.lower()

        visual_score = 22 if image_base64s else 0
        visual_flags: list[AuditFlag] = []
        text_flags: list[AuditFlag] = []

        if any(phrase in normalized for phrase in ["in today's fast-paced", "we are excited to announce", "we are thrilled"]):
            text_score += 10
            text_flags.append(
                AuditFlag(
                    type="robotic_phrase",
                    severity="high",
                    message="Caption follows predictable AI-corporate sentence templates.",
                )
            )

        if any(word in normalized for word in ["canva", "template", "stock", "mockup"]):
            visual_score += 24
            visual_flags.append(
                AuditFlag(
                    type="stock_imagery",
                    severity="medium",
                    message="Template or stock-imagery signals detected in creative framing.",
                )
            )
        if sum(len(image_base64) for image_base64 in image_base64s) > 350_000:
            visual_score += 14
            visual_flags.append(
                AuditFlag(
                    type="layout_clutter",
                    severity="low",
                    message="Dense image payload suggests possible visual clutter or detail overload.",
                )
            )

        if len(image_base64s) > 1:
            visual_score += min(18, len(image_base64s) * 4)
            visual_flags.append(
                AuditFlag(
                    type="visual_hierarchy",
                    severity="low",
                    message=f"Reviewed {len(image_base64s)} image assets for campaign-level visual consistency.",
                )
            )

        if text_score >= 65:
            visual_score += 18
            visual_flags.append(
                AuditFlag(
                    type="generic_branding",
                    severity="medium",
                    message="Tone pattern suggests generic corporate branding, likely mirrored in visual treatment.",
                )
            )

        authenticity_gap = min(100, max(15, int((text_score * 0.95) + (visual_score * 0.45))))
        rewrite = _build_mock_rewrite(caption, workflow_context)

        return AuditModelOutput(
            breakdown=AuditBreakdown(
                text_fluff=min(100, text_score),
                visual_clutter=min(100, visual_score),
                authenticity_gap=min(100, authenticity_gap),
            ),
            flags=(heuristic_flags + text_flags + visual_flags)[:25],
            rewrite=rewrite,
        )

    def _audit_with_openai(self, caption: str, image_base64s: list[str], workflow_context: str | None = None) -> AuditModelOutput:
        if not self.settings.openai_api_key:
            raise RuntimeError("OPENAI_API_KEY is missing.")

        client = OpenAI(
            api_key=self.settings.openai_api_key,
            timeout=self.settings.request_timeout_s,
        )

        user_content: list[dict[str, Any]] = [{"type": "text", "text": build_user_prompt(caption, workflow_context)}]
        user_content.extend(
            {
                "type": "image_url",
                "image_url": {"url": f"data:image/jpeg;base64,{image_base64}"},
            }
            for image_base64 in image_base64s
        )

        response = client.chat.completions.create(
            model=self.settings.openai_model,
            temperature=0.1,
            response_format={"type": "json_object"},
            messages=[
                {"role": "system", "content": SYSTEM_PROMPT},
                {"role": "user", "content": user_content},
            ],
        )

        content = response.choices[0].message.content if response.choices else None
        if isinstance(content, list):
            content = "".join(part.get("text", "") for part in content if isinstance(part, dict))
        if not content:
            raise RuntimeError("OpenAI returned an empty response.")
        return _parse_model_output(content)

    def _audit_with_gemini(self, caption: str, image_base64s: list[str], workflow_context: str | None = None) -> AuditModelOutput:
        if not self.settings.gemini_api_key:
            raise RuntimeError("GEMINI_API_KEY is missing.")

        genai.configure(api_key=self.settings.gemini_api_key)
        model = genai.GenerativeModel(
            model_name=self.settings.gemini_model,
            system_instruction=SYSTEM_PROMPT,
        )

        prompt_parts: list[Any] = [build_user_prompt(caption, workflow_context)]
        prompt_parts.extend(
            {"mime_type": "image/jpeg", "data": base64.b64decode(image_base64)}
            for image_base64 in image_base64s
        )
        response = model.generate_content(
            prompt_parts,
            generation_config={
                "temperature": 0.1,
                "response_mime_type": "application/json",
            },
        )
        if not response.text:
            raise RuntimeError("Gemini returned an empty response.")
        return _parse_model_output(response.text)


def _parse_model_output(raw_text: str) -> AuditModelOutput:
    json_text = _extract_json_object(raw_text)
    try:
        return AuditModelOutput.model_validate_json(json_text)
    except ValidationError:
        parsed: Any = json.loads(json_text)
        return AuditModelOutput.model_validate(parsed)


def _extract_json_object(raw_text: str) -> str:
    raw_text = raw_text.strip()
    if raw_text.startswith("{") and raw_text.endswith("}"):
        return raw_text

    start = raw_text.find("{")
    end = raw_text.rfind("}")
    if start == -1 or end == -1 or start >= end:
        raise ValueError("Model response does not contain a valid JSON object.")
    return raw_text[start : end + 1]


def _compact_source_for_rewrite(text: str, max_chars: int = 1400) -> str:
    if len(text) <= max_chars:
        return text

    boundary = text.rfind(".", 0, max_chars)
    if boundary < max_chars // 2:
        boundary = text.rfind(" ", 0, max_chars)
    if boundary < max_chars // 2:
        boundary = max_chars

    return (
        f"{text[:boundary].strip()}... "
        "Long-form draft reviewed; rewrite focuses on the strongest opening message."
    )


def _build_mock_rewrite(caption: str, workflow_context: str | None = None) -> RewriteOutput:
    replacements = {
        "in today's fast-paced world": "",
        "we are thrilled to announce": "",
        "we are excited to announce": "",
        "synergy": "focus",
        "cutting-edge": "practical",
        "game-changing": "useful",
        "seamless": "simple",
        "revolutionary": "proven",
    }

    cleaned = " ".join(caption.strip().split())
    lowered = cleaned.lower()
    for source, target in replacements.items():
        lowered = lowered.replace(source, target)

    lowered = " ".join(lowered.split()).strip(" -,.")
    if not lowered:
        lowered = "Here is what we built and why it matters."
    if not lowered.endswith((".", "!", "?")):
        lowered += "."
    source_for_rewrite = _compact_source_for_rewrite(lowered)

    context = (workflow_context or "").lower()
    if "technical documentation" in context:
        rewrite_caption = (
            f"Use this workflow to make the process clearer: {source_for_rewrite} "
            "Review the inputs, confirm the outcome, then run the audit before publishing."
        )
        tone = "direct"
        cta = "Review the inputs and run the audit."
    elif "gen-z" in context or "social media creator" in context:
        rewrite_caption = (
            f"Here is the actual point: {source_for_rewrite} "
            "If this would help your team post cleaner content, test it on one draft."
        )
        tone = "warm"
        cta = "Test it on one draft."
    elif "startup pitch" in context or "founder" in context:
        rewrite_caption = (
            f"We built this around one clear problem: {source_for_rewrite} "
            "Run one post through it and use the result to tighten your next launch message."
        )
        tone = "bold"
        cta = "Run one launch post through the audit."
    elif "minimal" in context:
        rewrite_caption = f"{source_for_rewrite.capitalize()} Run one post through the audit before publishing."
        tone = "direct"
        cta = "Run one post."
    else:
        rewrite_caption = (
            f"We built this to solve a real workflow bottleneck: {source_for_rewrite} "
            "If this helps your team publish clearer content faster, try it this week."
        )
        tone = "practical"
        cta = "Run one post through the audit before publishing."
    rewrite_caption = " ".join(rewrite_caption.split())

    return RewriteOutput(
        caption=rewrite_caption,
        tone=tone,
        cta=cta,
    )
