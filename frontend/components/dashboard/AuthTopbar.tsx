import { clearGoogleSession, type GoogleSession } from "@/lib/session";

type AuthTopbarProps = {
  session: GoogleSession | null;
  onSignedOut: () => void;
};

export function AuthTopbar({ session, onSignedOut }: AuthTopbarProps) {
  return (
    <header className="w-full bg-slate-950 border-b border-slate-800/80 px-6 py-4 flex items-center justify-between z-10 shrink-0">
      <div className="flex items-center gap-3">
        {/* Shield Logo Icon */}
        <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-orange-500 to-amber-400 flex items-center justify-center shadow-lg shadow-orange-500/20">
          <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
          </svg>
        </div>
        <div>
          <h1 className="text-lg font-bold bg-gradient-to-r from-slate-100 to-slate-300 bg-clip-text text-transparent tracking-tight">
            Brand Sentinel
          </h1>
          <p className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider -mt-1">
            Multimodal QA Engine
          </p>
        </div>
      </div>

      <div className="flex items-center gap-4">
        {session && (
          <div className="flex items-center gap-3 text-right">
            <div className="hidden sm:block">
              <p className="text-xs font-semibold text-slate-200">{session.name}</p>
              <p className="text-[10px] text-slate-400 font-medium">{session.email}</p>
            </div>
            {session.picture ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={session.picture}
                alt={session.name}
                className="w-8 h-8 rounded-full border border-slate-700 object-cover"
              />
            ) : (
              <div className="w-8 h-8 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-xs font-bold text-slate-300 uppercase">
                {session.name.charAt(0)}
              </div>
            )}
          </div>
        )}

        <button
          type="button"
          onClick={() => {
            clearGoogleSession();
            onSignedOut();
          }}
          className="text-xs font-semibold text-slate-400 hover:text-slate-200 bg-slate-900 hover:bg-slate-850 px-3.5 py-2 rounded-lg border border-slate-800 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-slate-800 focus:ring-offset-2 focus:ring-offset-slate-950"
        >
          Sign out
        </button>
      </div>
    </header>
  );
}
