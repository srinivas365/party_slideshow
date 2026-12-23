"use client";

import { useStudioAccess } from "@/components/StudioAccessProvider";

export default function StudioSessionBar() {
  const { session, signOut } = useStudioAccess();
  if (!session) return null;

  return (
    <div className="flex w-full max-w-3xl flex-wrap items-center justify-end gap-x-3 gap-y-1 px-4 pb-2 pt-4 text-xs text-[var(--studio-muted)]">
      <span>
        Access <span className="text-[var(--studio-cream)]">{session.userAuthCode}</span>
      </span>
      {session.role === "admin" ? (
        <span className="text-[var(--studio-gold)]">admin</span>
      ) : null}
      <button
        type="button"
        onClick={signOut}
        className="text-[var(--studio-gold)] hover:underline"
      >
        Change code
      </button>
    </div>
  );
}