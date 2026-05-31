import { clearGoogleSession, type GoogleSession } from "@/lib/session";

type SidebarNavProps = {
  activeTab: "console" | "templates";
  onTabChange: (tab: "console" | "templates") => void;
  onOpenSettings: () => void;
  session: GoogleSession | null;
  onSignedOut: () => void;
};

export function SidebarNav({
  activeTab,
  onTabChange,
  onOpenSettings,
  session,
  onSignedOut
}: SidebarNavProps) {
  return (
    <aside className="w-64 h-full bg-slate-900/60 dark:bg-slate-950/80 border-r border-slate-200 dark:border-slate-900 flex flex-col justify-between p-4 shrink-0 transition-colors duration-200">
      <div className="space-y-6">
        {/* Brand Header */}
        <div className="flex items-center gap-3 px-2 py-1.5">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-indigo-500 to-violet-500 flex items-center justify-center shadow-md shadow-indigo-500/10">
            <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
            </svg>
          </div>
          <div>
            <h2 className="text-sm font-extrabold text-slate-800 dark:text-slate-200 tracking-tight leading-none">
              Brand Sentinel
            </h2>
            <span className="text-[9px] text-slate-500 dark:text-slate-450 font-bold uppercase tracking-wider">
              Verification Suite
            </span>
          </div>
        </div>

        {/* Navigation Items */}
        <nav className="space-y-1">
          <button
            type="button"
            onClick={() => onTabChange("console")}
            className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all duration-150 ${
              activeTab === "console"
                ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/10"
                : "text-slate-650 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-slate-200/50 dark:hover:bg-slate-900"
            }`}
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
            Audit Console
          </button>

          <button
            type="button"
            onClick={() => onTabChange("templates")}
            className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all duration-150 ${
              activeTab === "templates"
                ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/10"
                : "text-slate-650 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-slate-200/50 dark:hover:bg-slate-900"
            }`}
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7v8a2 2 0 002 2h6M8 7V5a2 2 0 012-2h4.586a1 1 0 01.707.293l4.414 4.414a1 1 0 01.293.707V15a2 2 0 01-2 2h-2M8 7H6a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2v-2" />
            </svg>
            Templates & Drafts
          </button>

          <button
            type="button"
            onClick={onOpenSettings}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-slate-650 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-slate-200/50 dark:hover:bg-slate-900 transition-all duration-150"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            Settings
          </button>
        </nav>
      </div>

      {/* User profile card & Sign out */}
      <div className="border-t border-slate-200 dark:border-slate-900 pt-4 space-y-3">
        {session && (
          <div className="flex items-center gap-3 px-2">
            {session.picture ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={session.picture}
                alt={session.name}
                className="w-8 h-8 rounded-full border border-slate-200 dark:border-slate-800 object-cover"
              />
            ) : (
              <div className="w-8 h-8 rounded-full bg-slate-200 dark:bg-slate-800 border border-slate-350 dark:border-slate-700 flex items-center justify-center text-xs font-bold text-slate-650 dark:text-slate-300 uppercase">
                {session.name.charAt(0)}
              </div>
            )}
            <div className="overflow-hidden">
              <p className="text-[11px] font-bold text-slate-800 dark:text-slate-200 truncate leading-none">
                {session.name}
              </p>
              <p className="text-[9px] text-slate-550 dark:text-slate-450 font-medium truncate mt-0.5">
                {session.email}
              </p>
            </div>
          </div>
        )}

        <button
          type="button"
          onClick={() => {
            clearGoogleSession();
            onSignedOut();
          }}
          className="w-full flex items-center justify-center gap-1.5 text-[10px] font-bold text-slate-650 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200 bg-slate-200/50 dark:bg-slate-900 hover:bg-slate-200 dark:hover:bg-slate-850 py-2 rounded-xl transition-all duration-150"
        >
          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
          </svg>
          Sign out
        </button>
      </div>
    </aside>
  );
}
