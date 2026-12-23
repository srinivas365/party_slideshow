import StudioBackdrop from "@/components/StudioBackdrop";
import StudioHeader from "@/components/StudioHeader";
import StudioSessionBar from "@/components/StudioSessionBar";
import type { ReactNode } from "react";

export default function ShowLayout({ children }: { children: ReactNode }) {
  return (
    <StudioBackdrop>
      <StudioSessionBar />
      <div className="mx-auto flex min-h-full w-full max-w-5xl flex-col items-center px-4 py-10 sm:py-12">
        <StudioHeader
          eyebrow="Gallery"
          title="Studio Slideshow"
          subtitle="Every red-carpet moment from your uploads, in one cinematic reel."
        />
        {children}
      </div>
    </StudioBackdrop>
  );
}