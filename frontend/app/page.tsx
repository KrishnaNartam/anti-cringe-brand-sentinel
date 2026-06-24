"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";

import { DemoModeIndicator } from "@/components/DemoModeIndicator";
import { getGoogleSession, setGoogleSession, type GoogleSession } from "@/lib/session";

const GOOGLE_CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID ?? "";
const DEMO_MODE = process.env.NEXT_PUBLIC_DEMO_MODE !== "false";

const featureCards = [
  {
    number: "01",
    icon: "✦",
    title: "SaaS Content Verification",
    description:
      "Standard content often sounds generic, uniform, and clinical. This Sentinel detects corporate jargon, buzzword overload, and dry sentence patterns before publication."
  },
  {
    number: "02",
    icon: "◈",
    title: "Multimodal Audit Pipeline",
    description:
      "Analyze caption drafts and graphic creatives concurrently. The system parses alignment, maps design details, and recommends adjustments to maximize brand authority."
  },
  {
    number: "03",
    icon: "✺",
    title: "Outcome-Driven Analysis",
    description:
      "Founders, marketing agencies, and media teams leverage Brand Sentinel to ensure content stays authentic, focused, and free of templated filler."
  }
] as const;

const platformHighlights = [
  {
    icon: "✦",
    title: "Authenticity intelligence",
    description: "Detect robotic phrasing, corporate filler, and credibility gaps before publishing."
  },
  {
    icon: "◈",
    title: "Multimodal brand review",
    description: "Audit copy and visual assets together for message alignment and brand consistency."
  },
  {
    icon: "↗",
    title: "Actionable improvements",
    description: "Turn every finding into a clearer rewrite, practical recommendation, and stronger CTA."
  }
] as const;

const qualitySignals = ["Text quality", "Visual clarity", "Brand consistency"] as const;

