"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import RedCarpetSlideshow, {
  type SlideshowImage,
} from "@/components/RedCarpetSlideshow";

type AllSessionsResponse = {
  totalImages: number;
  totalSessions: number;
  images: SlideshowImage[];
};

export default function AllGalleryLoader({
  startIndex = 0,
}: {
  startIndex?: number;
}) {
  const [state, setState] = useState<"loading" | "ready" | "empty" | "error">(
    "loading",
  );
  const [data, setData] = useState<AllSessionsResponse | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/sessions");
        const json = (await res.json()) as AllSessionsResponse;
        if (!res.ok) {
          if (!cancelled) setState("error");
          return;
        }
        if (!cancelled) {
          setData(json);
          setState(json.totalImages > 0 ? "ready" : "empty");
        }
      } catch {
        if (!cancelled) setState("error");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  if (state === "loading") {
    return (
      <p className="text-[var(--studio-muted)]">Loading all galleries…</p>
    );
  }

  if (state === "empty") {
    return (
      <div className="text-center text-[var(--studio-muted)]">
        <p>No red carpet photos yet.</p>
        <Link
          href="/"
          className="mt-4 inline-block text-[var(--studio-gold)]"
        >
          Upload a photo
        </Link>
      </div>
    );
  }

  if (state === "error" || !data) {
    return (
      <div className="text-center text-[var(--studio-muted)]">
        <p>Could not load galleries.</p>
        <Link
          href="/"
          className="mt-4 inline-block text-[var(--studio-gold)]"
        >
          Try again
        </Link>
      </div>
    );
  }

  return (
    <RedCarpetSlideshow
      images={data.images}
      initialIndex={Math.min(
        Math.max(0, startIndex),
        Math.max(0, data.images.length - 1),
      )}
      headerRight={`${data.totalImages} photos · ${data.totalSessions} uploads`}
      showSessionInCaption
    />
  );
}