from app.models import AuditBreakdown, AuditFlag
from app.scoring import build_diagnostic_audit, score_caption_heuristics, weighted_cringe_score


def test_weighted_cringe_score_stays_in_bounds() -> None:
    score = weighted_cringe_score(
        AuditBreakdown(
            text_fluff=90,
            visual_clutter=10,
            authenticity_gap=40,
        )
    )
    assert 0 <= score <= 100


def test_caption_heuristics_detects_buzzwords() -> None:
    score, flags = score_caption_heuristics("We are thrilled to unlock potential with a seamless scalable solution.")
    assert score > 0
    assert any(flag.type == "buzzword" for flag in flags)


def test_diagnostic_splits_text_and_visual_findings() -> None:
    flags = [
        AuditFlag(type="buzzword", severity="medium", message="Buzzword density is high."),
        AuditFlag(type="layout_clutter", severity="high", message="Too many visual elements compete for attention."),
    ]
    diagnostic = build_diagnostic_audit(flags, "In today's fast-paced world, we are thrilled.")
    assert "Buzzword density is high." in diagnostic.text_findings
    assert "Too many visual elements compete for attention." in diagnostic.visual_findings
    assert any("fast-paced" in phrase for phrase in diagnostic.highlighted_phrases)
