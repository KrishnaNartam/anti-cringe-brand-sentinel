export type AnalysisMode = "TEXT" | "IMAGE" | "COMBINED";

type AnalysisModeOption = {
  id: AnalysisMode;
  label: string;
  description: string;
  icon: string;
};

const ANALYSIS_MODES: AnalysisModeOption[] = [
  {
    id: "TEXT",
    label: "Improve copy",
    description: "Find fluff and make your writing sound human",
    icon: "✦"
  },
  {
    id: "IMAGE",
    label: "Review visual",
    description: "Check hierarchy, clutter, and generic brand cues",
    icon: "◈"
  },
  {
    id: "COMBINED",
    label: "Full campaign",
    description: "Audit message and creative alignment together",
    icon: "✺"
  }
];

type AnalysisModeSelectorProps = {
  mode: AnalysisMode;
  onChange: (mode: AnalysisMode) => void;
};

export function AnalysisModeSelector({ mode, onChange }: AnalysisModeSelectorProps) {
  return (
    <section aria-labelledby="analysis-type-heading" className="space-y-3">
      <div className="flex items-end justify-between gap-4">
        <div>
          <p id="analysis-type-heading" className="text-xs font-black text-[#24292b] dark:text-white/80">Choose a review</p>
          <p className="mt-0.5 text-[10px] text-black/40 dark:text-white/40">Pick the input that matches this draft.</p>
        </div>
        <span className="text-[9px] font-bold uppercase tracking-[0.16em] text-black/25 dark:text-white/25">Step 01</span>
      </div>

      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
        {ANALYSIS_MODES.map((option) => {
          const isActive = option.id === mode;
          return (
            <button
              key={option.id}
              type="button"
              onClick={() => onChange(option.id)}
              aria-pressed={isActive}
              className={`group min-h-[112px] text-left rounded-[18px] border p-3.5 transition-all duration-200 active:scale-[0.99] ${
                isActive
                  ? "border-[#f0a28d] bg-[#fff4ef] text-[#7d3d2f] shadow-[0_10px_24px_rgba(221,115,86,0.08)] dark:border-[#e87559]/50 dark:bg-[#e87559]/10 dark:text-[#ffb7a3]"
                  : "border-black/[0.07] bg-white text-[#272c2e] hover:-translate-y-0.5 hover:border-black/15 hover:shadow-[0_10px_25px_rgba(30,35,37,0.06)] dark:border-white/[0.08] dark:bg-white/[0.04] dark:text-white/75"
              }`}
            >
              <span className={`mb-3 flex h-7 w-7 items-center justify-center rounded-lg text-base ${isActive ? "bg-white/70 dark:bg-white/10" : "bg-[#f1f1ee] dark:bg-white/[0.06]"}`} aria-hidden="true">
                {option.icon}
              </span>
              <span className="block text-[11px] font-black">{option.label}</span>
              <span className="mt-1 block text-[9px] leading-snug text-black/40 dark:text-white/40">
                {option.description}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
