"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useMemo, useState } from "react";

import { ResultsPanel } from "@/components/dashboard/ResultsPanel";
import { UploadPreview, type CompressionInfo } from "@/components/dashboard/UploadPreview";
import {
  WorkflowControls,
  type SavedWorkflowPreset
} from "@/components/dashboard/WorkflowControls";
import { SidebarNav } from "@/components/dashboard/SidebarNav";
import { SettingsDrawer } from "@/components/dashboard/SettingsDrawer";
import { SavedTemplates, type GrowthTemplate } from "@/components/dashboard/SavedTemplates";

import type { AuditResponse, RewriteHistoryItem } from "@/lib/audit";
import { getGoogleSession, type GoogleSession } from "@/lib/session";
import {
  DEFAULT_WORKFLOW_SETTINGS,
  WORKFLOW_PRESETS_STORAGE_KEY,
  WORKFLOW_STORAGE_KEY,
  getWorkflowMode,
  isWorkflowModeId,
  type WorkflowSettings
} from "@/lib/workflows";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8000";
const MAX_IMAGE_SIDE = 800;
const JPEG_QUALITY = 0.7;
const HISTORY_STORAGE_KEY = "acs_rewrite_history";
const STARTER_CAPTION =
  "We are excited to announce our revolutionary platform. It's seamless, robust, and best-in-class for scaling impact. Let us help you disrupt your industry today!";

type NotificationPrefs = {
  audioFeedback: boolean;
  toastNotifications: boolean;
};

