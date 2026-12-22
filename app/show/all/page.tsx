import { Suspense } from "react";
import AllGalleryLoader from "@/components/AllGalleryLoader";

export const instant = false;

type PageProps = {
  searchParams: Promise<{ at?: string }>;
};

async function AllGalleryContent({ searchParams }: PageProps) {
  const { at } = await searchParams;
  const startIndex = at ? Number.parseInt(at, 10) : 0;
  return (
    <AllGalleryLoader
      startIndex={Number.isFinite(startIndex) ? startIndex : 0}
    />
  );
}

export default function AllGalleryPage({ searchParams }: PageProps) {
  return (
    <Suspense
      fallback={
        <p className="text-[var(--studio-muted)]">Loading all galleries…</p>
      }
    >
      <AllGalleryContent searchParams={searchParams} />
    </Suspense>
  );
}