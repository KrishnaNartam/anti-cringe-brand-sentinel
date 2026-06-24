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
  const navItemClass = (active: boolean) =>
    `w-full flex items-center gap-3 rounded-full px-3 py-2.5 text-left text-[11px] font-bold transition-colors ${
      active
        ? "bg-white text-[#141819] shadow-[0_6px_18px_rgba(28,34,36,0.06)] dark:bg-white/10 dark:text-white"
        : "text-black/45 hover:bg-white/60 hover:text-black/75 dark:text-white/45 dark:hover:bg-white/[0.06] dark:hover:text-white/75"
    }`;

  return (
    <aside className="hidden md:flex w-[210px] xl:w-[226px] h-full bg-[#f0f1ef] dark:bg-[#101416] border-r border-black/[0.06] dark:border-white/[0.07] flex-col justify-between p-4 shrink-0">
      <div>
        <div className="flex items-center gap-2.5 px-2 py-2">
          <div className="grid h-7 w-7 grid-cols-2 gap-[2px] rounded-full bg-[#182126] p-[5px] shadow-sm" aria-hidden="true">
            <span className="rounded-full bg-white" />
            <span className="rounded-full bg-[#ff8a6f]" />
            <span className="rounded-full bg-[#f3d5ca]" />
            <span className="rounded-full bg-white" />
          </div>
          <div>
            <p className="text-[13px] font-black tracking-[-0.03em] text-[#171b1d] dark:text-white">UNCRINGE</p>
            <p className="text-[8px] font-bold uppercase tracking-[0.2em] text-black/35 dark:text-white/35">Brand sentinel</p>
          </div>
        </div>

        <nav aria-label="Main navigation" className="mt-6 space-y-1">
          <button type="button" onClick={() => onTabChange("console")} className={navItemClass(activeTab === "console")}>
            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="m4 10 8-6 8 6v9a1 1 0 0 1-1 1h-5v-6h-4v6H5a1 1 0 0 1-1-1v-9Z" />
            </svg>
            Home
          </button>
          <button type="button" onClick={() => onTabChange("templates")} className={navItemClass(activeTab === "templates")}>
            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 4h14v16H5zM8 8h8M8 12h5" />
            </svg>
            Templates
          </button>
          <button type="button" onClick={() => onTabChange("console")} className={navItemClass(false)}>
            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16v12H4zM8 3v3M16 3v3M8 10h8" />
            </svg>
            Collections
          </button>
          <button type="button" onClick={onOpenSettings} className={navItemClass(false)}>
            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 15.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Z" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M19.4 15a1.7 1.7 0 0 0 .34 1.88l.06.06-2.83 2.83-.06-.06a1.7 1.7 0 0 0-1.88-.34 1.7 1.7 0 0 0-1.03 1.56V21h-4v-.08A1.7 1.7 0 0 0 8.96 19.4a1.7 1.7 0 0 0-1.88.34l-.06.06-2.83-2.83.06-.06A1.7 1.7 0 0 0 4.6 15 1.7 1.7 0 0 0 3.08 14H3v-4h.08A1.7 1.7 0 0 0 4.6 8.96a1.7 1.7 0 0 0-.34-1.88l-.06-.06 2.83-2.83.06.06A1.7 1.7 0 0 0 8.96 4.6 1.7 1.7 0 0 0 10 3.08V3h4v.08a1.7 1.7 0 0 0 1.03 1.56 1.7 1.7 0 0 0 1.88-.34l.06-.06 2.83 2.83-.06.06A1.7 1.7 0 0 0 19.4 9c.14.5.53.9 1.04 1H21v4h-.56c-.51.1-.9.5-1.04 1Z" />
            </svg>
            Settings
          </button>
        </nav>

        <div className="mt-8">
          <div className="flex items-center justify-between px-2">
            <p className="text-[10px] font-black text-[#222729] dark:text-white/80">AI tools</p>
            <span className="text-black/35 dark:text-white/35" aria-hidden="true">⌃</span>
          </div>
          <div className="mt-2 space-y-1">
            <button type="button" onClick={() => onTabChange("console")} className={navItemClass(false)}>
              <span className="text-sm" aria-hidden="true">✦</span> Authenticity audit
            </button>
            <button type="button" onClick={() => onTabChange("templates")} className={navItemClass(false)}>
              <span className="text-sm" aria-hidden="true">⌁</span> Prompt assist
            </button>
          </div>
        </div>
      </div>

      <div className="rounded-[20px] border border-white/70 bg-[#d7dde0] p-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.7)] dark:border-white/10 dark:bg-white/[0.07]">
        {session && (
          <div className="flex items-center gap-2.5">
            {session.picture ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={session.picture} alt={session.name} className="h-8 w-8 rounded-full border-2 border-white object-cover" />
            ) : (
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#ffb49f] text-xs font-black text-[#612f24]">
                {session.name.charAt(0)}
              </div>
            )}
            <div className="min-w-0 flex-1">
              <p className="truncate text-[11px] font-black text-[#202527] dark:text-white">{session.name}</p>
              <p className="truncate text-[9px] text-black/40 dark:text-white/40">{session.email}</p>
            </div>
            <span className="h-2 w-2 rounded-full border border-white bg-[#71c58c]" title="Online" />
          </div>
        )}
        <button
          type="button"
          onClick={() => {
            clearGoogleSession();
            onSignedOut();
          }}
          className="mt-3 w-full rounded-full border border-white/80 bg-white/55 px-3 py-2 text-[10px] font-black text-[#303638] transition-colors hover:bg-white dark:border-white/10 dark:bg-white/[0.06] dark:text-white/70 dark:hover:bg-white/10"
        >
          Sign out
        </button>
      </div>
    </aside>
  );
}
