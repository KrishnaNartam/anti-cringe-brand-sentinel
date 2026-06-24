import {
  WORKFLOW_MODES,
  WORKFLOW_TONES,
  WORKFLOW_USE_CASES,
  type WorkflowModeId,
  type WorkflowSettings
} from "@/lib/workflows";

type SavedWorkflowPreset = {
  id: string;
  label: string;
  settings: WorkflowSettings;
};

type WorkflowControlsProps = {
  settings: WorkflowSettings;
  presets: SavedWorkflowPreset[];
  onChange: (settings: WorkflowSettings) => void;
  onSavePreset: () => void;
  onLoadPreset: (settings: WorkflowSettings) => void;
};

export function WorkflowControls({
  settings,
  presets,
  onChange,
  onSavePreset,
  onLoadPreset
}: WorkflowControlsProps) {
  const activeMode = WORKFLOW_MODES.find((mode) => mode.id === settings.primaryMode);

  return (
    <details className="group rounded-[18px] border border-black/[0.07] bg-white px-4 py-3 dark:border-white/[0.08] dark:bg-white/[0.04] [&_summary::-webkit-details-marker]:hidden">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#f2f1ed] text-sm text-black/50 dark:bg-white/[0.07] dark:text-white/60" aria-hidden="true">⌘</span>
          <div>
            <p className="text-[11px] font-black text-[#252a2c] dark:text-white/80">Audit settings</p>
            <p className="text-[9px] text-black/35 dark:text-white/35">{activeMode?.label} · {settings.intensity}% intensity</p>
          </div>
        </div>
        <span className="text-xs text-black/35 transition-transform group-open:rotate-180 dark:text-white/35" aria-hidden="true">⌄</span>
      </summary>
      <div className="mt-4 space-y-5 border-t border-black/[0.06] pt-4 dark:border-white/[0.07]">
      
      {/* Active config header */}
      <div className="flex items-center justify-between pb-4 border-b border-black/[0.06] dark:border-white/[0.07]">
        <div>
          <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Active Configuration</p>
          <strong className="text-sm font-semibold text-slate-800 dark:text-slate-200 block mt-0.5">
            {activeMode?.label}
          </strong>
        </div>
        <button
          type="button"
          onClick={onSavePreset}
          className="rounded-full border border-[#efb19f] bg-[#fff4ef] px-3.5 py-1.5 text-[10px] font-bold text-[#9a4e3b] transition-colors hover:bg-[#ffe6dc] dark:border-[#e87559]/30 dark:bg-[#e87559]/10 dark:text-[#ffb7a3]"
        >
          Save Preset
        </button>
      </div>

      {/* Objective & Communication Style (Tone) selections - NEW FEATURE */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold text-slate-650 dark:text-slate-400" htmlFor="useCase">
            Objective / Assistance Type
          </label>
          <select
            id="useCase"
            value={settings.useCase || "LinkedIn Posts"}
            onChange={(event) => {
              onChange({ ...settings, useCase: event.target.value });
            }}
            className="w-full rounded-xl border border-black/10 bg-[#fafaf8] px-3.5 py-2.5 text-xs text-[#24292b] outline-none transition-all focus:border-[#e87559] focus:ring-4 focus:ring-[#e87559]/10 dark:border-white/10 dark:bg-[#111517] dark:text-white/80"
          >
            {WORKFLOW_USE_CASES.map((useCase) => (
              <option key={useCase} value={useCase} className="bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200">
                {useCase}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold text-slate-650 dark:text-slate-400" htmlFor="toneStyle">
            Communication Style (Tone)
          </label>
          <select
            id="toneStyle"
            value={settings.toneStyle || "Professional"}
            onChange={(event) => {
              onChange({ ...settings, toneStyle: event.target.value });
            }}
            className="w-full rounded-xl border border-black/10 bg-[#fafaf8] px-3.5 py-2.5 text-xs text-[#24292b] outline-none transition-all focus:border-[#e87559] focus:ring-4 focus:ring-[#e87559]/10 dark:border-white/10 dark:bg-[#111517] dark:text-white/80"
          >
            {WORKFLOW_TONES.map((tone) => (
              <option key={tone} value={tone} className="bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200">
                {tone}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Tone Mode select selectors */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1 border-t border-dashed border-slate-200 dark:border-slate-800/40">
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold text-slate-650 dark:text-slate-400" htmlFor="workflowMode">
            Primary Audit Model Focus
          </label>
          <select
            id="workflowMode"
            value={settings.primaryMode}
            onChange={(event) => {
              onChange({ ...settings, primaryMode: event.target.value as WorkflowModeId });
            }}
            className="w-full rounded-xl border border-black/10 bg-[#fafaf8] px-3.5 py-2.5 text-xs text-[#24292b] outline-none transition-all focus:border-[#e87559] focus:ring-4 focus:ring-[#e87559]/10 dark:border-white/10 dark:bg-[#111517] dark:text-white/80"
          >
            {WORKFLOW_MODES.map((mode) => (
              <option key={mode.id} value={mode.id} className="bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200">
                {mode.label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold text-slate-650 dark:text-slate-400" htmlFor="secondaryWorkflowMode">
            Blend Audit Focus (Optional)
          </label>
          <select
            id="secondaryWorkflowMode"
            value={settings.secondaryMode}
            onChange={(event) => {
              onChange({ ...settings, secondaryMode: event.target.value as WorkflowModeId | "none" });
            }}
            className="w-full rounded-xl border border-black/10 bg-[#fafaf8] px-3.5 py-2.5 text-xs text-[#24292b] outline-none transition-all focus:border-[#e87559] focus:ring-4 focus:ring-[#e87559]/10 dark:border-white/10 dark:bg-[#111517] dark:text-white/80"
          >
            <option value="none" className="bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200">No secondary tone</option>
            {WORKFLOW_MODES.map((mode) => (
              <option key={mode.id} value={mode.id} className="bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200">
                {mode.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Slider row */}
      <div className="space-y-2 pt-1">
        <div className="flex items-center justify-between text-xs font-semibold text-slate-650 dark:text-slate-400">
          <label htmlFor="toneIntensity">Target Tone Intensity (Strength)</label>
          <span className="rounded-full bg-[#fff2ec] px-2.5 py-0.5 text-[11px] font-bold text-[#b1533d] dark:bg-[#e87559]/10 dark:text-[#ffad98]">
            {settings.intensity}%
          </span>
        </div>
        <input
          id="toneIntensity"
          type="range"
          min="0"
          max="100"
          step="5"
          value={settings.intensity}
          onChange={(event) => {
            onChange({ ...settings, intensity: Number(event.target.value) });
          }}
          className="h-1.5 w-full cursor-pointer appearance-none rounded-lg bg-black/10 accent-[#e87559] dark:bg-white/10"
        />
      </div>

      {/* Context guidelines */}
      <div className="flex flex-col gap-1.5 pt-1">
        <label className="text-xs font-semibold text-slate-650 dark:text-slate-400" htmlFor="contextMemory">
          Custom Brand Rules & Context Guidelines
        </label>
        <textarea
          id="contextMemory"
          value={settings.contextMemory}
          onChange={(event) => {
            onChange({ ...settings, contextMemory: event.target.value });
          }}
          placeholder="e.g. Speak directly to operators, avoid corporate metaphors, do not use exclamation marks, etc."
          rows={3}
          maxLength={700}
          className="w-full resize-none rounded-xl border border-black/10 bg-[#fafaf8] px-3.5 py-2.5 text-xs text-[#24292b] outline-none transition-all focus:border-[#e87559] focus:ring-4 focus:ring-[#e87559]/10 placeholder:text-black/30 dark:border-white/10 dark:bg-[#111517] dark:text-white/80 dark:placeholder:text-white/25"
        />
      </div>

      {/* Quick Presets */}
      {presets.length > 0 && (
        <div className="space-y-1.5 pt-2 border-t border-slate-200 dark:border-slate-800/40">
          <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Quick Presets</p>
          <div className="flex flex-wrap gap-2">
            {presets.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => onLoadPreset(preset.settings)}
                className="text-xs font-medium text-slate-650 dark:text-slate-300 hover:text-slate-900 dark:hover:text-slate-100 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-850 px-2.5 py-1.5 rounded-lg transition-all duration-150 active:scale-95"
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>
      )}
      </div>
    </details>
  );
}

export type { SavedWorkflowPreset };
