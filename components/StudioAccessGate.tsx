"use client";

import { useEffect, useState, type ReactNode } from "react";
import SixDigitCodeInput from "@/components/SixDigitCodeInput";
import { useStudioAccess } from "@/components/StudioAccessProvider";

export default function StudioAccessGate({ children }: { children: ReactNode }) {
  const { session, ready, signIn } = useStudioAccess();
  const [userAuthCode, setUserAuthCode] = useState("");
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

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!/^\d{6}$/.test(userAuthCode)) {
      setError("Enter all 6 digits of the studio access code.");
      return;
    }
    setBusy(true);
    try {
      const result = await signIn(userAuthCode.trim());
      if (!result.ok) setError(result.error ?? "Incorrect access code.");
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
          Studio access
        </h1>
        <p className="mt-2 text-sm text-[var(--studio-muted)]">
          Enter the studio access code to upload photos. Only you (or an admin)
          can delete your uploads from this browser.
        </p>
        <form onSubmit={(e) => void onSubmit(e)} className="mt-6 space-y-4">
          <SixDigitCodeInput
            value={userAuthCode}
            disabled={busy}
            onChange={(next) => {
              setUserAuthCode(next);
              setError(null);
            }}
          />
          {error ? (
            <p className="text-center text-sm text-[var(--studio-crimson-glow)]">
              {error}
            </p>
          ) : null}
          <button
            type="submit"
            disabled={busy || userAuthCode.length !== 6}
            className="spotlight-btn-primary w-full rounded-full py-3 text-sm disabled:opacity-50"
          >
            {busy ? "Verifying…" : "Continue"}
          </button>
        </form>
        <p className="mt-4 text-center text-xs text-[var(--studio-muted)]">
          Your session is saved on this browser until you change code.
        </p>
      </div>
    </div>
  );
}