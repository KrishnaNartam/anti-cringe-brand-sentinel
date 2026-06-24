"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useMemo, useRef, useState } from "react";

import { DemoModeIndicator } from "@/components/DemoModeIndicator";
import { AnalysisModeSelector, type AnalysisMode } from "@/components/dashboard/AnalysisModeSelector";
import { ResultsPanel } from "@/components/dashboard/ResultsPanel";
import { UploadPreview, type UploadedImageAsset } from "@/components/dashboard/UploadPreview";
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
  getWorkflowMode,
  type WorkflowSettings
} from "@/lib/workflows";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8000";
const MAX_IMAGE_SIDE = 800;
const JPEG_QUALITY = 0.7;
const MAX_IMAGES = 4;
const MAX_CONTENT_LENGTH = 25000;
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
  const [theme, setTheme] = useState<"light" | "dark">("light");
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
  const [analysisMode, setAnalysisMode] = useState<AnalysisMode>("TEXT");
  const [imageAssets, setImageAssets] = useState<UploadedImageAsset[]>([]);
  const [result, setResult] = useState<AuditResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const [authReady, setAuthReady] = useState(false);
  const [session, setSession] = useState<GoogleSession | null>(null);
  const [workflowSettings, setWorkflowSettings] = useState<WorkflowSettings>(DEFAULT_WORKFLOW_SETTINGS);
  const [workflowPresets, setWorkflowPresets] = useState<SavedWorkflowPreset[]>([]);
  const [rewriteHistory, setRewriteHistory] = useState<RewriteHistoryItem[]>([]);
  const imageAssetsRef = useRef<UploadedImageAsset[]>([]);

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
      setTheme(account.theme || "light");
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
      document.documentElement.classList.remove("dark");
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

  useEffect(() => {
    imageAssetsRef.current = imageAssets;
  }, [imageAssets]);

  // Clean up object URLs when leaving the dashboard.
  useEffect(() => {
    return () => {
      imageAssetsRef.current.forEach((asset) => URL.revokeObjectURL(asset.previewUrl));
    };
  }, []);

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

  async function buildImageAsset(file: File): Promise<UploadedImageAsset> {
    if (!file.type.startsWith("image/")) {
      throw new Error("Please upload image files only.");
    }
    const compressed = await compressImage(file);
    return {
      id: crypto.randomUUID(),
      file: compressed,
      previewUrl: URL.createObjectURL(compressed),
      compressionInfo: { beforeBytes: file.size, afterBytes: compressed.size }
    };
  }

  async function addImageFiles(files: File[]) {
    const selectedFiles = files.filter(Boolean);
    if (selectedFiles.length === 0) {
      return;
    }
    if (imageAssets.length + selectedFiles.length > MAX_IMAGES) {
      setError("Maximum 4 images allowed.");
      return;
    }

    setError("");
    try {
      const nextAssets = await Promise.all(selectedFiles.map(buildImageAsset));
      setImageAssets((current) => [...current, ...nextAssets]);
    } catch (assetError) {
      setError(assetError instanceof Error ? assetError.message : "Image optimization failed.");
    }
  }

  async function replaceImageAsset(assetId: string, file: File) {
    setError("");
    try {
      const nextAsset = await buildImageAsset(file);
      setImageAssets((current) =>
        current.map((asset) => {
          if (asset.id !== assetId) {
            return asset;
          }
          URL.revokeObjectURL(asset.previewUrl);
          return nextAsset;
        })
      );
    } catch (assetError) {
      setError(assetError instanceof Error ? assetError.message : "Image optimization failed.");
    }
  }

  function removeImageAsset(assetId: string) {
    setImageAssets((current) => {
      const asset = current.find((item) => item.id === assetId);
      if (asset) {
        URL.revokeObjectURL(asset.previewUrl);
      }
      return current.filter((item) => item.id !== assetId);
    });
  }

  function moveImageAsset(assetId: string, direction: "up" | "down") {
    setImageAssets((current) => {
      const index = current.findIndex((asset) => asset.id === assetId);
      const targetIndex = direction === "up" ? index - 1 : index + 1;
      if (index < 0 || targetIndex < 0 || targetIndex >= current.length) {
        return current;
      }
      const nextAssets = [...current];
      const [asset] = nextAssets.splice(index, 1);
      nextAssets.splice(targetIndex, 0, asset);
      return nextAssets;
    });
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
        imageAssets.forEach((asset) => URL.revokeObjectURL(asset.previewUrl));
        const nextAsset = await buildImageAsset(file);
        setImageAssets([nextAsset]);
        setAnalysisMode("COMBINED");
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
    const textRequired = analysisMode === "TEXT" || analysisMode === "COMBINED";
    const imageRequired = analysisMode === "IMAGE" || analysisMode === "COMBINED";

    if (textRequired && !caption.trim()) {
      setError("Text content is required for this analysis type.");
      return;
    }
    if (caption.length > MAX_CONTENT_LENGTH) {
      setError("Your content exceeds the maximum supported length. Maximum supported size: 25,000 characters.");
      return;
    }
    if (imageRequired && imageAssets.length === 0) {
      setError("At least 1 image is required for this analysis type.");
      return;
    }
    if (imageAssets.length > MAX_IMAGES) {
      setError("Maximum 4 images allowed.");
      return;
    }

    setLoading(true);
    setError("");
    setCopied(false);
    setResult(null);

    const formData = new FormData();
    formData.append("caption", textRequired ? caption.trim() : "");
    formData.append("analysis_mode", analysisMode);
    if (imageRequired) {
      imageAssets.forEach((asset) => {
        formData.append("images", asset.file);
      });
    }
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
            const captionLengthError = payload.detail.some(
              (err: any) => Array.isArray(err.loc) && err.loc.includes("caption") && String(err.msg).includes("at most")
            );
            if (captionLengthError) {
              errorMessage = "Your content exceeds the maximum supported length. Maximum supported size: 25,000 characters.";
            } else {
              errorMessage = payload.detail
                .map((err: any) => `${err.loc.join(".")}: ${err.msg}`)
                .join(" | ");
            }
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
      <main className="h-screen w-screen flex items-center justify-center bg-[#dfe3e5] text-[#1b2022]">
        <div className="flex items-center gap-3">
          <div className="w-5 h-5 rounded-full border-2 border-black/10 border-t-[#ff7b5f] animate-spin"></div>
          <p className="text-xs font-bold tracking-wider uppercase">Loading workspace...</p>
        </div>
      </main>
    );
  }

  // Map font scaling classes
  const fontClass = fontSize === "small" ? "font-size-sm" : fontSize === "large" ? "font-size-lg" : "font-size-md";

  // Map layout spacing densities
  const densitySpacing = {
    compact: "space-y-4 px-5 py-5 gap-4",
    cozy: "space-y-5 px-6 py-6 xl:px-8 xl:py-7 gap-5",
    spacious: "space-y-7 px-8 py-8 xl:px-10 gap-7"
  }[density];
  const textRequired = analysisMode === "TEXT" || analysisMode === "COMBINED";
  const imageRequired = analysisMode === "IMAGE" || analysisMode === "COMBINED";
  const isSubmitDisabled =
    loading ||
    (textRequired && !caption.trim()) ||
    (imageRequired && imageAssets.length === 0) ||
    caption.length > MAX_CONTENT_LENGTH;

  return (
    <div className={`sentinel-stage sentinel-dashboard-stage h-screen w-screen overflow-hidden p-1.5 md:p-2 xl:p-2.5 flex items-center justify-center ${fontClass}`}>
      <div className="sentinel-workspace h-full w-full overflow-hidden flex rounded-[22px] border border-white/70 bg-[#f8f8f6] shadow-[0_22px_70px_rgba(47,54,56,0.16)]">
      
      {/* 1. Left Navigation Sidebar */}
      <SidebarNav
        activeTab={activeTab}
        onTabChange={setActiveTab}
        onOpenSettings={() => setIsSettingsOpen(true)}
        session={session}
        onSignedOut={() => router.replace("/")}
      />

      {/* 2. Main Content panel */}
      <main className="flex-1 h-full flex flex-col overflow-hidden min-h-0 bg-[#f8f8f6] dark:bg-[#131719]">
        
        {/* Dynamic header / breadcrumbs bar */}
        <header className="h-14 border-b border-black/[0.06] dark:border-white/[0.07] flex items-center justify-between px-6 bg-[#f8f8f6]/90 dark:bg-[#131719]/90 backdrop-blur-xl shrink-0">
          <div className="flex items-center gap-2">
            <span className="text-[10px] text-black/40 dark:text-white/40 font-bold uppercase tracking-[0.16em]">Workspace</span>
            <span className="text-slate-300 dark:text-slate-800 select-none">/</span>
            <span className="text-xs font-bold text-[#15191a] dark:text-white">
              {activeTab === "console" ? "New audit" : "Content templates"}
            </span>
          </div>

          <div className="flex items-center gap-3 md:gap-4">
            <div className="flex items-center gap-1.5 md:hidden">
              <button
                type="button"
                onClick={() => setActiveTab(activeTab === "console" ? "templates" : "console")}
                className="rounded-full border border-black/[0.08] bg-white px-3 py-1.5 text-[9px] font-black text-[#2a3032] dark:border-white/10 dark:bg-white/[0.06] dark:text-white/70"
              >
                {activeTab === "console" ? "Templates" : "New audit"}
              </button>
              <button
                type="button"
                onClick={() => setIsSettingsOpen(true)}
                aria-label="Open settings"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-black/[0.08] bg-white text-black/50 dark:border-white/10 dark:bg-white/[0.06] dark:text-white/55"
              >
                <span aria-hidden="true">⌘</span>
              </button>
            </div>
            {/* Status Feedback Toast Indicator */}
            {authFeedback && (
              <div className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-250 dark:border-emerald-500/20 px-3.5 py-1.5 rounded-lg flex items-center gap-1.5 animate-fade-in shadow-sm">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping"></span>
                {authFeedback}
              </div>
            )}

            <DemoModeIndicator className="shrink-0" />

            <div className="hidden md:flex items-center gap-2 text-[10px] font-bold text-black/45 dark:text-white/45">
              <span className="h-2 w-2 rounded-full bg-[#78bd91] shadow-[0_0_0_4px_rgba(120,189,145,0.14)]" />
              <span className="text-[#252a2c] dark:text-white/80 font-mono">{workspaceId}</span>
            </div>
          </div>
        </header>

        {/* 3. Panel Views Workspace Area */}
        <div className="flex-1 flex overflow-hidden min-h-0">
          
          {/* TAB 1: Console audit workspace split layout */}
          {activeTab === "console" && (
            <div className="flex-1 flex flex-col xl:flex-row overflow-y-auto xl:overflow-hidden min-h-0">
              
              {/* Left Side: Parameters Form Column (45% Width) */}
              <section className="w-full xl:w-[62%] min-h-full xl:h-full flex flex-col overflow-visible xl:overflow-hidden border-b xl:border-b-0 xl:border-r border-black/[0.06] dark:border-white/[0.07] bg-[#fbfbf9] dark:bg-[#151a1c]">
                
                {/* Scrollable Form Content */}
                <form onSubmit={onSubmit} className={`flex-1 overflow-y-auto ${densitySpacing}`}>
                  
                  {/* Header info */}
                  <div className="py-3 text-center">
                    <div className="sentinel-spark mx-auto mb-4" aria-hidden="true"><span /></div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#e87559]">Pre-publish intelligence</p>
                    <h2 className="mt-2 text-3xl font-black tracking-[-0.04em] text-[#15191a] dark:text-white">
                      Welcome, {session?.name.split(" ")[0] || "creator"}.
                    </h2>
                    <p className="text-xs text-black/45 dark:text-white/45 mt-1.5 leading-relaxed">
                      What should we make clearer, sharper, and more human today?
                    </p>
                  </div>

                  <AnalysisModeSelector mode={analysisMode} onChange={setAnalysisMode} />

                  {/* Tone presets and mode selects */}
                  <WorkflowControls
                    settings={workflowSettings}
                    presets={workflowPresets}
                    onChange={handleWorkflowSettingsChange}
                    onSavePreset={saveWorkflowPreset}
                    onLoadPreset={handleWorkflowSettingsChange}
                  />

                  {textRequired && (
                    <div className="flex flex-col gap-1.5">
                      <div className="flex items-center justify-between gap-3">
                        <label className="text-xs font-bold text-[#24292b] dark:text-white/75" htmlFor="caption">
                          Content draft
                        </label>
                        <span
                          className={`text-[10px] font-bold ${
                            caption.length > MAX_CONTENT_LENGTH
                              ? "text-rose-600"
                              : "text-black/35 dark:text-white/35"
                          }`}
                        >
                          {caption.length.toLocaleString()} / 25,000 characters
                        </span>
                      </div>
                      <textarea
                        id="caption"
                        value={caption}
                        onChange={(event) => setCaption(event.target.value)}
                        placeholder="Paste your email, social caption, article, proposal, or script here..."
                        rows={8}
                        maxLength={MAX_CONTENT_LENGTH}
                        required={textRequired}
                        className="w-full min-h-[150px] bg-white dark:bg-[#111517] border border-black/10 dark:border-white/10 text-[#202526] dark:text-white/85 rounded-[20px] px-5 py-4 text-sm leading-relaxed outline-none transition-all duration-200 focus:border-[#e87559] focus:ring-4 focus:ring-[#e87559]/10 resize-none placeholder:text-black/30 dark:placeholder:text-white/25 shadow-[0_10px_30px_rgba(28,33,35,0.04)]"
                      />
                    </div>
                  )}

                  {imageRequired && (
                    <UploadPreview
                      assets={imageAssets}
                      onFilesSelected={(files) => void addImageFiles(files)}
                      onReplaceAsset={(assetId, file) => void replaceImageAsset(assetId, file)}
                      onRemoveAsset={removeImageAsset}
                      onMoveAsset={moveImageAsset}
                      formatBytes={formatBytes}
                      maxImages={MAX_IMAGES}
                    />
                  )}

                </form>

                {/* Fixed Action Footer containing Audit CTA */}
                <div className="px-6 py-4 border-t border-black/[0.06] dark:border-white/[0.07] bg-[#fbfbf9]/95 dark:bg-[#151a1c]/95 backdrop-blur-xl shrink-0 space-y-3">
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
                    disabled={isSubmitDisabled}
                    className="w-full h-12 flex items-center justify-center gap-2 text-xs font-bold text-white bg-[#182126] hover:bg-[#263239] rounded-full transition-all duration-200 active:scale-[0.99] disabled:opacity-40 disabled:cursor-not-allowed shadow-[0_10px_24px_rgba(24,33,38,0.16)] focus:outline-none focus:ring-4 focus:ring-[#182126]/15"
                  >
                    {loading ? (
                      <div className="flex items-center gap-2">
                        <div className="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin"></div>
                        <span>Executing Cringe Audit...</span>
                      </div>
                    ) : (
                      <><span>Run brand audit</span><span aria-hidden="true">↗</span></>
                    )}
                  </button>
                </div>
              </section>

              {/* Right Side: Output Preview Column (55% Width) */}
              <section className="results-rail w-full xl:w-[38%] min-h-[520px] xl:h-full overflow-y-auto bg-white dark:bg-[#111517] p-4 xl:p-5">
                <div className="sticky top-0 z-10 bg-white/95 dark:bg-[#111517]/95 backdrop-blur-xl pb-4 mb-1">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-black/35 dark:text-white/35">Review rail</p>
                      <h2 className="mt-1 text-lg font-black tracking-[-0.03em] text-[#171b1d] dark:text-white">Audit history</h2>
                    </div>
                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#f1f1ee] dark:bg-white/10 text-black/45 dark:text-white/55" aria-hidden="true">⌁</span>
                  </div>
                  <div className="mt-4 flex items-center gap-2 rounded-full border border-black/[0.08] dark:border-white/10 px-3.5 py-2.5 text-xs text-black/35 dark:text-white/35">
                    <span aria-hidden="true">⌕</span><span>Search audits...</span>
                  </div>
                </div>
                <DemoModeIndicator variant="notice" className="mb-4" />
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
            <div className="flex-1 overflow-y-auto p-6 xl:p-8 bg-[#fbfbf9] dark:bg-[#151a1c]">
              <SavedTemplates onLoadTemplate={handleLoadTemplate} />
            </div>
          )}

        </div>
      </main>

      </div>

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