export default function LandingPage() {
  const router = useRouter();
  const signUpButtonRef = useRef<HTMLDivElement | null>(null);
  const loginButtonRef = useRef<HTMLDivElement | null>(null);
  const [error, setError] = useState("");
  const [googleLoading, setGoogleLoading] = useState(true);
  const [isDemoAccess, setIsDemoAccess] = useState(DEMO_MODE);
  const [localName, setLocalName] = useState("");
  const [localEmail, setLocalEmail] = useState("");

  const completeAuthentication = useCallback((sessionData: GoogleSession, action: "login" | "signup") => {
    const accountsRaw = localStorage.getItem("acs_accounts") || "{}";
    const accounts = JSON.parse(accountsRaw);
    let account = accounts[sessionData.email];

    if (action === "signup") {
      if (account) {
        localStorage.setItem("acs_auth_feedback", "Account already exists. Restoring your existing profile...");
      } else {
        account = createAccount(sessionData);
        accounts[sessionData.email] = account;
        localStorage.setItem("acs_accounts", JSON.stringify(accounts));
        localStorage.setItem("acs_auth_feedback", "Welcome! Your new workspace has been successfully created.");
      }
    } else if (!account) {
      account = createAccount(sessionData);
      accounts[sessionData.email] = account;
      localStorage.setItem("acs_accounts", JSON.stringify(accounts));
      localStorage.setItem("acs_auth_feedback", "Created a new workspace for your profile.");
    } else {
      localStorage.setItem("acs_auth_feedback", `Welcome back, ${sessionData.name}!`);
    }

    setGoogleSession(sessionData);
    localStorage.setItem("acs_current_email", sessionData.email);
    router.push("/dashboard");
  }, [router]);

  useEffect(() => {
    setIsDemoAccess(DEMO_MODE || ["localhost", "127.0.0.1"].includes(window.location.hostname));
    const existing = getGoogleSession();
    if (existing) {
      router.replace("/dashboard");
    }
  }, [router]);

  useEffect(() => {
    if (DEMO_MODE || ["localhost", "127.0.0.1"].includes(window.location.hostname)) {
      setGoogleLoading(false);
      return;
    }

    if (!GOOGLE_CLIENT_ID) {
      setGoogleLoading(false);
      return;
    }

    function setupGoogleButton() {
      if (!window.google) return;

      window.google.accounts.id.initialize({
        client_id: GOOGLE_CLIENT_ID,
        callback: ({ credential }) => {
          try {
            const claims = decodeJwtPayload(credential);
            const sessionData = {
              sub: String(claims.sub ?? ""),
              name: String(claims.name ?? "Google User"),
              email: String(claims.email ?? ""),
              picture: claims.picture ? String(claims.picture) : undefined,
              loggedInAt: new Date().toISOString()
            };

            const action = localStorage.getItem("acs_auth_action") === "signup" ? "signup" : "login";
            completeAuthentication(sessionData, action);
          } catch {
            setError("Google login response was invalid. Please try again.");
          }
        }
      });

      if (signUpButtonRef.current) {
        signUpButtonRef.current.innerHTML = "";
        window.google.accounts.id.renderButton(signUpButtonRef.current, {
          theme: "outline",
          size: "large",
          shape: "pill",
          text: "signup_with",
          width: "300"
        });
      }

      if (loginButtonRef.current) {
        loginButtonRef.current.innerHTML = "";
        window.google.accounts.id.renderButton(loginButtonRef.current, {
          theme: "outline",
          size: "large",
          shape: "pill",
          text: "signin_with",
          width: "300"
        });
      }
      setGoogleLoading(false);
    }

    if (window.google) {
      setupGoogleButton();
      return;
    }

    const script = document.createElement("script");
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.defer = true;
    script.onload = setupGoogleButton;
    script.onerror = () => {
      setError("Unable to load Google Sign-In. Check your network and reload.");
      setGoogleLoading(false);
    };
    document.head.appendChild(script);
  }, [completeAuthentication]);

  function handleLocalAuthentication(action: "login" | "signup") {
    const email = localEmail.trim().toLowerCase();
    if (!email || !email.includes("@")) {
      setError("Enter a valid email address.");
      return;
    }

    const accounts = JSON.parse(localStorage.getItem("acs_accounts") || "{}");
    const existingName = accounts[email]?.name as string | undefined;
    const fallbackName = email
      .split("@")[0]
      .replace(/[._-]+/g, " ")
      .replace(/\b\w/g, (character) => character.toUpperCase());
    const name = localName.trim() || existingName || fallbackName || "Local User";

    setError("");
    completeAuthentication(
      {
        sub: `local:${email}`,
        name,
        email,
        loggedInAt: new Date().toISOString()
      },
      action
    );
  }

  return (
    <main className="sentinel-stage min-h-screen overflow-x-hidden p-3 text-[#171b1d] md:p-5 xl:p-8">
      <div className="sentinel-workspace mx-auto flex min-h-[calc(100vh-24px)] w-full max-w-[1480px] flex-col overflow-hidden rounded-[28px] border border-white/70 bg-[#f8f8f6] shadow-[0_30px_90px_rgba(47,54,56,0.18)] md:min-h-[calc(100vh-40px)] xl:min-h-[calc(100vh-64px)]">
        <nav className="flex h-16 shrink-0 items-center justify-between border-b border-black/[0.06] px-5 md:px-7">
          <div className="flex items-center gap-2.5">
            <div className="grid h-8 w-8 grid-cols-2 gap-[2px] rounded-full bg-[#182126] p-[6px] shadow-sm" aria-hidden="true">
              <span className="rounded-full bg-white" />
              <span className="rounded-full bg-[#ff8a6f]" />
              <span className="rounded-full bg-[#f3d5ca]" />
              <span className="rounded-full bg-white" />
            </div>
            <div>
              <p className="text-[14px] font-black tracking-[-0.03em]">Brand Sentinel</p>
              <p className="text-[8px] font-bold uppercase tracking-[0.2em] text-black/35">Multimodal QA Engine</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <DemoModeIndicator />
            <div className="hidden items-center gap-2 sm:flex">
            <span className="h-2 w-2 rounded-full bg-[#78bd91] shadow-[0_0_0_4px_rgba(120,189,145,0.14)]" />
            <span className="text-[9px] font-black uppercase tracking-[0.16em] text-black/40">Systems Ready</span>
            </div>
          </div>
        </nav>

        <div className="grid flex-1 lg:grid-cols-[minmax(0,1fr)_390px]">
          <section className="flex flex-col justify-between px-6 py-10 sm:px-10 lg:px-12 xl:px-16 xl:py-12">
            <div className="mx-auto flex w-full max-w-4xl flex-col items-center text-center">
              <div className="sentinel-spark mb-5" aria-hidden="true"><span /></div>
              <div className="rounded-full border border-[#edb9aa] bg-[#fff4ef] px-4 py-1.5 text-[9px] font-black uppercase tracking-[0.18em] text-[#a5523e]">
                Brand Quality Assurance &amp; Content Consistency Platform
              </div>
              <h1 className="mt-5 max-w-3xl text-4xl font-black leading-[1.02] tracking-[-0.055em] sm:text-5xl xl:text-6xl">
                Anti-Cringe Brand Sentinel
              </h1>
              <p className="mt-5 max-w-2xl text-sm leading-7 text-black/45 sm:text-[15px]">
                Audit caption drafts and creative social assets in seconds. Eliminate dry robotic templates, flag layout clutter, and convert draft copy into direct, human communication.
              </p>
            </div>

            <div className="mt-10 grid gap-3 md:grid-cols-3 xl:mt-14">
              {featureCards.map((feature) => (
                <article key={feature.title} className="group rounded-[20px] border border-black/[0.07] bg-white p-4 transition-all duration-200 hover:-translate-y-1 hover:border-[#e87559]/35 hover:shadow-[0_16px_35px_rgba(40,46,48,0.07)]">
                  <div className="flex items-center justify-between">
                    <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#f2f1ed] text-sm text-black/45 group-hover:bg-[#fff1eb] group-hover:text-[#c65f46]" aria-hidden="true">{feature.icon}</span>
                    <span className="text-[9px] font-black tracking-[0.16em] text-black/20">{feature.number}</span>
                  </div>
                  <h2 className="mt-5 text-[12px] font-black">{feature.title}</h2>
                  <p className="mt-2 text-[10px] leading-5 text-black/42">{feature.description}</p>
                </article>
              ))}
            </div>
          </section>

          <aside className="flex flex-col justify-between border-t border-black/[0.06] bg-white p-6 lg:border-l lg:border-t-0 xl:p-8">
            <div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#f2f1ed] text-sm text-black/45" aria-hidden="true">✦</span>
                  <div>
                    <p className="text-[9px] font-black uppercase tracking-[0.17em] text-[#c65f46]">Platform intelligence</p>
                    <p className="mt-0.5 text-[11px] font-black text-[#252a2c]">AI-powered audit capabilities</p>
                  </div>
                </div>
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#f2f1ed] text-black/35" aria-hidden="true">⌁</span>
              </div>

              <div className="mt-6 space-y-2.5">
                {platformHighlights.map((highlight) => (
                  <article key={highlight.title} className="flex gap-3 rounded-[16px] border border-black/[0.06] bg-[#fafaf8] p-3.5">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#fff1eb] text-xs font-black text-[#c9654d]" aria-hidden="true">{highlight.icon}</span>
                    <div className="min-w-0 flex-1">
                      <h2 className="text-[11px] font-black text-[#252a2c]">{highlight.title}</h2>
                      <p className="mt-1 text-[9px] leading-4 text-black/45">{highlight.description}</p>
                    </div>
                  </article>
                ))}
              </div>

              <div className="mt-4">
                <p className="text-[8px] font-black uppercase tracking-[0.16em] text-black/30">Content quality signals</p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {qualitySignals.map((signal) => (
                    <span key={signal} className="rounded-full border border-black/[0.07] bg-white px-2.5 py-1.5 text-[8px] font-bold text-black/50">
                      {signal}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="my-6 flex min-h-[170px] flex-col items-center justify-center rounded-[24px] border border-black/[0.07] bg-[#fafaf8] p-5 text-center shadow-[0_12px_30px_rgba(30,36,38,0.04)]">
              {isDemoAccess ? (
                <form
                  className="w-full space-y-3"
                  onSubmit={(event) => {
                    event.preventDefault();
                    handleLocalAuthentication("login");
                  }}
                >
                  <div className="text-left">
                    <p className="text-[9px] font-black uppercase tracking-[0.16em] text-[#c65f46]">Demo showcase access</p>
                    <p className="mt-1 text-[9px] leading-4 text-black/40">Use any name and email to explore the simulated workspace. No real account is created.</p>
                  </div>
                  <input
                    type="text"
                    value={localName}
                    onChange={(event) => setLocalName(event.target.value)}
                    placeholder="Your name"
                    autoComplete="name"
                    className="h-10 w-full rounded-full border border-black/10 bg-white px-4 text-[11px] font-semibold text-[#252a2c] outline-none transition focus:border-[#e87559] focus:ring-4 focus:ring-[#e87559]/10"
                  />
                  <input
                    type="email"
                    value={localEmail}
                    onChange={(event) => setLocalEmail(event.target.value)}
                    placeholder="Email address"
                    autoComplete="email"
                    required
                    className="h-10 w-full rounded-full border border-black/10 bg-white px-4 text-[11px] font-semibold text-[#252a2c] outline-none transition focus:border-[#e87559] focus:ring-4 focus:ring-[#e87559]/10"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="submit"
                      className="h-10 rounded-full bg-[#182126] text-[10px] font-black text-white shadow-[0_8px_20px_rgba(24,33,38,0.14)] transition hover:bg-[#29353b]"
                    >
                      Login
                    </button>
                    <button
                      type="button"
                      onClick={() => handleLocalAuthentication("signup")}
                      className="h-10 rounded-full border border-black/10 bg-white text-[10px] font-black text-[#252a2c] transition hover:bg-[#f2f1ed]"
                    >
                      Sign Up
                    </button>
                  </div>
                </form>
              ) : GOOGLE_CLIENT_ID ? (
                <>
                  {googleLoading && (
                    <div className="flex items-center gap-2 text-xs font-semibold text-black/40">
                      <div className="h-4 w-4 animate-spin rounded-full border-2 border-black/10 border-t-[#e87559]" />
                      <span>Loading authentication module...</span>
                    </div>
                  )}
                  <div className={`w-full space-y-3 ${googleLoading ? "hidden" : "block"}`}>
                    <p className="pb-1 text-[9px] font-bold text-black/35">Continue securely with Google</p>
                    <div
                      onMouseDown={() => localStorage.setItem("acs_auth_action", "login")}
                      className="relative mx-auto h-11 w-full max-w-[300px] overflow-hidden rounded-full transition-transform active:scale-[0.98]"
                    >
                      <div className="pointer-events-none absolute inset-0 z-0 flex items-center justify-center gap-2 rounded-full bg-[#182126] text-[11px] font-black text-white shadow-[0_8px_20px_rgba(24,33,38,0.16)]">
                        <span className="google-mark" aria-hidden="true">G</span>
                        <span>Login</span>
                      </div>
                      <div ref={loginButtonRef} className="absolute inset-0 z-10 flex justify-center opacity-0" />
                    </div>
                    <div
                      onMouseDown={() => localStorage.setItem("acs_auth_action", "signup")}
                      className="relative mx-auto h-11 w-full max-w-[300px] overflow-hidden rounded-full transition-transform active:scale-[0.98]"
                    >
                      <div className="pointer-events-none absolute inset-0 z-0 flex items-center justify-center gap-2 rounded-full border border-black/10 bg-white text-[11px] font-black text-[#252a2c]">
                        <span className="google-mark" aria-hidden="true">G</span>
                        <span>Sign Up</span>
                      </div>
                      <div ref={signUpButtonRef} className="absolute inset-0 z-10 flex justify-center opacity-0" />
                    </div>
                  </div>
                </>
              ) : (
                <div className="max-w-md rounded-[18px] border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold leading-relaxed text-rose-600">
                  Configuration required: Add <code>NEXT_PUBLIC_GOOGLE_CLIENT_ID</code> in <code>frontend/.env.local</code> to enable access.
                </div>
              )}
              {error && <p className="mt-3 text-xs font-bold text-rose-600">{error}</p>}
            </div>

            <div className="space-y-3">
              <DemoModeIndicator variant="notice" />
              <div className="rounded-full bg-[#182126] px-5 py-3 text-center text-[10px] font-bold text-white shadow-[0_10px_24px_rgba(24,33,38,0.14)]">
                Anti-Cringe Brand Sentinel
              </div>
            </div>
          </aside>
        </div>

        <footer className="shrink-0 border-t border-black/[0.06] px-6 py-4 text-center text-[9px] font-medium text-black/30">
          <p>&copy; 2026 Anti-Cringe Brand Sentinel. All rights reserved.</p>
        </footer>
      </div>
    </main>
  );
}

type SessionShape = {
  name: string;
  email: string;
  picture?: string;
};

function createAccount(sessionData: SessionShape) {
  return {
    email: sessionData.email,
    name: sessionData.name,
    picture: sessionData.picture,
    workspaceId: `ws_${sessionData.name.toLowerCase().replace(/[^a-z0-9]/g, "_")}_${Math.floor(Math.random() * 900 + 100)}`,
    userId: sessionData.email.split("@")[0],
    workflowSettings: {
      primaryMode: "authentic_humanized",
      secondaryMode: "none",
      intensity: 65,
      contextMemory: "",
      useCase: "LinkedIn Posts",
      toneStyle: "Professional"
    },
    workflowPresets: [],
    rewriteHistory: [],
    theme: "light",
    fontSize: "medium",
    density: "cozy"
  };
}

function decodeJwtPayload(token: string): Record<string, unknown> {
  const payload = token.split(".")[1];
  if (!payload) throw new Error("Invalid token payload.");

  const normalized = payload.replace(/-/g, "+").replace(/_/g, "/");
  const padded = normalized.padEnd(Math.ceil(normalized.length / 4) * 4, "=");
  const raw = atob(padded);
  const json = decodeURIComponent(
    raw
      .split("")
      .map((char) => `%${`00${char.charCodeAt(0).toString(16)}`.slice(-2)}`)
      .join("")
  );

  return JSON.parse(json) as Record<string, unknown>;
}
