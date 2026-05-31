from __future__ import annotations

from dataclasses import dataclass

from app.models import AuditBreakdown, AuditFlag
from app.scoring import normalize_text


@dataclass(frozen=True)
class WorkflowProfile:
    id: str
    label: str
    rewrite_direction: str
    scoring_focus: str
    cta_style: str
    weights: tuple[float, float, float]


WORKFLOW_PROFILES: dict[str, WorkflowProfile] = {
    "corporate_communication": WorkflowProfile(
        id="corporate_communication",
        label="Corporate Communication",
        rewrite_direction="clear, polished, stakeholder-safe communication",
        scoring_focus="clarity, trust, structure, and low jargon density",
        cta_style="professional next step",
        weights=(0.42, 0.24, 0.34),
    ),
    "script_writer": WorkflowProfile(
        id="script_writer",
        label="Script Writer Mode",
        rewrite_direction="spoken, scene-aware, natural script language",
        scoring_focus="flow, rhythm, hook quality, and conversational credibility",
        cta_style="audience-facing line or closing beat",
        weights=(0.50, 0.15, 0.35),
    ),
    "creative_writing": WorkflowProfile(
        id="creative_writing",
        label="Creative Writing Mode",
        rewrite_direction="expressive, vivid, but still specific prose",
        scoring_focus="originality, specificity, and sensory clarity",
        cta_style="soft invitation",
        weights=(0.44, 0.18, 0.38),
    ),
    "brand_strategist": WorkflowProfile(
        id="brand_strategist",
        label="Brand Strategist",
        rewrite_direction="positioning-led, audience-aware brand language",
        scoring_focus="differentiation, message-market fit, and brand alignment",
        cta_style="brand-aligned action",
        weights=(0.34, 0.31, 0.35),
    ),
    "startup_pitch": WorkflowProfile(
        id="startup_pitch",
        label="Startup Pitch Mode",
        rewrite_direction="sharp problem-solution-impact pitch language",
        scoring_focus="value proposition, proof, urgency, and clarity",
        cta_style="investor or early-user next step",
        weights=(0.46, 0.20, 0.34),
    ),
    "founder_ceo": WorkflowProfile(
        id="founder_ceo",
        label="Founder / CEO Messaging",
        rewrite_direction="direct, accountable, executive-level messaging",
        scoring_focus="credibility, ownership, restraint, and human authority",
        cta_style="leadership-oriented next step",
        weights=(0.42, 0.18, 0.40),
    ),
    "marketing_copywriter": WorkflowProfile(
        id="marketing_copywriter",
        label="Marketing Copywriter",
        rewrite_direction="benefit-led, conversion-aware copy",
        scoring_focus="hook strength, specificity, CTA quality, and fluff control",
        cta_style="conversion-focused action",
        weights=(0.48, 0.18, 0.34),
    ),
    "social_media_creator": WorkflowProfile(
        id="social_media_creator",
        label="Social Media Creator",
        rewrite_direction="scroll-native, concise, audience-friendly social copy",
        scoring_focus="hook clarity, relatability, and shareability",
        cta_style="light engagement prompt",
        weights=(0.45, 0.24, 0.31),
    ),
    "technical_documentation": WorkflowProfile(
        id="technical_documentation",
        label="Technical Documentation",
        rewrite_direction="precise, instructional, low-ambiguity technical language",
        scoring_focus="accuracy, sequence, terminology, and ambiguity reduction",
        cta_style="clear procedural next step",
        weights=(0.58, 0.12, 0.30),
    ),
    "authentic_humanized": WorkflowProfile(
        id="authentic_humanized",
        label="Authentic Humanized Tone",
        rewrite_direction="plainspoken, warm, human, and specific communication",
        scoring_focus="authenticity, specificity, and removal of scripted language",
        cta_style="natural human next step",
        weights=(0.43, 0.17, 0.40),
    ),
    "minimal_clean": WorkflowProfile(
        id="minimal_clean",
        label="Minimal & Clean Writing",
        rewrite_direction="short, minimal, clean, and direct language",
        scoring_focus="brevity, density, and removal of filler",
        cta_style="single direct action",
        weights=(0.55, 0.14, 0.31),
    ),
    "gen_z_internet": WorkflowProfile(
        id="gen_z_internet",
        label="Gen-Z / Internet Culture Tone",
        rewrite_direction="casual, internet-native, self-aware language without forced slang",
        scoring_focus="relatability, authenticity, and cringe avoidance for internet audiences",
        cta_style="casual engagement prompt",
        weights=(0.40, 0.22, 0.38),
    ),
}

