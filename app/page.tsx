import StudioBackdrop from "@/components/StudioBackdrop";
import StudioHeader from "@/components/StudioHeader";
import UploadForm from "@/components/UploadForm";
import { getRedCarpetVariantCount } from "@/lib/config";
import Link from "next/link";

export default function Home() {
  const variantCount = getRedCarpetVariantCount();
  return (
    <StudioBackdrop>
      <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col items-center px-4 py-12 sm:py-16">
        <StudioHeader
          eyebrow="Spotlight"
          title="Red Carpet Studio"
          subtitle="Upload a selfie or group photo. Our AI styles you for the premiere—then browse every look in your studio slideshow."
        />
        <div className="spotlight-card spotlight-card-hover w-full max-w-xl rounded-2xl p-6 sm:p-8">
          <UploadForm variantCount={variantCount} />
        </div>
        <nav className="mt-10 flex flex-wrap items-center justify-center gap-6 text-sm">
          <Link
            href="/show/all"
            className="font-medium text-[var(--studio-gold)] underline-offset-4 hover:underline"
          >
            Open full gallery slideshow
          </Link>
        </nav>
        <p className="mt-8 text-center text-xs text-[var(--studio-muted)]">
          Stylized premiere scenes only · your likeness preserved
        </p>
      </div>
    </StudioBackdrop>
  );
}