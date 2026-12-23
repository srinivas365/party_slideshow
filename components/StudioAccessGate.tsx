"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useStudioAccess } from "@/components/StudioAccessProvider";

type Step = "user-auth" | "employee";

export default function StudioAccessGate({ children }: { children: ReactNode }) {
  const { session, ready, verifyGate, verifyEmployee } = useStudioAccess();
  const [step, setStep] = useState<Step>("user-auth");
  const [userAuthCode, setUserAuthCode] = useState("");
  const [employeeCode, setEmployeeCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (session) setError(null);
  }, [session]);

  if (!ready) {
    return (
      <div className="flex min-h-full items-center justify-center bg-[#050508] text-[var(--studio-muted)]">
        Loading studio…
      </div>
    );
  }

  if (session) {
    return <>{children}</>;
  }

  const onUserAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!userAuthCode.trim()) {
      setError("Enter the studio access code.");
      return;
    }
    setBusy(true);
    try {
      const result = await verifyGate(userAuthCode.trim());
      if (!result.ok) {
        setError(result.error ?? "Incorrect access code.");
        return;
      }
      setStep("employee");
    } finally {
      setBusy(false);
    }
  };

  const onEmployeeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!/^\d{4}$/.test(employeeCode)) {
      setError("Enter exactly 4 digits for your employee code.");
      return;
    }
    setBusy(true);
    try {
      const result = await verifyEmployee(userAuthCode.trim(), employeeCode);
      if (!result.ok) setError(result.error ?? "Invalid employee code.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#050508]/95 px-4 backdrop-blur-sm">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="studio-access-title"
        className="spotlight-card w-full max-w-md rounded-2xl border border-[var(--studio-border)] p-8 shadow-2xl"
      >
        <p className="text-xs uppercase tracking-[0.2em] text-[var(--studio-gold)]">
          Spotlight Studio
        </p>
        <h1
          id="studio-access-title"
          className="font-display mt-2 text-2xl font-semibold text-[var(--studio-cream)]"
        >
          {step === "user-auth" ? "Studio access" : "Employee code"}
        </h1>
        <p className="mt-2 text-sm text-[var(--studio-muted)]">
          {step === "user-auth"
            ? "Enter the shared studio access code to continue."
            : "Enter your 4-digit employee code. You can only delete uploads tied to your code. Admins use the admin employee code."}
        </p>

        {step === "user-auth" ? (
          <form onSubmit={(e) => void onUserAuthSubmit(e)} className="mt-6 space-y-4">
            <input
              type="text"
              inputMode="numeric"
              autoComplete="off"
              placeholder="Studio access code"
              value={userAuthCode}
              onChange={(e) => {
                setUserAuthCode(e.target.value);
                setError(null);
              }}
              className="w-full rounded-xl border border-[var(--studio-border)] bg-black/40 px-4 py-3 text-center text-lg text-[var(--studio-cream)] outline-none focus:border-[var(--studio-gold)]"
            />
            {error ? (
              <p className="text-center text-sm text-[var(--studio-crimson-glow)]">
                {error}
              </p>
            ) : null}
            <button
              type="submit"
              disabled={busy || !userAuthCode.trim()}
              className="spotlight-btn-primary w-full rounded-full py-3 text-sm disabled:opacity-50"
            >
              {busy ? "Verifying…" : "Continue"}
            </button>
          </form>
        ) : (
          <form onSubmit={(e) => void onEmployeeSubmit(e)} className="mt-6 space-y-4">
            <input
              type="text"
              inputMode="numeric"
              autoComplete="off"
              maxLength={4}
              pattern="\d{4}"
              placeholder="0000"
              value={employeeCode}
              onChange={(e) => {
                setEmployeeCode(e.target.value.replace(/\D/g, "").slice(0, 4));
                setError(null);
              }}
              className="w-full rounded-xl border border-[var(--studio-border)] bg-black/40 px-4 py-3 text-center text-2xl tracking-[0.45em] text-[var(--studio-cream)] outline-none focus:border-[var(--studio-gold)]"
            />
            {error ? (
              <p className="text-center text-sm text-[var(--studio-crimson-glow)]">
                {error}
              </p>
            ) : null}
            <button
              type="submit"
              disabled={busy || employeeCode.length !== 4}
              className="spotlight-btn-primary w-full rounded-full py-3 text-sm disabled:opacity-50"
            >
              {busy ? "Signing in…" : "Enter studio"}
            </button>
            <button
              type="button"
              className="w-full text-xs text-[var(--studio-muted)] hover:text-[var(--studio-gold)]"
              onClick={() => {
                setStep("user-auth");
                setEmployeeCode("");
                setError(null);
              }}
            >
              ← Back to access code
            </button>
          </form>
        )}

        <p className="mt-4 text-center text-xs text-[var(--studio-muted)]">
          Saved on this device until you choose Change code.
        </p>
      </div>
    </div>
  );
}