DEFAULT_WORKFLOW_ID = "authentic_humanized"


def resolve_workflow(workflow_id: str | None) -> WorkflowProfile:
    if not workflow_id:
        return WORKFLOW_PROFILES[DEFAULT_WORKFLOW_ID]
    return WORKFLOW_PROFILES.get(workflow_id.strip(), WORKFLOW_PROFILES[DEFAULT_WORKFLOW_ID])


def clamp_intensity(value: int | None) -> int:
    if value is None:
        return 65
    return max(0, min(100, value))


def build_workflow_prompt(primary: WorkflowProfile, secondary: WorkflowProfile | None, intensity: int) -> str:
    blend = ""
    if secondary and secondary.id != primary.id:
        blend = (
            f" Blend with {secondary.label}: {secondary.rewrite_direction}. "
            "Treat it as a secondary influence, not a replacement."
        )
    return (
        f"Workflow mode: {primary.label}. "
        f"Rewrite direction: {primary.rewrite_direction}. "
        f"Scoring focus: {primary.scoring_focus}. "
        f"CTA style: {primary.cta_style}. "
        f"Tone intensity: {intensity}/100.{blend}"
    )


def workflow_weighted_score(breakdown: AuditBreakdown, workflow: WorkflowProfile) -> int:
    text_weight, visual_weight, authenticity_weight = workflow.weights
    score = (
        (breakdown.text_fluff * text_weight)
        + (breakdown.visual_clutter * visual_weight)
        + (breakdown.authenticity_gap * authenticity_weight)
    )
    return int(round(max(0.0, min(100.0, score))))


def build_mode_analysis(
    caption: str,
    breakdown: AuditBreakdown,
    workflow: WorkflowProfile,
    secondary: WorkflowProfile | None,
    intensity: int,
    flags: list[AuditFlag],
) -> dict[str, object]:
    normalized = normalize_text(caption)
    has_cta = any(term in normalized for term in ["try", "join", "learn", "book", "start", "run", "share", "download"])
    specificity_hits = sum(1 for term in ["because", "how", "why", "result", "proof", "customer", "team"] if term in normalized)
    high_flags = sum(1 for flag in flags if flag.severity == "high")

    authenticity_score = max(0, min(100, 100 - breakdown.authenticity_gap))
    brand_consistency = max(0, min(100, 82 - breakdown.visual_clutter // 3 - high_flags * 6 + specificity_hits * 3))
    visual_alignment = max(0, min(100, 78 - abs(breakdown.text_fluff - breakdown.visual_clutter) // 2))
    cta_effectiveness = max(0, min(100, 68 + (18 if has_cta else -12) + specificity_hits * 2 - high_flags * 4))
    engagement_potential = max(0, min(100, (authenticity_score + cta_effectiveness + visual_alignment) // 3))

    recommendations = [
        f"Rewrite toward {workflow.label.lower()} with {workflow.cta_style}.",
        "Replace broad claims with one concrete proof point or audience-specific detail.",
        "Keep the image and caption anchored to the same promise before publishing.",
    ]
    if secondary and secondary.id != workflow.id:
        recommendations.insert(1, f"Blend in {secondary.label.lower()} only where it improves clarity.")
    if intensity >= 80:
        recommendations.append("Intensity is high; review final copy for over-styling before posting.")

    return {
        "visual_caption_alignment": visual_alignment,
        "brand_consistency": brand_consistency,
        "cta_effectiveness": cta_effectiveness,
        "authenticity_score": authenticity_score,
        "engagement_potential": engagement_potential,
        "recommendations": recommendations[:5],
    }
