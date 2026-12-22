import type { ReactNode } from "react";

export default function StudioBackdrop({ children }: { children: ReactNode }) {
  return (
    <div className="spotlight-page relative min-h-full flex-1">
      <div className="spotlight-vignette pointer-events-none absolute inset-0" />
      <div className="relative z-10 flex min-h-full flex-col">{children}</div>
    </div>
  );
}