import { type WorkflowModeId } from "@/lib/workflows";

export type GrowthTemplate = {
  id: string;
  title: string;
  category: "Founder" | "Agency" | "Marketing" | "Professional";
  description: string;
  targetAudience: string;
  caption: string;
  primaryMode: WorkflowModeId;
  intensity: number;
  contextMemory: string;
  useCase: string;
  toneStyle: string;
  imageAsset: string;
};

export const GROWTH_TEMPLATES: GrowthTemplate[] = [
  {
    id: "product-hunt-launch",
    title: "Product Hunt Launch Draft",
    category: "Founder",
    description: "Launch copy for a product announcement, audited to prevent hype inflation and jargon overload.",
    targetAudience: "Early adopters, developers, and tech operators",
    caption: "We are thrilled to announce that our cutting-edge SaaS platform is finally live on Product Hunt! 🚀 Check out our seamless dashboard and disrupt your marketing flow today. Let's scale synergy! ✨ #startup #innovation",
    primaryMode: "startup_pitch",
    intensity: 70,
    contextMemory: "Highlight the actual concrete problem solved. Eliminate buzzwords like 'synergy', 'cutting-edge', 'disrupt'.",
    useCase: "Social Media Content",
    toneStyle: "Persuasive",
    imageAsset: "case_startup_template.jpg"
  },
  {
    id: "seed-round-announcement",
    title: "CEO Funding Announcement",
    category: "Founder",
    description: "LinkedIn update announcing investment, reviewed to emphasize mission and team dedication rather than corporate cliché.",
    targetAudience: "Industry peers, future hires, and investors",
    caption: "I am absolutely humbled, honored, and excited to announce that BlueOrbit has raised a massive $10M seed round from top tier investors. 🚀 Huge thanks to our incredible rockstar team and synergistic partners. We are just getting started! #leadership #visionary",
    primaryMode: "founder_ceo",
    intensity: 80,
    contextMemory: "Shift focus toward team effort and product engineering. Avoid self-praise and predictable 'humbled and honored' phrasing.",
    useCase: "Founder/CEO Communications",
    toneStyle: "Executive",
    imageAsset: "case_linkedin_overdesigned.jpg"
  },
  {
    id: "weekly-product-feature",
    title: "Weekly Product Release Copy",
    category: "Marketing",
    description: "Feature release notes targeting user engagement, edited to remove generic marketing adjectives.",
    targetAudience: "Active product users and trial prospects",
    caption: "Say goodbye to complex spreadsheets! 💡 Our revolutionary new visual analytics tab provides a seamless, best-in-class workflow to unlock data insights in real-time. Try it today!",
    primaryMode: "marketing_copywriter",
    intensity: 60,
    contextMemory: "Explain the action the user takes and the immediate benefit. Do not use 'revolutionary' or 'best-in-class'.",
    useCase: "Marketing Content",
    toneStyle: "Friendly",
    imageAsset: "case_startup_template.jpg"
  },
  {
    id: "b2b-outreach-template",
    title: "B2B LinkedIn Cold Outreach",
    category: "Agency",
    description: "Introduction sequence aiming to establish credibility and request a call, polished to sound authentic and warm.",
    targetAudience: "Decision makers (VP/Director levels)",
    caption: "Quick question: Are you struggling to align your content workflows? We built a game-changing framework that yields 10x output synergy. Let's schedule a 15-minute quick call this week to discuss.",
    primaryMode: "corporate_communication",
    intensity: 65,
    contextMemory: "Be direct and provide value. Avoid pushy sales jargon like '10x output synergy' or 'game-changing'.",
    useCase: "Professional Communication",
    toneStyle: "Casual",
    imageAsset: "case_authentic_clean.jpg"
  }
];

type SavedTemplatesProps = {
  onLoadTemplate: (template: GrowthTemplate) => void;
};

export function SavedTemplates({ onLoadTemplate }: SavedTemplatesProps) {
  return (
    <div className="sentinel-templates space-y-7">
      <div>
        <p className="text-[9px] font-black uppercase tracking-[0.18em] text-[#d66a50]">Collections</p>
        <h2 className="mt-1 text-2xl font-black tracking-[-0.04em] text-[#1b2022] dark:text-white">
          SaaS Content Blueprints & Templates
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-450 mt-1 leading-relaxed">
          Select a pre-designed draft below to load it into the verification editor. These blueprints represent common business and founder scenarios.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {GROWTH_TEMPLATES.map((tpl) => {
          const categoryColors = {
            Founder: "bg-indigo-50 text-indigo-600 dark:bg-indigo-950/40 dark:text-indigo-400 border-indigo-200 dark:border-indigo-900/50",
            Agency: "bg-purple-50 text-purple-600 dark:bg-purple-950/40 dark:text-purple-400 border-purple-200 dark:border-purple-900/50",
            Marketing: "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400 border-emerald-200 dark:border-emerald-900/50",
            Professional: "bg-amber-50 text-amber-600 dark:bg-amber-950/40 dark:text-amber-400 border-amber-200 dark:border-amber-900/50"
          }[tpl.category];

          return (
            <article
              key={tpl.id}
              className="group flex flex-col justify-between gap-4 rounded-[22px] border border-black/[0.07] bg-white p-5 transition-all duration-300 hover:-translate-y-1 hover:border-[#e87559]/40 hover:shadow-[0_16px_38px_rgba(35,42,44,0.07)] dark:border-white/[0.08] dark:bg-white/[0.04]"
            >
              <div className="space-y-2">
                <div className="flex justify-between items-start gap-2">
                  <span className={`px-2 py-0.5 rounded-md text-[9px] font-bold border uppercase tracking-wider ${categoryColors}`}>
                    {tpl.category}
                  </span>
                  <span className="text-[10px] text-slate-400 dark:text-slate-500 font-bold truncate max-w-[150px]">
                    Audience: {tpl.targetAudience}
                  </span>
                </div>
                <h3 className="text-sm font-extrabold text-slate-850 dark:text-slate-250 group-hover:text-[#c65f46] dark:group-hover:text-[#ff9d84] transition-colors">
                  {tpl.title}
                </h3>
                <p className="text-[11px] text-slate-500 dark:text-slate-450 leading-relaxed line-clamp-3">
                  {tpl.description}
                </p>
              </div>

              <button
                type="button"
                onClick={() => onLoadTemplate(tpl)}
                  className="flex h-10 w-full items-center justify-center gap-1.5 rounded-full border border-black/[0.08] bg-[#f2f1ed] text-xs font-bold text-[#2a3032] transition-all duration-200 hover:border-[#182126] hover:bg-[#182126] hover:text-white dark:border-white/10 dark:bg-white/[0.05] dark:text-white/70 dark:hover:bg-white dark:hover:text-[#182126]"
              >
                Load Blueprint
                <svg className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                </svg>
              </button>
            </article>
          );
        })}
      </div>
    </div>
  );
}
