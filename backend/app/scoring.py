from __future__ import annotations

import re

from app.models import AuditBreakdown, AuditFlag, DiagnosticAudit

BUZZWORDS = {
    "synergy",
    "leverage",
    "cutting-edge",
    "game-changing",
    "revolutionary",
    "seamless",
    "world-class",
    "best-in-class",
    "thought leadership",
    "unlock potential",
    "scalable solution",
    "robust framework",
}

FAKE_AUTH_PHRASES = {
    "as an ai",
    "in today's fast-paced world",
    "we are thrilled",
    "we are excited to announce",
    "let's dive in",
    "in conclusion",
}

EMOJI_PATTERN = re.compile("[\U0001F300-\U0001FAFF]")
WHITESPACE_PATTERN = re.compile(r"\s+")
SENTENCE_SPLIT_PATTERN = re.compile(r"(?<=[.!?])\s+")

TEXT_FLAG_TYPES = {"buzzword", "robotic_phrase", "fake_authenticity", "emoji_overload", "other"}
VISUAL_FLAG_TYPES = {"stock_imagery", "layout_clutter", "visual_hierarchy", "typography_variation", "generic_branding"}


def normalize_text(text: str) -> str:
    return WHITESPACE_PATTERN.sub(" ", text.strip().lower())


def score_caption_heuristics(caption: str) -> tuple[int, list[AuditFlag]]:
    normalized = normalize_text(caption)
    flags: list[AuditFlag] = []

    buzzword_hits = sum(1 for term in BUZZWORDS if term in normalized)
    if buzzword_hits:
        flags.append(
            AuditFlag(
                type="buzzword",
                severity="high" if buzzword_hits >= 3 else "medium",
                message=f"Detected {buzzword_hits} overused corporate buzzword patterns.",
            )
        )

    fake_auth_hits = sum(1 for phrase in FAKE_AUTH_PHRASES if phrase in normalized)
    if fake_auth_hits:
        flags.append(
            AuditFlag(
                type="fake_authenticity",
                severity="medium",
                message="Messaging contains scripted authenticity patterns.",
            )
        )

    emoji_hits = len(EMOJI_PATTERN.findall(caption))
    if emoji_hits >= 4:
        flags.append(
            AuditFlag(
                type="emoji_overload",
                severity="medium",
                message="High emoji density weakens clarity and trust for professional audiences.",
            )
        )

    punctuation_noise = caption.count("!") + caption.count("?")
    score = min(100, 20 + (buzzword_hits * 12) + (fake_auth_hits * 10) + (emoji_hits * 5) + (punctuation_noise * 2))

    return score, flags


def blend_text_fluff(ai_text_fluff: int, heuristic_text_fluff: int) -> int:
    # Blend model judgment with deterministic heuristics to stabilize scoring across model providers.
    blended = round((ai_text_fluff * 0.8) + (heuristic_text_fluff * 0.2))
    return max(0, min(100, blended))


def weighted_cringe_score(breakdown: AuditBreakdown) -> int:
    score = (
        (breakdown.text_fluff * 0.45)
        + (breakdown.visual_clutter * 0.30)
        + (breakdown.authenticity_gap * 0.25)
    )
    return int(round(max(0.0, min(100.0, score))))


def dedupe_flags(*flag_groups: list[AuditFlag]) -> list[AuditFlag]:
    unique: list[AuditFlag] = []
    seen: set[tuple[str, str, str]] = set()
    for group in flag_groups:
        for flag in group:
            key = (flag.type, flag.severity, flag.message.strip().lower())
            if key in seen:
                continue
            seen.add(key)
            unique.append(flag)
    return unique[:25]


def extract_highlighted_phrases(caption: str) -> list[str]:
    normalized = normalize_text(caption)
    highlights: list[str] = []
    for phrase in sorted(BUZZWORDS.union(FAKE_AUTH_PHRASES)):
        if phrase in normalized:
            highlights.append(phrase)
    return highlights[:20]


def build_diagnostic_audit(flags: list[AuditFlag], caption: str) -> DiagnosticAudit:
    text_findings = [flag.message for flag in flags if flag.type in TEXT_FLAG_TYPES][:20]
    visual_findings = [flag.message for flag in flags if flag.type in VISUAL_FLAG_TYPES][:20]
    highlighted_phrases = extract_highlighted_phrases(caption)

    return DiagnosticAudit(
        highlighted_phrases=highlighted_phrases,
        text_findings=text_findings,
        visual_findings=visual_findings,
    )


def cap_sentences(text: str, max_sentences: int = 3) -> str:
    cleaned = WHITESPACE_PATTERN.sub(" ", text.strip())
    if not cleaned:
        return text

    sentences = [segment.strip() for segment in SENTENCE_SPLIT_PATTERN.split(cleaned) if segment.strip()]
    if len(sentences) <= max_sentences:
        return cleaned
    return " ".join(sentences[:max_sentences])
