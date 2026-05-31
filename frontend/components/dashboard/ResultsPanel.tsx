import type { AuditResponse, RewriteHistoryItem } from "@/lib/audit";

type ResultsPanelProps = {
  result: AuditResponse | null;
  scoreLabel: string;
  copied: boolean;
  history: RewriteHistoryItem[];
  onCopyRewrite: (caption: string) => void;
  onExport: () => void;
  formatBytes: (bytes: number) => string;
  loading: boolean;
};

export function ResultsPanel({
  result,
  scoreLabel,
  copied,
  history,
  onCopyRewrite,
  onExport,
  formatBytes,
  loading
}: ResultsPanelProps) {
  
  // 1. Loading State: Shimmering Gradient Pulse Skeleton
  if (loading) {
    return (
      <section className="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-900 rounded-2xl p-6 space-y-6 animate-pulse transition-colors">
        <div className="flex justify-between items-start pb-5 border-b border-slate-200 dark:border-slate-900">
          <div className="space-y-2">
            <div className="h-6 w-48 bg-slate-200 dark:bg-slate-800 rounded-md"></div>
            <div className="h-4 w-24 bg-slate-200 dark:bg-slate-800 rounded-md"></div>
          </div>
          <div className="space-y-1.5 w-40">
            <div className="h-3 bg-slate-200 dark:bg-slate-800 rounded-md"></div>
            <div className="h-3 bg-slate-200 dark:bg-slate-800 rounded-md"></div>
            <div className="h-3 bg-slate-200 dark:bg-slate-800 rounded-md"></div>
          </div>
        </div>

        <div className="h-14 bg-slate-100 dark:bg-slate-900 rounded-xl"></div>

        <div className="space-y-3">
          <div className="h-4 w-28 bg-slate-200 dark:bg-slate-800 rounded-md"></div>
          <div className="grid grid-cols-3 gap-3">
            <div className="h-16 bg-slate-100 dark:bg-slate-900 rounded-xl"></div>
            <div className="h-16 bg-slate-100 dark:bg-slate-900 rounded-xl"></div>
            <div className="h-16 bg-slate-100 dark:bg-slate-900 rounded-xl"></div>
          </div>
        </div>

        <div className="space-y-3">
          <div className="h-4 w-40 bg-slate-200 dark:bg-slate-800 rounded-md"></div>
          <div className="h-24 bg-slate-100 dark:bg-slate-900 rounded-xl"></div>
        </div>

        <div className="space-y-3">
          <div className="h-4 w-32 bg-slate-200 dark:bg-slate-800 rounded-md"></div>
          <div className="h-16 bg-slate-100 dark:bg-slate-900 rounded-xl"></div>
        </div>
      </section>
    );
  }

  // 2. Empty State (No result, not loading)
  if (!result) {
    return (
      <section className="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-900 rounded-2xl p-6 flex flex-col items-center justify-center min-h-[500px] text-center space-y-4 transition-colors">
        <div className="w-16 h-16 rounded-2xl bg-slate-100 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-850 flex items-center justify-center text-slate-450 dark:text-slate-500">
          <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
        </div>
        <div className="space-y-1">
          <h3 className="text-slate-800 dark:text-slate-350 font-bold text-sm">Waiting for Analysis</h3>
          <p className="text-slate-500 dark:text-slate-450 text-xs max-w-sm">
            Enter your caption draft, upload your image asset, and run the audit to receive full brand quality results.
          </p>
        </div>

        {history.length > 0 && (
          <div className="w-full pt-8 border-t border-slate-200 dark:border-slate-900/60 text-left space-y-3">
            <h4 className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Rewrite History</h4>
            <div className="space-y-2">
              {history.map((item) => (
                <article key={item.id} className="bg-slate-50 dark:bg-slate-900/20 border border-slate-200 dark:border-slate-900 rounded-xl p-3.5 space-y-1">
                  <div className="flex items-center justify-between">
                    <strong className="text-xs text-slate-700 dark:text-slate-400 font-bold">{item.modeLabel}</strong>
                    <span className="text-[9px] text-slate-500 dark:text-slate-650">{new Date(item.createdAt).toLocaleTimeString()}</span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-500 line-clamp-2 leading-relaxed">{item.caption}</p>
                </article>
              ))}
            </div>
          </div>
        )}
      </section>
    );
  }

  // 3. Score styling helper
  const isHighRisk = result.cringe_score >= 70;
  const isMediumRisk = result.cringe_score >= 40 && result.cringe_score < 70;
  const scoreColorClass = isHighRisk
    ? "text-rose-650 dark:text-rose-400 bg-rose-50 dark:bg-rose-500/10 border-rose-200 dark:border-rose-500/20"
    : isMediumRisk
    ? "text-amber-650 dark:text-amber-400 bg-amber-50 dark:bg-amber-500/10 border-amber-200 dark:border-amber-500/20"
    : "text-emerald-650 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-500/10 border-emerald-200 dark:border-emerald-500/20";

  return (
    <section className="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-900 rounded-2xl p-6 space-y-6 text-slate-800 dark:text-slate-200 transition-colors">
      {/* Result Header */}
      <header className="flex flex-col sm:flex-row justify-between items-start gap-4 pb-5 border-b border-slate-200 dark:border-slate-900">
        <div className="space-y-2">
          <div className="flex items-center gap-3">
            <h2 className="text-2xl font-black text-slate-850 dark:text-slate-100">
              Score: <span className="text-indigo-600 dark:text-indigo-400">{result.cringe_score}</span>
              <span className="text-slate-400 dark:text-slate-650 text-base font-normal">/100</span>
            </h2>
            <span className={`text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded border ${scoreColorClass}`}>
              {scoreLabel}
            </span>
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-455 font-medium">
            AI Engine: {result.provider} ({result.model})
          </p>
        </div>

        <div className="text-xs text-slate-600 dark:text-slate-400 space-y-0.5 sm:text-right">
          <p className="font-semibold text-slate-700 dark:text-slate-350">
            Workspace: <span className="font-normal text-slate-500 dark:text-slate-400">{result.actor.workspace_id}</span>
          </p>
          <p className="font-semibold text-slate-700 dark:text-slate-350">
            User ID: <span className="font-normal text-slate-500 dark:text-slate-400">{result.actor.user_id}</span>
          </p>
          <p className="text-[10px] text-slate-500 dark:text-slate-500">
            {new Date(result.created_at).toLocaleString()}
          </p>
        </div>
      </header>

      {/* Personalized details */}
      {result.personalization && (
        <div className="bg-slate-50 dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800/80 rounded-xl p-4 space-y-1">
          <div className="flex items-center gap-1.5 text-[10px] font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider">
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
            <span>Workflow Alignment</span>
          </div>
          <p className="text-xs font-bold text-slate-800 dark:text-slate-200">
            {result.personalization.mode_label}
            {result.personalization.secondary_mode_label && (
              <span className="text-slate-500 dark:text-slate-450 font-normal"> + {result.personalization.secondary_mode_label}</span>
            )}
          </p>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed mt-1">
            {result.personalization.scoring_focus}
          </p>
        </div>
      )}

      {/* The Metrics */}
      <div className="space-y-2.5">
        <h3 className="text-xs font-extrabold text-slate-450 dark:text-slate-400 uppercase tracking-wider">Core Parameters</h3>
        <div className="grid grid-cols-3 gap-3">
          <MetricBlock label="Text Fluff" value={result.breakdown.text_fluff} description="Corporate puffery & buzzwords" />
          <MetricBlock label="Visual Clutter" value={result.breakdown.visual_clutter} description="Unnecessary graphic elements" />
          <MetricBlock label="Authenticity Gap" value={result.breakdown.authenticity_gap} description="Mismatch with human communication" />
        </div>
      </div>

      {/* Content Intelligence Sub-Metrics */}
      {result.analysis && (
        <div className="space-y-2.5">
          <h3 className="text-xs font-extrabold text-slate-455 dark:text-slate-400 uppercase tracking-wider">Content Intelligence</h3>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
            <TileMetric label="Visual Align" value={result.analysis.visual_caption_alignment} />
            <TileMetric label="Consistency" value={result.analysis.brand_consistency} />
            <TileMetric label="CTA Impact" value={result.analysis.cta_effectiveness} />
            <TileMetric label="Authentic" value={result.analysis.authenticity_score} />
            <TileMetric label="Engagement" value={result.analysis.engagement_potential} />
          </div>
        </div>
      )}

      {/* Telemetry info */}
      <p className="text-[10px] text-slate-450 dark:text-slate-500 font-semibold italic">
        Asset Optimization Details: {result.image_optimization.width}x{result.image_optimization.height} ·{" "}
        {formatBytes(result.image_optimization.original_bytes)} to {formatBytes(result.image_optimization.optimized_bytes)} ·{" "}
        {result.image_optimization.reduction_pct}% size reduction
      </p>

      {/* The Diagnostic Audit */}
      <div className="space-y-3.5">
        <h3 className="text-xs font-extrabold text-slate-450 dark:text-slate-400 uppercase tracking-wider">The Diagnostic Audit</h3>

        {/* Highlighted Phrases */}
        {result.diagnostic.highlighted_phrases.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {result.diagnostic.highlighted_phrases.map((phrase) => (
              <span className="text-[11px] font-bold text-indigo-650 dark:text-indigo-405 bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-900/30 px-2.5 py-1 rounded-lg" key={phrase}>
                &ldquo;{phrase}&rdquo;
              </span>
            ))}
          </div>
        )}

        {/* Findings lists */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-slate-50 dark:bg-slate-900/30 border border-slate-200 dark:border-slate-850 rounded-xl p-4 space-y-2">
            <h4 className="text-xs font-bold text-slate-805 dark:text-slate-300 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-indigo-505 dark:bg-indigo-400"></span>
              Text Audit
            </h4>
            <ul className="text-xs text-slate-550 dark:text-slate-450 space-y-2 list-disc list-inside leading-relaxed">
              {result.diagnostic.text_findings.length === 0 && <li>No text issues flagged.</li>}
              {result.diagnostic.text_findings.map((finding, idx) => (
                <li key={idx} className="marker:text-slate-400 dark:marker:text-slate-600">{finding}</li>
              ))}
            </ul>
          </div>

          <div className="bg-slate-50 dark:bg-slate-900/30 border border-slate-200 dark:border-slate-850 rounded-xl p-4 space-y-2">
            <h4 className="text-xs font-bold text-slate-805 dark:text-slate-300 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-indigo-505 dark:bg-indigo-400"></span>
              Visual Audit
            </h4>
            <ul className="text-xs text-slate-550 dark:text-slate-455 space-y-2 list-disc list-inside leading-relaxed">
              {result.diagnostic.visual_findings.length === 0 && <li>No visual issues flagged.</li>}
              {result.diagnostic.visual_findings.map((finding, idx) => (
                <li key={idx} className="marker:text-slate-400 dark:marker:text-slate-600">{finding}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Flag breakdown */}
      <div className="space-y-2.5">
        <h3 className="text-xs font-extrabold text-slate-450 dark:text-slate-400 uppercase tracking-wider">Structured Severity Flags</h3>
        <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
          {result.flags.length === 0 ? (
            <p className="text-xs text-slate-500">No flags generated for this post.</p>
          ) : (
            result.flags.map((flag, idx) => {
              const isCrit = flag.severity === "high";
              const isWarn = flag.severity === "medium";
              const flagBadgeColor = isCrit
                ? "bg-rose-50 dark:bg-rose-500/10 text-rose-650 dark:text-rose-400 border-rose-200 dark:border-rose-500/25"
                : isWarn
                ? "bg-amber-50 dark:bg-amber-500/10 text-amber-650 dark:text-amber-400 border-amber-200 dark:border-amber-500/25"
                : "bg-blue-50 dark:bg-blue-500/10 text-blue-650 dark:text-blue-400 border-blue-200 dark:border-blue-500/25";

              return (
                <div key={idx} className="flex gap-3 bg-slate-50/50 dark:bg-slate-900/20 border border-slate-200 dark:border-slate-905 rounded-xl p-3 text-xs leading-relaxed items-start">
                  <span className={`text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded border ${flagBadgeColor} shrink-0`}>
                    {flag.severity}
                  </span>
                  <p className="text-slate-650 dark:text-slate-350">{flag.message}</p>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* AI Recommendations */}
      {result.analysis?.recommendations && result.analysis.recommendations.length > 0 && (
        <div className="space-y-2.5">
          <h3 className="text-xs font-extrabold text-slate-450 dark:text-slate-400 uppercase tracking-wider">Recommendations</h3>
          <ul className="text-xs text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-slate-900/20 border border-slate-200 dark:border-slate-900 rounded-xl p-4 list-none space-y-2.5">
            {result.analysis.recommendations.map((rec, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <span className="text-indigo-600 dark:text-indigo-400 font-bold select-none">→</span>
                <span>{rec}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* The Raw Refactor */}
      <div className="space-y-3 bg-slate-50 dark:bg-slate-900/30 border border-slate-200 dark:border-slate-850 rounded-2xl p-5">
        <h3 className="text-xs font-extrabold text-slate-450 dark:text-slate-400 uppercase tracking-wider">The Raw Refactor</h3>
        <p className="text-sm font-medium text-slate-800 dark:text-slate-200 leading-relaxed bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-900 rounded-xl p-4 whitespace-pre-wrap select-all selection:bg-indigo-500/20">
          {result.rewrite.caption}
        </p>

        <div className="flex flex-wrap items-center justify-between gap-3 text-xs pt-1">
          <div className="text-slate-550 dark:text-slate-450 font-semibold space-x-3">
            <span>Tone: <strong className="text-slate-800 dark:text-slate-300 font-bold">{result.rewrite.tone}</strong></span>
            <span className="text-slate-300 dark:text-slate-700">|</span>
            <span>CTA Strategy: <strong className="text-slate-800 dark:text-slate-300 font-bold">{result.rewrite.cta}</strong></span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onCopyRewrite(result.rewrite.caption)}
              className="text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-550 dark:bg-indigo-600 dark:hover:bg-indigo-500 px-4 py-2 rounded-xl transition-all duration-200 active:scale-95 shadow-md shadow-indigo-600/10"
            >
              {copied ? "Copied" : "Copy Refactor"}
            </button>
            <button
              type="button"
              onClick={onExport}
              className="text-xs font-bold text-slate-650 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-850 border border-slate-200 dark:border-slate-800 px-4 py-2 rounded-xl transition-all duration-200 active:scale-95"
            >
              Export JSON
            </button>
          </div>
        </div>
      </div>

      {/* Historical Logs List */}
      {history.length > 0 && (
        <div className="pt-4 border-t border-slate-200 dark:border-slate-900 space-y-3">
          <h3 className="text-xs font-extrabold text-slate-455 dark:text-slate-400 uppercase tracking-wider">Rewrite History</h3>
          <div className="space-y-2">
            {history.map((item) => (
              <article key={item.id} className="bg-slate-50 dark:bg-slate-900/10 border border-slate-200 dark:border-slate-900 rounded-xl p-3.5 space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <strong className="text-slate-750 dark:text-slate-350 font-bold">{item.modeLabel}</strong>
                  <span className="text-[10px] text-slate-500">{new Date(item.createdAt).toLocaleTimeString()}</span>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-500 leading-relaxed line-clamp-2">{item.caption}</p>
              </article>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}

function MetricBlock({ label, value, description }: { label: string; value: number; description: string }) {
  return (
    <article className="bg-slate-50 dark:bg-slate-900/40 border border-slate-200 dark:border-slate-850 rounded-xl p-3 space-y-1 flex flex-col justify-between">
      <div>
        <h4 className="text-[10px] font-bold text-slate-550 dark:text-slate-400 uppercase tracking-wider">{label}</h4>
        <p className="text-[9px] text-slate-500 dark:text-slate-550 leading-tight mt-0.5">{description}</p>
      </div>
      <p className="text-xl font-black text-slate-800 dark:text-slate-100 mt-2">{value}<span className="text-xs font-semibold text-slate-400 dark:text-slate-500">/100</span></p>
    </article>
  );
}

function TileMetric({ label, value }: { label: string; value: number }) {
  return (
    <article className="bg-slate-50 dark:bg-slate-900/20 border border-slate-200 dark:border-slate-900 rounded-xl p-2 text-center">
      <h4 className="text-[9px] font-bold text-slate-550 dark:text-slate-500 uppercase tracking-wider truncate" title={label}>{label}</h4>
      <p className="text-sm font-extrabold text-slate-750 dark:text-slate-200 mt-1">{value}</p>
    </article>
  );
}
