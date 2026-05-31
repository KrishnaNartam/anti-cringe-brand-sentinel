export type WorkflowModeId =
  | "corporate_communication"
  | "script_writer"
  | "creative_writing"
  | "brand_strategist"
  | "startup_pitch"
  | "founder_ceo"
  | "marketing_copywriter"
  | "social_media_creator"
  | "technical_documentation"
  | "authentic_humanized"
  | "minimal_clean"
  | "gen_z_internet";

export type WorkflowMode = {
  id: WorkflowModeId;
  label: string;
  focus: string;
};

export type WorkflowSettings = {
  primaryMode: WorkflowModeId;
  secondaryMode: WorkflowModeId | "none";
  intensity: number;
  contextMemory: string;
  useCase: string;
  toneStyle: string;
};

export const WORKFLOW_STORAGE_KEY = "acs_workflow_settings";
export const WORKFLOW_PRESETS_STORAGE_KEY = "acs_workflow_presets";
export const DEFAULT_WORKFLOW_SETTINGS: WorkflowSettings = {
  primaryMode: "authentic_humanized",
  secondaryMode: "none",
  intensity: 65,
  contextMemory: "",
  useCase: "LinkedIn Posts",
  toneStyle: "Professional"
};

export const WORKFLOW_MODES: WorkflowMode[] = [
  { id: "corporate_communication", label: "Corporate Communication", focus: "Stakeholder clarity" },
  { id: "script_writer", label: "Script Writer Mode", focus: "Spoken rhythm" },
  { id: "creative_writing", label: "Creative Writing Mode", focus: "Original expression" },
  { id: "brand_strategist", label: "Brand Strategist", focus: "Positioning fit" },
  { id: "startup_pitch", label: "Startup Pitch Mode", focus: "Problem-solution proof" },
  { id: "founder_ceo", label: "Founder / CEO Messaging", focus: "Executive credibility" },
  { id: "marketing_copywriter", label: "Marketing Copywriter", focus: "Conversion quality" },
  { id: "social_media_creator", label: "Social Media Creator", focus: "Scroll-native clarity" },
  { id: "technical_documentation", label: "Technical Documentation", focus: "Precision and sequence" },
  { id: "authentic_humanized", label: "Authentic Humanized Tone", focus: "Specific human voice" },
  { id: "minimal_clean", label: "Minimal & Clean Writing", focus: "Brevity and density" },
  { id: "gen_z_internet", label: "Gen-Z / Internet Culture Tone", focus: "Native internet voice" }
];

export function getWorkflowMode(id: WorkflowModeId): WorkflowMode {
  return WORKFLOW_MODES.find((mode) => mode.id === id) ?? WORKFLOW_MODES[9];
}

export function isWorkflowModeId(value: string): value is WorkflowModeId {
  return WORKFLOW_MODES.some((mode) => mode.id === value);
}

export const WORKFLOW_USE_CASES = [
  "LinkedIn Posts",
  "Email Writing",
  "Professional Communication",
  "Social Media Content",
  "Script Writing",
  "Founder/CEO Communications",
  "Business Proposals",
  "Marketing Content",
  "Customer Communication"
];

export const WORKFLOW_TONES = [
  "Professional",
  "Friendly",
  "Casual",
  "Persuasive",
  "Formal",
  "Executive",
  "Creative"
];
