export type Severity = "low" | "medium" | "high";

export type AuditFlag = {
  type: string;
  severity: Severity;
  message: string;
};

export type AuditResponse = {
  audit_id: string;
  cringe_score: number;
  breakdown: {
    text_fluff: number;
    visual_clutter: number;
    authenticity_gap: number;
  };
  flags: AuditFlag[];
  diagnostic: {
    highlighted_phrases: string[];
    text_findings: string[];
    visual_findings: string[];
  };
  rewrite: {
    caption: string;
    tone: string;
    cta: string;
  };
  image_optimization: {
    original_bytes: number;
    optimized_bytes: number;
    reduction_pct: number;
    width: number;
    height: number;
  };
  image_optimizations?: Array<{
    original_bytes: number;
    optimized_bytes: number;
    reduction_pct: number;
    width: number;
    height: number;
  }>;
  analysis_mode?: "TEXT" | "IMAGE" | "COMBINED";
  actor: {
    workspace_id: string;
    user_id: string;
    role: string;
    auth_mode: "strict_token" | "optional_token" | "open_form";
  };
  provider: string;
  model: string;
  personalization?: {
    mode: string;
    mode_label: string;
    secondary_mode?: string | null;
    secondary_mode_label?: string | null;
    tone_intensity: number;
    scoring_focus: string;
    rewrite_direction: string;
  };
  analysis?: {
    visual_caption_alignment: number;
    brand_consistency: number;
    cta_effectiveness: number;
    authenticity_score: number;
    engagement_potential: number;
    recommendations: string[];
  };
  logged_to_airtable: boolean;
  created_at: string;
};

export type RewriteHistoryItem = {
  id: string;
  caption: string;
  modeLabel: string;
  createdAt: string;
};
