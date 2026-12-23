"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  clearStudioSession,
  getOrCreateDeviceId,
  loadStudioSession,
  saveStudioSession,
  type StudioSession,
} from "@/lib/studio-session";

type StudioAccessContextValue = {
  session: StudioSession | null;
  ready: boolean;
  signIn: (userAuthCode: string) => Promise<{ ok: boolean; error?: string }>;
  signOut: () => void;
};

const StudioAccessContext = createContext<StudioAccessContextValue | null>(null);

export function StudioAccessProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<StudioSession | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setSession(loadStudioSession());
    setReady(true);
  }, []);

  const signIn = useCallback(async (userAuthCode: string) => {
    const res = await fetch("/api/auth/verify-gate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userAuthCode }),
    });
    const data = (await res.json()) as {
      ok?: boolean;
      role?: "user" | "admin";
      error?: string;
    };
    if (!res.ok || !data.ok || !data.role) {
      return { ok: false, error: data.error ?? "Could not verify access code." };
    }
    const deviceId = getOrCreateDeviceId();
    const next: StudioSession = {
      userAuthCode,
      deviceId,
      role: data.role,
      verifiedAt: new Date().toISOString(),
    };
    saveStudioSession(next);
    setSession(next);
    return { ok: true };
  }, []);

  const signOut = useCallback(() => {
    clearStudioSession();
    setSession(null);
  }, []);

  const value = useMemo(
    () => ({ session, ready, signIn, signOut }),
    [session, ready, signIn, signOut],
  );

  return (
    <StudioAccessContext.Provider value={value}>
      {children}
    </StudioAccessContext.Provider>
  );
}

export function useStudioAccess(): StudioAccessContextValue {
  const ctx = useContext(StudioAccessContext);
  if (!ctx) {
    throw new Error("useStudioAccess must be used within StudioAccessProvider");
  }
  return ctx;
}