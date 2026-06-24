import { WORKFLOW_MODES, type WorkflowModeId, type WorkflowSettings } from "@/lib/workflows";

type NotificationPrefs = {
  audioFeedback: boolean;
  toastNotifications: boolean;
};

type SettingsDrawerProps = {
  isOpen: boolean;
  onClose: () => void;
  theme: "light" | "dark";
  onThemeChange: (theme: "light" | "dark") => void;
  fontSize: "small" | "medium" | "large";
  onFontSizeChange: (size: "small" | "medium" | "large") => void;
  density: "compact" | "cozy" | "spacious";
  onDensityChange: (density: "compact" | "cozy" | "spacious") => void;
  workspaceId: string;
  onWorkspaceIdChange: (id: string) => void;
  userId: string;
  onUserIdChange: (id: string) => void;
  demoToken: string;
  onDemoTokenChange: (token: string) => void;
  workflowSettings: WorkflowSettings;
  onWorkflowSettingsChange: (settings: WorkflowSettings) => void;
  notificationPrefs: NotificationPrefs;
  onNotificationPrefsChange: (prefs: NotificationPrefs) => void;
};

export function SettingsDrawer({
  isOpen,
  onClose,
  theme,
  onThemeChange,
  fontSize,
  onFontSizeChange,
  density,
  onDensityChange,
  workspaceId,
  onWorkspaceIdChange,
  userId,
  onUserIdChange,
  demoToken,
  onDemoTokenChange,
  workflowSettings,
  onWorkflowSettingsChange,
  notificationPrefs,
  onNotificationPrefsChange
}: SettingsDrawerProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end p-2 sm:p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-[#303638]/25 backdrop-blur-md"
        onClick={onClose}
      />

      {/* Drawer Container */}
      <div className="sentinel-settings relative z-10 flex h-full w-full max-w-md flex-col justify-between overflow-hidden rounded-[28px] border border-white/70 bg-[#f8f8f6] text-[#202527] shadow-[0_30px_90px_rgba(31,37,39,0.2)] dark:border-white/10 dark:bg-[#121719] dark:text-white/80">
        
        {/* Header */}
        <div className="flex items-center justify-between border-b border-black/[0.06] p-6 dark:border-white/[0.07]">
          <div>
            <p className="text-[9px] font-black uppercase tracking-[0.18em] text-[#d66a50]">Workspace</p>
            <h3 className="mt-1 text-lg font-black tracking-[-0.03em]">Preferences & Setup</h3>
            <p className="text-[11px] text-slate-500 dark:text-slate-450 mt-0.5">
              Personalize Sentinel visual themes and workspace properties.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close settings"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-black/[0.08] bg-white text-black/45 transition-colors hover:bg-[#f1f1ee] dark:border-white/10 dark:bg-white/[0.05] dark:text-white/50 dark:hover:bg-white/10"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          
          {/* Section: Appearance */}
          <div className="space-y-4">
            <h4 className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider">
              Visual Style (Appearance)
            </h4>
            
            {/* Theme Selector */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-650 dark:text-slate-400">
                Interface Color Mode
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => onThemeChange("light")}
                  className={`py-2 rounded-xl text-xs font-semibold border flex items-center justify-center gap-2 transition-all ${
                    theme === "light"
                      ? "bg-slate-100 dark:bg-slate-900 border-indigo-500 text-indigo-600 dark:text-indigo-400 font-bold"
                      : "border-slate-200 dark:border-slate-850 text-slate-500 hover:text-slate-800 dark:hover:text-slate-300"
                  }`}
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364-6.364l-.707.707M6.343 17.657l-.707.707m0-12.728l.707.707m12.728 12.728l.707.707M12 8a4 4 0 100 8 4 4 0 000-8z" />
                  </svg>
                  Light Mode
                </button>
                <button
                  type="button"
                  onClick={() => onThemeChange("dark")}
                  className={`py-2 rounded-xl text-xs font-semibold border flex items-center justify-center gap-2 transition-all ${
                    theme === "dark"
                      ? "bg-slate-100 dark:bg-slate-900 border-indigo-500 text-indigo-650 dark:text-indigo-400 font-bold"
                      : "border-slate-200 dark:border-slate-850 text-slate-500 hover:text-slate-800 dark:hover:text-slate-300"
                  }`}
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
                  </svg>
                  Dark Mode
                </button>
              </div>
            </div>

            {/* Font Size controls */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-650 dark:text-slate-400">
                Text Scale
              </label>
              <div className="grid grid-cols-3 gap-2">
                {(["small", "medium", "large"] as const).map((size) => (
                  <button
                    key={size}
                    type="button"
                    onClick={() => onFontSizeChange(size)}
                    className={`py-2 rounded-xl text-xs font-semibold border capitalize transition-all ${
                      fontSize === size
                        ? "bg-slate-100 dark:bg-slate-900 border-indigo-500 text-indigo-600 dark:text-indigo-400 font-bold"
                        : "border-slate-200 dark:border-slate-850 text-slate-500 hover:text-slate-800 dark:hover:text-slate-300"
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>

            {/* Interface density controls */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-650 dark:text-slate-400">
                Layout Density
              </label>
              <div className="grid grid-cols-3 gap-2">
                {(["compact", "cozy", "spacious"] as const).map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => onDensityChange(d)}
                    className={`py-2 rounded-xl text-xs font-semibold border capitalize transition-all ${
                      density === d
                        ? "bg-slate-100 dark:bg-slate-900 border-indigo-500 text-indigo-650 dark:text-indigo-400 font-bold"
                        : "border-slate-200 dark:border-slate-850 text-slate-500 hover:text-slate-800 dark:hover:text-slate-300"
                    }`}
                  >
                    {d}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Section: Defaults & Workflows */}
          <div className="space-y-4 border-t border-slate-200 dark:border-slate-900 pt-5">
            <h4 className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider">
              Default Audit Settings
            </h4>

            {/* Primary mode default */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-slate-650 dark:text-slate-400" htmlFor="defaultPrimary">
                Default Primary Mode
              </label>
              <select
                id="defaultPrimary"
                value={workflowSettings.primaryMode}
                onChange={(e) =>
                  onWorkflowSettingsChange({
                    ...workflowSettings,
                    primaryMode: e.target.value as WorkflowModeId
                  })
                }
                className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-850 text-slate-800 dark:text-slate-200 rounded-xl px-3 py-2 text-xs outline-none focus:border-indigo-500"
              >
                {WORKFLOW_MODES.map((mode) => (
                  <option key={mode.id} value={mode.id}>
                    {mode.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Default intensity */}
            <div className="flex flex-col gap-2">
              <div className="flex justify-between items-center">
                <label className="text-xs font-semibold text-slate-650 dark:text-slate-400" htmlFor="defaultIntensity">
                  Default Tone Intensity
                </label>
                <span className="text-[11px] font-bold text-[#c75e46] dark:text-[#ff9d84]">
                  {workflowSettings.intensity}%
                </span>
              </div>
              <input
                id="defaultIntensity"
                type="range"
                min="0"
                max="100"
                value={workflowSettings.intensity}
                onChange={(e) =>
                  onWorkflowSettingsChange({
                    ...workflowSettings,
                    intensity: parseInt(e.target.value, 10)
                  })
                }
                className="w-full accent-indigo-600 dark:accent-indigo-450 bg-slate-200 dark:bg-slate-800 h-1.5 rounded-lg cursor-pointer"
              />
            </div>
          </div>

          {/* Section: Credentials */}
          <div className="space-y-4 border-t border-slate-200 dark:border-slate-900 pt-5">
            <h4 className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider">
              Workspace Credentials
            </h4>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-slate-650 dark:text-slate-400" htmlFor="settingsWorkspaceId">
                Workspace ID
              </label>
              <input
                id="settingsWorkspaceId"
                type="text"
                value={workspaceId}
                onChange={(e) => onWorkspaceIdChange(e.target.value)}
                placeholder="ws_demo_alpha"
                className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-850 text-slate-800 dark:text-slate-200 rounded-xl px-3.5 py-2.5 text-xs outline-none focus:border-indigo-500"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-slate-650 dark:text-slate-400" htmlFor="settingsUserId">
                User ID Reference
              </label>
              <input
                id="settingsUserId"
                type="text"
                value={userId}
                onChange={(e) => onUserIdChange(e.target.value)}
                placeholder="user_reference_001"
                className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-850 text-slate-800 dark:text-slate-200 rounded-xl px-3.5 py-2.5 text-xs outline-none focus:border-indigo-500"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-slate-650 dark:text-slate-400" htmlFor="settingsDemoToken">
                Access Token
              </label>
              <input
                id="settingsDemoToken"
                type="text"
                value={demoToken}
                onChange={(e) => onDemoTokenChange(e.target.value)}
                placeholder="Verification access key..."
                className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-850 text-slate-800 dark:text-slate-200 rounded-xl px-3.5 py-2.5 text-xs outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          {/* Section: Notification Prefs */}
          <div className="space-y-4 border-t border-slate-200 dark:border-slate-900 pt-5">
            <h4 className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider">
              Alerts & Notifications
            </h4>
            <div className="space-y-3">
              <label className="flex items-center gap-3 cursor-pointer text-xs font-semibold text-slate-650 dark:text-slate-350">
                <input
                  type="checkbox"
                  checked={notificationPrefs.audioFeedback}
                  onChange={(e) =>
                    onNotificationPrefsChange({
                      ...notificationPrefs,
                      audioFeedback: e.target.checked
                    })
                  }
                  className="rounded text-indigo-600 focus:ring-indigo-500 border-slate-300 dark:border-slate-800 w-4 h-4 bg-slate-50 dark:bg-slate-900"
                />
                Play Auditory Verification Indicators
              </label>
              <label className="flex items-center gap-3 cursor-pointer text-xs font-semibold text-slate-650 dark:text-slate-350">
                <input
                  type="checkbox"
                  checked={notificationPrefs.toastNotifications}
                  onChange={(e) =>
                    onNotificationPrefsChange({
                      ...notificationPrefs,
                      toastNotifications: e.target.checked
                    })
                  }
                  className="rounded text-indigo-600 focus:ring-indigo-500 border-slate-300 dark:border-slate-800 w-4 h-4 bg-slate-50 dark:bg-slate-900"
                />
                Show In-App Toast Status Popups
              </label>
            </div>
          </div>

          {/* Scalable Accoridon Section: Enterprise webhooks placeholder */}
          <div className="border-t border-slate-200 dark:border-slate-900 pt-5">
            <details className="group border border-slate-200 dark:border-slate-850 rounded-xl overflow-hidden">
              <summary className="flex justify-between items-center p-3 text-xs font-bold text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-900/50 cursor-pointer select-none">
                <span>Developer Settings (Webhooks / API)</span>
                <span className="text-[9px] bg-slate-200 dark:bg-slate-800 text-slate-650 dark:text-slate-350 px-1.5 py-0.5 rounded uppercase font-extrabold tracking-wider scale-90">
                  Enterprise
                </span>
              </summary>
              <div className="p-3 border-t border-slate-200 dark:border-slate-900 space-y-2 bg-slate-50/20 dark:bg-slate-900/10">
                <p className="text-[10px] text-slate-450 dark:text-slate-500 leading-relaxed">
                  Enterprise plans enable integration of Sentinel triggers directly into Slack, Slackbot Slack apps, Webflow, and custom social schedulers.
                </p>
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-bold text-slate-400">Webhook URL</label>
                  <input
                    type="text"
                    disabled
                    placeholder="https://api.yourbrand.com/v1/sentinel-webhook"
                    className="w-full bg-slate-100 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-900 rounded-lg px-2.5 py-1.5 text-[10px] cursor-not-allowed outline-none"
                  />
                </div>
              </div>
            </details>
          </div>

        </div>

        {/* Footer */}
        <div className="flex shrink-0 items-center justify-end gap-3 border-t border-black/[0.06] bg-[#f2f1ed] p-5 dark:border-white/[0.07] dark:bg-white/[0.03]">
          <button
            type="button"
            onClick={onClose}
            className="rounded-full bg-[#182126] px-5 py-2.5 text-xs font-bold text-white transition-colors hover:bg-[#29353b]"
          >
            Close Settings
          </button>
        </div>

      </div>
    </div>
  );
}
