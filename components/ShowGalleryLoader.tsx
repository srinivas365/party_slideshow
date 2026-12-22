"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import RedCarpetSlideshow, {
  type SlideshowImage,
} from "@/components/RedCarpetSlideshow";

type SessionResponse = {
  sessionId: string;
  originalUrl: string;
  images: SlideshowImage[];
  error?: string;
};

export default function ShowGalleryLoader({
  sessionId,
}: {
  sessionId: string;
}) {
  const [state, setState] = useState<
    "loading" | "ready" | "missing" | "error"
  >("loading");
  const [data, setData] = useState<SessionResponse | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  async function handleDeleteImage(image: SlideshowImage) {
    setDeleteError(null);
    const res = await fetch(
      `/api/sessions/${sessionId}/images/${image.index}`,
      { method: "DELETE" },
    );
    if (!res.ok) {
      setDeleteError("Could not delete this photo.");
      return;
    }
    setData((prev) => {
      if (!prev) return prev;
      const images = prev.images.filter((img) => img.index !== image.index);
      if (images.length === 0) {
        setState("missing");
      }
      return { ...prev, images };
    });
  }

  async function handleDeleteSession() {
    setDeleteError(null);
    const res = await fetch(`/api/sessions/${sessionId}`, { method: "DELETE" });
    if (!res.ok) {
      setDeleteError("Could not delete this upload.");
      return;
    }
    setState("missing");
    setData(null);
  }

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(`/api/sessions/${sessionId}`);
        if (res.status === 404) {
          if (!cancelled) setState("missing");
          return;
        }
        const json = (await res.json()) as SessionResponse;
        if (!res.ok) {
          if (!cancelled) setState("error");
          return;
        }
        if (!cancelled) {
          setData(json);
          setState(json.images?.length ? "ready" : "error");
        }
      } catch {
        if (!cancelled) setState("error");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [sessionId]);

  if (state === "loading") {
    return <p className="text-[var(--studio-muted)]">Loading gallery…</p>;
  }

  if (state === "missing") {
    return (
      <div className="text-center text-[var(--studio-muted)]">
        <p>Gallery not found or expired.</p>
        <Link
          href="/"
          className="mt-4 inline-block text-[var(--studio-gold)]"
        >
          Upload a new photo
        </Link>
      </div>
    );
  }

  if (state === "error" || !data) {
    return (
      <div className="text-center text-[var(--studio-muted)]">
        <p>Could not load this gallery.</p>
        <Link
          href="/"
          className="mt-4 inline-block text-[var(--studio-gold)]"
        >
          Try again
        </Link>
      </div>
    );
  }

  const images = data.images.map((img) => ({
    ...img,
    id: `${data.sessionId}-${img.index}`,
    sessionId: data.sessionId,
    originalUrl: data.originalUrl,
  }));

  return (
    <div className="flex w-full max-w-4xl flex-col gap-3">
      {deleteError ? (
        <p className="text-center text-sm text-[var(--studio-crimson-glow)]">
          {deleteError}
        </p>
      ) : null}
      <RedCarpetSlideshow
        sessionId={data.sessionId}
        originalUrl={data.originalUrl}
        images={images}
        onDeleteImage={handleDeleteImage}
        onDeleteSession={handleDeleteSession}
      />
    </div>
  );
}