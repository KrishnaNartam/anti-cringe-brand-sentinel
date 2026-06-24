from __future__ import annotations

from typing import Literal

from pydantic import BaseModel, Field

FlagType = Literal[
    "buzzword",
    "robotic_phrase",
    "fake_authenticity",
    "emoji_overload",
    "stock_imagery",
    "layout_clutter",
    "visual_hierarchy",
    "typography_variation",
    "generic_branding",
    "other",
]
Severity = Literal["low", "medium", "high"]


class AuditFlag(BaseModel):
    type: FlagType
    severity: Severity
    message: str = Field(min_length=3, max_length=220)


class RewriteOutput(BaseModel):
    caption: str = Field(min_length=8, max_length=25000)
    tone: Literal["direct", "warm", "bold", "practical"]
    cta: str = Field(min_length=2, max_length=140)


class AuditBreakdown(BaseModel):
    text_fluff: int = Field(ge=0, le=100)
    visual_clutter: int = Field(ge=0, le=100)
    authenticity_gap: int = Field(ge=0, le=100)


class AuditModelOutput(BaseModel):
    breakdown: AuditBreakdown
    flags: list[AuditFlag] = Field(default_factory=list, max_length=25)
    rewrite: RewriteOutput


class DiagnosticAudit(BaseModel):
    highlighted_phrases: list[str] = Field(default_factory=list, max_length=20)
    text_findings: list[str] = Field(default_factory=list, max_length=20)
    visual_findings: list[str] = Field(default_factory=list, max_length=20)


class ImageOptimizationStats(BaseModel):
    original_bytes: int = Field(ge=0)
    optimized_bytes: int = Field(ge=0)
    reduction_pct: int = Field(ge=0, le=100)
    width: int = Field(ge=0)
    height: int = Field(ge=0)


class WorkflowPersonalization(BaseModel):
    mode: str = Field(min_length=2, max_length=80)
    mode_label: str = Field(min_length=2, max_length=120)
    secondary_mode: str | None = Field(default=None, max_length=80)
    secondary_mode_label: str | None = Field(default=None, max_length=120)
    tone_intensity: int = Field(ge=0, le=100)
    scoring_focus: str = Field(min_length=2, max_length=220)
    rewrite_direction: str = Field(min_length=2, max_length=220)


class ContentIntelligenceAnalysis(BaseModel):
    visual_caption_alignment: int = Field(ge=0, le=100)
    brand_consistency: int = Field(ge=0, le=100)
    cta_effectiveness: int = Field(ge=0, le=100)
    authenticity_score: int = Field(ge=0, le=100)
    engagement_potential: int = Field(ge=0, le=100)
    recommendations: list[str] = Field(default_factory=list, max_length=8)


class ActorContext(BaseModel):
    workspace_id: str = Field(min_length=2, max_length=80)
    user_id: str = Field(min_length=2, max_length=80)
    role: str = Field(min_length=2, max_length=40)
    auth_mode: Literal["strict_token", "optional_token", "open_form"]


class DemoProfile(BaseModel):
    label: str = Field(min_length=2, max_length=120)
    user_id: str = Field(min_length=2, max_length=80)
    workspace_id: str = Field(min_length=2, max_length=80)
    role: str = Field(min_length=2, max_length=40)
    token: str = Field(min_length=4, max_length=120)


class DemoProfilesResponse(BaseModel):
    strict_mode: bool
    profiles: list[DemoProfile]


class DemoCase(BaseModel):
    id: str = Field(min_length=2, max_length=80)
    title: str = Field(min_length=2, max_length=160)
    audience: str = Field(min_length=2, max_length=120)
    caption: str = Field(min_length=8, max_length=25000)
    image_asset: str = Field(min_length=5, max_length=200)
    expected: dict


class DemoCasesResponse(BaseModel):
    cases: list[DemoCase]


class AuditResponse(BaseModel):
    audit_id: str
    cringe_score: int = Field(ge=0, le=100)
    breakdown: AuditBreakdown
    flags: list[AuditFlag]
    diagnostic: DiagnosticAudit
    rewrite: RewriteOutput
    image_optimization: ImageOptimizationStats
    image_optimizations: list[ImageOptimizationStats] = Field(default_factory=list, max_length=4)
    analysis_mode: Literal["TEXT", "IMAGE", "COMBINED"]
    actor: ActorContext
    provider: str
    model: str
    personalization: WorkflowPersonalization
    analysis: ContentIntelligenceAnalysis
    logged_to_airtable: bool
    created_at: str


class HealthResponse(BaseModel):
    status: str
    app: str
    env: str
