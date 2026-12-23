"use client";

import { useStudioAccess } from "@/components/StudioAccessProvider";

export default function StudioSessionBar() {
  const { session, signOut } = useStudioAccess();
  if (!session) return null;

  return (
    <div className="flex w-full max-w-3xl justify-end px-4 pb-2 pt-4 text-xs text-[var(--studio-muted)]">
      <span>
        Signed in{" "}
        {session.role === "admin" ? (
          <span className="text-[var(--studio-gold)]">(admin)</span>
        ) : (
          <span>· employee ••••{session.employeeCode.slice(-2)}</span>
        )}
      </span>
      <button
        type="button"
        onClick={signOut}
        className="ml-3 text-[var(--studio-gold)] hover:underline"
      >
        Change code
      </button>
    </div>
  );
}