"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { getGoogleSession, setGoogleSession } from "@/lib/session";

const GOOGLE_CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID ?? "";

export default function LandingPage() {
  const router = useRouter();
  const signUpButtonRef = useRef<HTMLDivElement | null>(null);
  const loginButtonRef = useRef<HTMLDivElement | null>(null);
  const [error, setError] = useState("");
  const [googleLoading, setGoogleLoading] = useState(true);

  useEffect(() => {
    const existing = getGoogleSession();
    if (existing) {
      router.replace("/dashboard");
    }
  }, [router]);

  useEffect(() => {
    if (!GOOGLE_CLIENT_ID) {
      setGoogleLoading(false);
      return;
    }

    function setupGoogleButton() {
      if (!window.google) {
        return;
      }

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
            
            const action = localStorage.getItem('acs_auth_action') || 'login';
            const accountsRaw = localStorage.getItem('acs_accounts') || '{}';
            const accounts = JSON.parse(accountsRaw);
            
            let account = accounts[sessionData.email];
            
            if (action === 'signup') {
              if (account) {
                localStorage.setItem('acs_auth_feedback', 'Account already exists. Restoring your existing profile...');
              } else {
                const workspaceId = `ws_${sessionData.name.toLowerCase().replace(/[^a-z0-9]/g, '_')}_${Math.floor(Math.random() * 900 + 100)}`;
                const userId = sessionData.email.split('@')[0];
                account = {
                  email: sessionData.email,
                  name: sessionData.name,
                  picture: sessionData.picture,
                  workspaceId,
                  userId,
                  workflowSettings: {
                    primaryMode: 'authentic_humanized',
                    secondaryMode: 'none',
                    intensity: 65,
                    contextMemory: '',
                    useCase: 'LinkedIn Posts',
                    toneStyle: 'Professional'
                  },
                  workflowPresets: [],
                  rewriteHistory: [],
                  theme: 'dark',
                  fontSize: 'medium',
                  density: 'cozy'
                };
                accounts[sessionData.email] = account;
                localStorage.setItem('acs_accounts', JSON.stringify(accounts));
                localStorage.setItem('acs_auth_feedback', 'Welcome! Your new workspace has been successfully created.');
              }
            } else {
              if (!account) {
                const workspaceId = `ws_${sessionData.name.toLowerCase().replace(/[^a-z0-9]/g, '_')}_${Math.floor(Math.random() * 900 + 100)}`;
                const userId = sessionData.email.split('@')[0];
                account = {
                  email: sessionData.email,
                  name: sessionData.name,
                  picture: sessionData.picture,
                  workspaceId,
                  userId,
                  workflowSettings: {
                    primaryMode: 'authentic_humanized',
                    secondaryMode: 'none',
                    intensity: 65,
                    contextMemory: '',
                    useCase: 'LinkedIn Posts',
                    toneStyle: 'Professional'
                  },
                  workflowPresets: [],
                  rewriteHistory: [],
                  theme: 'dark',
                  fontSize: 'medium',
                  density: 'cozy'
                };
                accounts[sessionData.email] = account;
                localStorage.setItem('acs_accounts', JSON.stringify(accounts));
                localStorage.setItem('acs_auth_feedback', 'Created a new workspace for your profile.');
              } else {
                localStorage.setItem('acs_auth_feedback', `Welcome back, ${sessionData.name}!`);
              }
            }
            
            setGoogleSession(sessionData);
            localStorage.setItem('acs_current_email', sessionData.email);
            
            router.push("/dashboard");
          } catch {
            setError("Google login response was invalid. Please try again.");
          }
        }
      });

      if (signUpButtonRef.current) {
        signUpButtonRef.current.innerHTML = "";
        window.google.accounts.id.renderButton(signUpButtonRef.current, {
          theme: "filled_blue",
          size: "large",
          shape: "pill",
          text: "signup_with",
          width: "280"
        });
      }

      if (loginButtonRef.current) {
        loginButtonRef.current.innerHTML = "";
        window.google.accounts.id.renderButton(loginButtonRef.current, {
          theme: "outline",
          size: "large",
          shape: "pill",
          text: "signin_with",
          width: "280"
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
  }, [router]);

  return (
    <main className="relative min-h-screen bg-slate-950 text-slate-100 flex flex-col items-center justify-between overflow-x-hidden font-sans">
      
      {/* Background Radial Glow Effect */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[700px] h-[400px] bg-gradient-to-b from-indigo-500/10 via-violet-500/5 to-transparent blur-[120px] rounded-full pointer-events-none z-0"></div>

      {/* Top Navbar */}
      <nav className="w-full max-w-6xl px-6 py-5 flex items-center justify-between z-10 shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-indigo-500 to-violet-500 flex items-center justify-center shadow-lg shadow-indigo-500/20">
            <svg className="w-4.5 h-4.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
            </svg>
          </div>
          <span className="text-md font-extrabold tracking-tight text-white">Brand Sentinel</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Systems Ready</span>
        </div>
      </nav>

      {/* Hero Section Container */}
      <section className="w-full max-w-4xl px-6 py-16 text-center flex flex-col items-center justify-center space-y-6 z-10 flex-1">
        
        {/* Pill Badge */}
        <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-slate-900 border border-slate-800 text-[10px] font-bold text-indigo-400 uppercase tracking-widest animate-fade-in shadow-inner">
          <span>Brand Quality Assurance & Content Consistency Platform</span>
        </div>

        {/* Hero Title */}
        <h1 className="text-4xl sm:text-6xl font-black tracking-tight leading-[1.1] max-w-3xl bg-gradient-to-b from-white via-slate-100 to-slate-400 bg-clip-text text-transparent">
          Anti-Cringe Brand Sentinel
        </h1>

        {/* Hero Subtitle */}
        <p className="text-slate-400 text-sm sm:text-base max-w-xl leading-relaxed">
          Audit caption drafts and creative social assets in seconds. Eliminate dry robotic templates, flag layout clutter, and convert draft copy into direct, human communication.
        </p>

        {/* CTA Login / Signup Box */}
        <div className="pt-6 flex flex-col items-center space-y-4 min-h-[120px] z-20">
          {GOOGLE_CLIENT_ID ? (
            <>
              {googleLoading && (
                <div className="flex items-center gap-2 text-slate-400 text-xs font-semibold">
                  <div className="w-4 h-4 border-2 border-slate-700 border-t-indigo-500 rounded-full animate-spin"></div>
                  <span>Loading authentication module...</span>
                </div>
              )}
              
              <div className={`flex flex-col sm:flex-row items-center gap-4 ${googleLoading ? "hidden" : "flex"}`}>
                {/* Sign Up button wrapper */}
                <div 
                  onMouseDown={() => localStorage.setItem('acs_auth_action', 'signup')}
                  className="relative group transition-transform duration-200 active:scale-95"
                >
                  <div className="absolute -inset-0.5 bg-gradient-to-r from-indigo-500 to-violet-500 rounded-full blur-md opacity-30 group-hover:opacity-50 transition-opacity"></div>
                  <div ref={signUpButtonRef} className="relative z-10" />
                </div>

                {/* Login button wrapper */}
                <div 
                  onMouseDown={() => localStorage.setItem('acs_auth_action', 'login')}
                  className="relative transition-transform duration-200 active:scale-95"
                >
                  <div ref={loginButtonRef} className="relative z-10" />
                </div>
              </div>
            </>
          ) : (
            <div className="bg-rose-500/10 border border-rose-500/25 text-rose-400 text-xs font-semibold px-4 py-3 rounded-xl max-w-md">
              Configuration required: Add <code>NEXT_PUBLIC_GOOGLE_CLIENT_ID</code> in <code>frontend/.env.local</code> to enable access.
            </div>
          )}
          {error && <p className="text-xs text-rose-400 font-bold">{error}</p>}
        </div>
      </section>

      {/* Features Grid Area */}
      <section className="w-full max-w-6xl px-6 py-12 z-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          {/* Card 1 */}
          <article className="bg-slate-900/25 border border-slate-900 hover:border-slate-800 rounded-2xl p-6 space-y-3 transition-all duration-300 group hover:shadow-lg hover:shadow-indigo-500/5">
            <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 group-hover:bg-indigo-500/15 transition-colors">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
            <h2 className="text-sm font-extrabold text-slate-200">SaaS Content Verification</h2>
            <p className="text-xs text-slate-400 leading-relaxed">
              Standard content often sounds generic, uniform, and clinical. This Sentinel detects corporate jargon, buzzword overload, and dry sentence patterns before publication.
            </p>
          </article>

          {/* Card 2 */}
          <article className="bg-slate-900/25 border border-slate-900 hover:border-slate-800 rounded-2xl p-6 space-y-3 transition-all duration-300 group hover:shadow-lg hover:shadow-indigo-500/5">
            <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 group-hover:bg-indigo-500/15 transition-colors">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 9.172V5L8 4z" />
              </svg>
            </div>
            <h2 className="text-sm font-extrabold text-slate-200">Multimodal Audit Pipeline</h2>
            <p className="text-xs text-slate-400 leading-relaxed">
              Analyze caption drafts and graphic creatives concurrently. The system parses alignment, maps design details, and recommends adjustments to maximize brand authority.
            </p>
          </article>

          {/* Card 3 */}
          <article className="bg-slate-900/25 border border-slate-900 hover:border-slate-800 rounded-2xl p-6 space-y-3 transition-all duration-300 group hover:shadow-lg hover:shadow-indigo-500/5">
            <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 group-hover:bg-indigo-500/15 transition-colors">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
            </div>
            <h2 className="text-sm font-extrabold text-slate-200">Outcome-Driven Analysis</h2>
            <p className="text-xs text-slate-400 leading-relaxed">
              Founders, marketing agencies, and media teams leverage Brand Sentinel to ensure content stays authentic, focused, and free of templated filler.
            </p>
          </article>

        </div>
      </section>

      {/* Footer copyright */}
      <footer className="w-full border-t border-slate-900 py-6 text-center text-[10px] text-slate-600 font-medium z-10">
        <p>&copy; 2026 Anti-Cringe Brand Sentinel. All rights reserved.</p>
      </footer>

    </main>
  );
}

function decodeJwtPayload(token: string): Record<string, unknown> {
  const payload = token.split(".")[1];
  if (!payload) {
    throw new Error("Invalid token payload.");
  }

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