export default function DashboardPage() {
  const router = useRouter();
  const [caption, setCaption] = useState(STARTER_CAPTION);
  
  // Account details
  const [workspaceId, setWorkspaceId] = useState("ws_saas_default");
  const [userId, setUserId] = useState("saas_user");
  const [demoToken, setDemoToken] = useState("");
  
  // Local Settings states
  const [theme, setTheme] = useState<"light" | "dark">("dark");
  const [fontSize, setFontSize] = useState<"small" | "medium" | "large">("medium");
  const [density, setDensity] = useState<"compact" | "cozy" | "spacious">("cozy");
  const [notificationPrefs, setNotificationPrefs] = useState<NotificationPrefs>({
    audioFeedback: true,
    toastNotifications: true
  });
  
  // Navigation states
  const [activeTab, setActiveTab] = useState<"console" | "templates">("console");
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [authFeedback, setAuthFeedback] = useState("");
  
  // Upload and results states
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [compressionInfo, setCompressionInfo] = useState<CompressionInfo | null>(null);
  const [result, setResult] = useState<AuditResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const [authReady, setAuthReady] = useState(false);
  const [session, setSession] = useState<GoogleSession | null>(null);
  const [workflowSettings, setWorkflowSettings] = useState<WorkflowSettings>(DEFAULT_WORKFLOW_SETTINGS);
  const [workflowPresets, setWorkflowPresets] = useState<SavedWorkflowPreset[]>([]);
  const [rewriteHistory, setRewriteHistory] = useState<RewriteHistoryItem[]>([]);

  const scoreLabel = useMemo(() => {
    if (!result) return "";
    if (result.cringe_score >= 70) return "High risk";
    if (result.cringe_score >= 40) return "Medium risk";
    return "Low risk";
  }, [result]);

  const activeWorkflowLabel = useMemo(
    () => getWorkflowMode(workflowSettings.primaryMode).label,
    [workflowSettings.primaryMode]
  );

  // 1. Initial Account Profile loading on mount
  useEffect(() => {
    const activeSession = getGoogleSession();
    if (!activeSession) {
      router.replace("/");
      return;
    }
    setSession(activeSession);
    
    // Read accounts database
    const email = activeSession.email;
    const accountsRaw = window.localStorage.getItem("acs_accounts") || "{}";
    const accounts = JSON.parse(accountsRaw);
    const account = accounts[email];
    
    if (account) {
      // Load saved preferences
      setWorkspaceId(account.workspaceId || `ws_${email.split('@')[0]}`);
      setUserId(account.userId || email.split('@')[0]);
      setDemoToken(account.demoToken || "");
      setTheme(account.theme || "dark");
      setFontSize(account.fontSize || "medium");
      setDensity(account.density || "cozy");
      
      if (account.workflowSettings) {
        setWorkflowSettings(account.workflowSettings);
      }
      if (account.workflowPresets) {
        setWorkflowPresets(account.workflowPresets);
      }
      if (account.rewriteHistory) {
        setRewriteHistory(account.rewriteHistory);
      }
      if (account.notificationPrefs) {
        setNotificationPrefs(account.notificationPrefs);
      }
      
      // Update HTML theme class
      document.documentElement.classList.toggle("dark", account.theme === "dark");
    } else {
      // Fallback workspace creation
      const fallbackWorkspace = `ws_${activeSession.name.toLowerCase().replace(/[^a-z0-9]/g, '_')}_55`;
      setWorkspaceId(fallbackWorkspace);
      setUserId(email.split('@')[0]);
    }
    
    // Check for login/onboarding toast feedback
    const feedback = window.localStorage.getItem("acs_auth_feedback");
    if (feedback) {
      setAuthFeedback(feedback);
      window.localStorage.removeItem("acs_auth_feedback");
      setTimeout(() => setAuthFeedback(""), 4000);
    }

    setAuthReady(true);
  }, [router]);

  // Clean up URL object on unmount
  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  // Helper to save current user profile modifications
  const saveAccountProfile = (updates: Record<string, any>) => {
    if (!session) return;
    const email = session.email;
    const accountsRaw = window.localStorage.getItem("acs_accounts") || "{}";
    const accounts = JSON.parse(accountsRaw);
    const currentAccount = accounts[email] || {};
    
    accounts[email] = {
      ...currentAccount,
      email,
      name: session.name,
      picture: session.picture,
      workspaceId,
      userId,
      demoToken,
      theme,
      fontSize,
      density,
      workflowSettings,
      workflowPresets,
      rewriteHistory,
      notificationPrefs,
      ...updates
    };
    
    window.localStorage.setItem("acs_accounts", JSON.stringify(accounts));
  };

  const handleThemeChange = (newTheme: "light" | "dark") => {
    setTheme(newTheme);
    document.documentElement.classList.toggle("dark", newTheme === "dark");
    saveAccountProfile({ theme: newTheme });
  };

  const handleFontSizeChange = (newSize: "small" | "medium" | "large") => {
    setFontSize(newSize);
    saveAccountProfile({ fontSize: newSize });
  };

  const handleDensityChange = (newDensity: "compact" | "cozy" | "spacious") => {
    setDensity(newDensity);
    saveAccountProfile({ density: newDensity });
  };

  const handleWorkspaceChange = (id: string) => {
    setWorkspaceId(id);
    saveAccountProfile({ workspaceId: id });
  };

  const handleUserChange = (id: string) => {
    setUserId(id);
    saveAccountProfile({ userId: id });
  };

  const handleTokenChange = (token: string) => {
    setDemoToken(token);
    saveAccountProfile({ demoToken: token });
  };

  const handleWorkflowSettingsChange = (settings: WorkflowSettings) => {
    setWorkflowSettings(settings);
    saveAccountProfile({ workflowSettings: settings });
  };

  const handleNotificationPrefsChange = (prefs: NotificationPrefs) => {
    setNotificationPrefs(prefs);
    saveAccountProfile({ notificationPrefs: prefs });
  };

  // Image Compress flow
  async function onFileSelected(file: File) {
    if (!file.type.startsWith("image/")) {
      setError("Please upload an image file.");
      return;
    }
    setError("");
    try {
      const compressed = await compressImage(file);
      setImageFile(compressed);
      setPreviewUrl((currentUrl) => {
        if (currentUrl) {
          URL.revokeObjectURL(currentUrl);
        }
        return URL.createObjectURL(compressed);
      });
      setCompressionInfo({ beforeBytes: file.size, afterBytes: compressed.size });
    } catch {
      setError("Image optimization failed.");
    }
  }

  // Load template blueprint function
  const handleLoadTemplate = async (template: GrowthTemplate) => {
    setCaption(template.caption);
    
    // Set workflow parameters
    const nextSettings: WorkflowSettings = {
      primaryMode: template.primaryMode,
      secondaryMode: "none",
      intensity: template.intensity,
      contextMemory: template.contextMemory,
      useCase: template.useCase,
      toneStyle: template.toneStyle
    };
    setWorkflowSettings(nextSettings);
    saveAccountProfile({ workflowSettings: nextSettings });

    // Load template asset
    try {
      setLoading(true);
      const response = await fetch(`${API_BASE_URL}/demo/assets/${template.imageAsset}`);
      if (response.ok) {
        const blob = await response.blob();
        const file = new File([blob], template.imageAsset, { type: blob.type || "image/jpeg" });
        await onFileSelected(file);
      }
      
      // Auto toggle to Console panel and play a subtle success indication
      setActiveTab("console");
      if (notificationPrefs.audioFeedback) {
        playTone(600, "sine", 0.08);
      }
    } catch {
      // Offline fallback
    } finally {
      setLoading(false);
    }
  };

  // Submit Audit flow
  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (!caption.trim() || !imageFile) {
      setError("Caption and image asset are required to perform audit.");
      return;
    }

    setLoading(true);
    setError("");
    setCopied(false);
    setResult(null);

    const formData = new FormData();
    formData.append("caption", caption.trim());
    formData.append("image", imageFile);
    formData.append("workspace_id", workspaceId.trim());
    formData.append("user_id", userId.trim());
    formData.append("workflow_mode", workflowSettings.primaryMode);
    formData.append("tone_intensity", String(workflowSettings.intensity));
    
    if (workflowSettings.secondaryMode !== "none") {
      formData.append("secondary_workflow_mode", workflowSettings.secondaryMode);
    }
    if (workflowSettings.contextMemory.trim()) {
      formData.append("context_memory", workflowSettings.contextMemory.trim());
    }
    if (workflowSettings.useCase.trim()) {
      formData.append("use_case", workflowSettings.useCase.trim());
    }
    if (workflowSettings.toneStyle.trim()) {
      formData.append("tone_profile", workflowSettings.toneStyle.trim());
    }

    try {
      const headers: Record<string, string> = {};
      if (demoToken.trim()) {
        headers["X-Demo-Token"] = demoToken.trim();
      }
      const response = await fetch(`${API_BASE_URL}/audit`, {
        method: "POST",
        headers,
        body: formData
      });

      if (!response.ok) {
        const payload = await response.json().catch(() => null);
        let errorMessage = "Audit failed.";
        
        if (payload && payload.detail) {
          // If FastAPI returns structured field error entries array
          if (Array.isArray(payload.detail)) {
            errorMessage = payload.detail
              .map((err: any) => `${err.loc.join(".")}: ${err.msg}`)
              .join(" | ");
          } else if (typeof payload.detail === "string") {
            errorMessage = payload.detail;
          } else {
            errorMessage = JSON.stringify(payload.detail);
          }
        }
        throw new Error(errorMessage);
      }

      const payload = (await response.json()) as AuditResponse;
      setResult(payload);
      addRewriteHistory(payload);

      // Play finished tone
      if (notificationPrefs.audioFeedback) {
        playTone(520, "triangle", 0.15);
      }
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Unknown error.");
    } finally {
      setLoading(false);
    }
  }

  function saveWorkflowPreset() {
    const nextPreset: SavedWorkflowPreset = {
      id: crypto.randomUUID(),
      label: activeWorkflowLabel,
      settings: workflowSettings
    };
    const nextPresets = [nextPreset, ...workflowPresets].slice(0, 5);
    setWorkflowPresets(nextPresets);
    saveAccountProfile({ workflowPresets: nextPresets });
  }

  function addRewriteHistory(payload: AuditResponse) {
    const nextItem: RewriteHistoryItem = {
      id: payload.audit_id,
      caption: payload.rewrite.caption,
      modeLabel: payload.personalization?.mode_label ?? activeWorkflowLabel,
      createdAt: payload.created_at
    };
    const nextHistory = [nextItem, ...rewriteHistory.filter((item) => item.id !== nextItem.id)].slice(0, 5);
    setRewriteHistory(nextHistory);
    saveAccountProfile({ rewriteHistory: nextHistory });
  }

  function exportAudit() {
    if (!result) return;
    const blob = new Blob([JSON.stringify(result, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `audit-${result.audit_id}.json`;
    anchor.click();
    URL.revokeObjectURL(url);
  }

  // Web Audio tone feedback API helper
  function playTone(freq: number, type: OscillatorType, duration: number) {
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.type = type;
      osc.frequency.value = freq;
      
      gain.gain.setValueAtTime(0.06, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      
      osc.start();
      osc.stop(ctx.currentTime + duration);
    } catch (e) {
      // Browser blocks audio context until user interaction
    }
  }

  if (!authReady) {
    return (
      <main className="h-screen w-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 text-slate-650 dark:text-slate-350 transition-colors">
        <div className="flex items-center gap-3">
          <div className="w-5 h-5 rounded-full border-2 border-slate-300 dark:border-slate-700 border-t-indigo-500 animate-spin"></div>
          <p className="text-xs font-bold tracking-wider uppercase">Loading User Session...</p>
        </div>
      </main>
    );
  }

  // Map font scaling classes
  const fontClass = fontSize === "small" ? "font-size-sm" : fontSize === "large" ? "font-size-lg" : "font-size-md";

  // Map layout spacing densities
  const densitySpacing = {
    compact: "space-y-4 px-4 py-4 gap-4",
    cozy: "space-y-6 px-6 py-6 gap-6",
    spacious: "space-y-8 px-8 py-8 gap-8"
  }[density];

  return (
    <div className={`h-screen w-screen overflow-hidden flex bg-white dark:bg-slate-950 transition-colors duration-250 ${fontClass}`}>
      
      {/* 1. Left Navigation Sidebar */}
      <SidebarNav
        activeTab={activeTab}
        onTabChange={setActiveTab}
        onOpenSettings={() => setIsSettingsOpen(true)}
        session={session}
        onSignedOut={() => router.replace("/")}
      />

      {/* 2. Main Content panel */}
      <main className="flex-1 h-full flex flex-col overflow-hidden min-h-0 bg-slate-50/50 dark:bg-slate-950/20">
        
        {/* Dynamic header / breadcrumbs bar */}
        <header className="h-14 border-b border-slate-200 dark:border-slate-900 flex items-center justify-between px-6 bg-white dark:bg-slate-950 shrink-0">
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-450 dark:text-slate-500 font-semibold uppercase tracking-wider">Console</span>
            <span className="text-slate-300 dark:text-slate-800 select-none">/</span>
            <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
              {activeTab === "console" ? "Brand QA Engine" : "Growth Templates"}
            </span>
          </div>

          <div className="flex items-center gap-4">
            {/* Status Feedback Toast Indicator */}
            {authFeedback && (
              <div className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-250 dark:border-emerald-500/20 px-3.5 py-1.5 rounded-lg flex items-center gap-1.5 animate-fade-in shadow-sm">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping"></span>
                {authFeedback}
              </div>
            )}

            <div className="text-[11px] font-bold text-slate-500 dark:text-slate-450">
              Workspace ID: <span className="text-slate-800 dark:text-slate-250 font-mono">{workspaceId}</span>
            </div>
          </div>
        </header>

        {/* 3. Panel Views Workspace Area */}
        <div className="flex-1 flex overflow-hidden min-h-0">
          
          {/* TAB 1: Console audit workspace split layout */}
          {activeTab === "console" && (
            <div className="flex-1 flex overflow-hidden min-h-0">
              
              {/* Left Side: Parameters Form Column (45% Width) */}
              <section className="w-[45%] h-full flex flex-col overflow-hidden border-r border-slate-200 dark:border-slate-900 bg-white/50 dark:bg-slate-950/40">
                
                {/* Scrollable Form Content */}
                <form onSubmit={onSubmit} className={`flex-1 overflow-y-auto ${densitySpacing}`}>
                  
                  {/* Header info */}
                  <div>
                    <h2 className="text-lg font-black bg-gradient-to-r from-slate-900 to-slate-650 dark:from-slate-100 dark:to-slate-350 bg-clip-text text-transparent">
                      Pre-Publish Verification
                    </h2>
                    <p className="text-[11px] text-slate-500 dark:text-slate-450 mt-0.5 leading-relaxed">
                      Select objective, adjust tone settings, and provide content files to execute brand audit.
                    </p>
                  </div>

                  {/* Tone presets and mode selects */}
                  <WorkflowControls
                    settings={workflowSettings}
                    presets={workflowPresets}
                    onChange={handleWorkflowSettingsChange}
                    onSavePreset={saveWorkflowPreset}
                    onLoadPreset={handleWorkflowSettingsChange}
                  />

                  {/* Caption input text area */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-slate-650 dark:text-slate-400" htmlFor="caption">
                      Draft Copy Content
                    </label>
                    <textarea
                      id="caption"
                      value={caption}
                      onChange={(event) => setCaption(event.target.value)}
                      placeholder="Paste your email, social caption, or messaging draft copy here..."
                      rows={6}
                      maxLength={2000}
                      required
                      className="w-full bg-white dark:bg-slate-950 border border-slate-250 dark:border-slate-800 text-slate-800 dark:text-slate-200 rounded-xl px-3.5 py-2.5 text-xs outline-none transition-all duration-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 resize-none placeholder:text-slate-400 dark:placeholder:text-slate-650"
                    />
                  </div>

                  {/* Image picker component */}
                  <UploadPreview
                    previewUrl={previewUrl}
                    compressionInfo={compressionInfo}
                    onFileSelected={(file) => void onFileSelected(file)}
                    formatBytes={formatBytes}
                  />

                </form>

                {/* Fixed Action Footer containing Audit CTA */}
                <div className="p-5 border-t border-slate-200 dark:border-slate-900 bg-white/90 dark:bg-slate-950/80 backdrop-blur-md shrink-0 space-y-3">
                  {error && (
                    <div className="text-xs font-semibold text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/20 px-3.5 py-2 rounded-xl flex items-center gap-2">
                      <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                      </svg>
                      <span>{error}</span>
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      const form = document.querySelector("form");
                      if (form) form.requestSubmit();
                    }}
                    disabled={loading || !caption.trim() || !imageFile}
                    className="w-full h-12 flex items-center justify-center text-xs font-bold text-white bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 rounded-xl transition-all duration-200 active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-indigo-500/10 hover:shadow-indigo-500/20 focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
                  >
                    {loading ? (
                      <div className="flex items-center gap-2">
                        <div className="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin"></div>
                        <span>Executing Cringe Audit...</span>
                      </div>
                    ) : (
                      "Run Cringe Audit"
                    )}
                  </button>
                </div>
              </section>

              {/* Right Side: Output Preview Column (55% Width) */}
              <section className="w-[55%] h-full overflow-y-auto bg-slate-50/30 dark:bg-slate-950 p-6">
                <ResultsPanel
                  result={result}
                  scoreLabel={scoreLabel}
                  copied={copied}
                  history={rewriteHistory}
                  onCopyRewrite={async (rewrite) => {
                    await navigator.clipboard.writeText(rewrite);
                    setCopied(true);
                    setTimeout(() => setCopied(false), 2000);
                  }}
                  onExport={exportAudit}
                  formatBytes={formatBytes}
                  loading={loading}
                />
              </section>

            </div>
          )}

          {/* TAB 2: Growth blueprint templates list */}
          {activeTab === "templates" && (
            <div className="flex-1 overflow-y-auto p-6 bg-slate-50/30 dark:bg-slate-950">
              <SavedTemplates onLoadTemplate={handleLoadTemplate} />
            </div>
          )}

        </div>
      </main>

      {/* 3. Settings slide-out Drawer Panel overlay */}
      <SettingsDrawer
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        theme={theme}
        onThemeChange={handleThemeChange}
        fontSize={fontSize}
        onFontSizeChange={handleFontSizeChange}
        density={density}
        onDensityChange={handleDensityChange}
        workspaceId={workspaceId}
        onWorkspaceIdChange={handleWorkspaceChange}
        userId={userId}
        onUserIdChange={handleUserChange}
        demoToken={demoToken}
        onDemoTokenChange={handleTokenChange}
        workflowSettings={workflowSettings}
        onWorkflowSettingsChange={handleWorkflowSettingsChange}
        notificationPrefs={notificationPrefs}
        onNotificationPrefsChange={handleNotificationPrefsChange}
      />

    </div>
  );
}

async function compressImage(file: File): Promise<File> {
  const bitmap = await createImageBitmap(file);
  const { width, height } = fitWithinBounds(bitmap.width, bitmap.height, MAX_IMAGE_SIDE);

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas context unavailable.");

  ctx.drawImage(bitmap, 0, 0, width, height);

  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", JPEG_QUALITY));
  if (!blob) throw new Error("Image compression failed.");

  const baseName = file.name.replace(/\.[^/.]+$/, "");
  return new File([blob], `${baseName}-compressed.jpg`, { type: "image/jpeg" });
}

function fitWithinBounds(width: number, height: number, maxSide: number): { width: number; height: number } {
  if (width <= maxSide && height <= maxSide) {
    return { width, height };
  }
  const ratio = Math.min(maxSide / width, maxSide / height);
  return {
    width: Math.round(width * ratio),
    height: Math.round(height * ratio)
  };
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} KB`;
  return `${(kb / 1024).toFixed(2)} MB`;
}