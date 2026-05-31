export type GoogleSession = {
  sub: string;
  name: string;
  email: string;
  picture?: string;
  loggedInAt: string;
};

const SESSION_KEY = "acs_google_session";

export function getGoogleSession(): GoogleSession | null {
  if (typeof window === "undefined") {
    return null;
  }
  const raw = window.localStorage.getItem(SESSION_KEY);
  if (!raw) {
    return null;
  }
  try {
    return JSON.parse(raw) as GoogleSession;
  } catch {
    return null;
  }
}

export function setGoogleSession(session: GoogleSession): void {
  if (typeof window === "undefined") {
    return;
  }
  window.localStorage.setItem(SESSION_KEY, JSON.stringify(session));
}

export function clearGoogleSession(): void {
  if (typeof window === "undefined") {
    return;
  }
  window.localStorage.removeItem(SESSION_KEY);
}
