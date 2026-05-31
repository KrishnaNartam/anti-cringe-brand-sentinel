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
    <section className="bg-slate-50 dark:bg-slate-900/30 border border-slate-200 dark:border-slate-800/80 rounded-2xl p-5 space-y-5 transition-colors">
      
      {/* Active config header */}
      <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800/60">
        <div>
          <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Active Configuration</p>
          <strong className="text-sm font-semibold text-slate-800 dark:text-slate-200 block mt-0.5">
            {activeMode?.label}
          </strong>
        </div>
        <button
          type="button"
          onClick={onSavePreset}
          className="text-xs font-semibold text-indigo-650 dark:text-indigo-400 hover:text-white bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-900/40 hover:bg-indigo-650 dark:hover:bg-indigo-600 px-3.5 py-1.5 rounded-lg transition-all duration-150 active:scale-95"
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
            className="w-full bg-white dark:bg-slate-950 border border-slate-250 dark:border-slate-800 text-slate-800 dark:text-slate-200 rounded-xl px-3.5 py-2.5 text-xs outline-none transition-all duration-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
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
            className="w-full bg-white dark:bg-slate-950 border border-slate-250 dark:border-slate-800 text-slate-800 dark:text-slate-200 rounded-xl px-3.5 py-2.5 text-xs outline-none transition-all duration-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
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
            className="w-full bg-white dark:bg-slate-950 border border-slate-250 dark:border-slate-800 text-slate-800 dark:text-slate-200 rounded-xl px-3.5 py-2.5 text-xs outline-none transition-all duration-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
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
            className="w-full bg-white dark:bg-slate-950 border border-slate-250 dark:border-slate-800 text-slate-800 dark:text-slate-200 rounded-xl px-3.5 py-2.5 text-xs outline-none transition-all duration-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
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
          <span className="text-indigo-650 dark:text-indigo-400 font-bold bg-indigo-50 dark:bg-indigo-950/40 px-2 py-0.5 rounded text-[11px]">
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
          className="w-full accent-indigo-600 dark:accent-indigo-400 bg-slate-200 dark:bg-slate-850 h-1.5 rounded-lg appearance-none cursor-pointer"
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
          className="w-full bg-white dark:bg-slate-950 border border-slate-250 dark:border-slate-800 text-slate-800 dark:text-slate-200 rounded-xl px-3.5 py-2.5 text-xs outline-none transition-all duration-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 resize-none placeholder:text-slate-400 dark:placeholder:text-slate-600"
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
    </section>
  );
}

export type { SavedWorkflowPreset };
