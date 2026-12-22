import { Suspense } from "react";
import ShowGalleryLoader from "@/components/ShowGalleryLoader";

export const instant = false;

type PageProps = {
  params: Promise<{ sessionId: string }>;
};

async function ShowPageContent({ params }: PageProps) {
  const { sessionId } = await params;
  return <ShowGalleryLoader sessionId={sessionId} />;
}

export default function ShowPage({ params }: PageProps) {
  return (
    <Suspense
      fallback={
        <p className="text-[var(--studio-muted)]">Loading gallery…</p>
      }
    >
      <ShowPageContent params={params} />
    </Suspense>
  );
}