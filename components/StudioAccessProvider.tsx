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
  loadStudioSession,
  saveStudioSession,
  type StudioSession,
} from "@/lib/studio-session";

type StudioAccessContextValue = {
  session: StudioSession | null;
  ready: boolean;
  verifyGate: (userAuthCode: string) => Promise<{ ok: boolean; error?: string }>;
  verifyEmployee: (
    userAuthCode: string,
    employeeCode: string,
  ) => Promise<{ ok: boolean; error?: string }>;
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

  const verifyGate = useCallback(async (userAuthCode: string) => {
    const res = await fetch("/api/auth/verify-gate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userAuthCode }),
    });
    const data = (await res.json()) as { ok?: boolean; error?: string };
    if (!res.ok || !data.ok) {
      return { ok: false, error: data.error ?? "Could not verify access code." };
    }
    return { ok: true };
  }, []);

  const verifyEmployee = useCallback(
    async (userAuthCode: string, employeeCode: string) => {
      const res = await fetch("/api/auth/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userAuthCode, employeeCode }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        role?: "user" | "admin";
        error?: string;
      };
      if (!res.ok || !data.ok || !data.role) {
        return { ok: false, error: data.error ?? "Could not verify employee code." };
      }
      const next: StudioSession = {
        userAuthCode,
        employeeCode,
        role: data.role,
        verifiedAt: new Date().toISOString(),
      };
      saveStudioSession(next);
      setSession(next);
      return { ok: true };
    },
    [],
  );

  const signOut = useCallback(() => {
    clearStudioSession();
    setSession(null);
  }, []);

  const value = useMemo(
    () => ({ session, ready, verifyGate, verifyEmployee, signOut }),
    [session, ready, verifyGate, verifyEmployee, signOut],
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