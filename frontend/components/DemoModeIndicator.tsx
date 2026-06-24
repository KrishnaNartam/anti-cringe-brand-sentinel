const DEMO_NOTICE =
  "This application is a showcase version using simulated data and workflows. A production version with real authentication, database integration, AI services, and billing is planned.";

type DemoModeIndicatorProps = {
  variant?: "badge" | "notice";
  className?: string;
};

export function DemoModeIndicator({
  variant = "badge",
  className = ""
}: DemoModeIndicatorProps) {
  if (process.env.NEXT_PUBLIC_DEMO_MODE === "false") {
    return null;
  }

  if (variant === "notice") {
    return (
      <aside
        className={`rounded-[16px] border border-[#e87559]/20 bg-[#fff4ef] px-4 py-3 text-left dark:border-[#ff8b70]/20 dark:bg-[#ff8b70]/[0.08] ${className}`}
        aria-label="Demo mode notice"
      >
        <p className="text-[9px] font-black uppercase tracking-[0.16em] text-[#b6533c]">
          Demo Mode
        </p>
        <p className="mt-1 text-[9px] leading-4 text-[#68453c] dark:text-[#f2c2b6]">
          {DEMO_NOTICE}
        </p>
      </aside>
    );
  }

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border border-[#e87559]/25 bg-[#fff0ea] px-2.5 py-1 text-[8px] font-black uppercase tracking-[0.14em] text-[#a94e38] dark:border-[#ff8b70]/25 dark:bg-[#ff8b70]/10 dark:text-[#ffad99] ${className}`}
      title="Showcase environment using simulated data and workflows"
    >
      <span className="h-1.5 w-1.5 rounded-full bg-[#e87559]" aria-hidden="true" />
      Demo Mode
    </span>
  );
}
