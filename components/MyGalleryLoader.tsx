"use client";

import { useStudioAccess } from "@/components/StudioAccessProvider";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import RedCarpetSlideshow, {
  type SlideshowImage,
} from "@/components/RedCarpetSlideshow";
import { studioFetch } from "@/lib/studio-session";

type MySessionsResponse = {
  totalImages: number;
  totalSessions: number;
  images: SlideshowImage[];
};

export default function MyGalleryLoader() {
  const { session } = useStudioAccess();
  const [state, setState] = useState<"loading" | "ready" | "empty" | "error">(
    "loading",
  );
  const [data, setData] = useState<MySessionsResponse | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const refreshCounts = (images: SlideshowImage[]) => {
    const sessionIds = new Set(
      images.map((img) => img.sessionId).filter(Boolean) as string[],
    );
    return {
      totalImages: images.length,
      totalSessions: sessionIds.size,
    };
  };

  const loadMine = useCallback(async () => {
    const res = await studioFetch(session, "/api/sessions/mine");
    if (res.status === 401) throw new Error("unauthorized");
    const json = (await res.json()) as MySessionsResponse;
    if (!res.ok) throw new Error("load failed");
    setData(json);
    setState(json.totalImages > 0 ? "ready" : "empty");
  }, [session]);

  async function handleDeleteImage(image: SlideshowImage) {
    setDeleteError(null);
    const sid = image.sessionId;
    if (!sid) {
      setDeleteError("Could not delete this photo.");
      return;
    }
    const res = await studioFetch(
      session,
      `/api/sessions/${sid}/images/${image.index}`,
      { method: "DELETE" },
    );
    if (!res.ok) {
      setDeleteError("Could not delete this photo.");
      return;
    }
    setData((prev) => {
      if (!prev) return prev;
      const images = prev.images.filter((img) => img.id !== image.id);
      if (images.length === 0) setState("empty");
      return { ...prev, ...refreshCounts(images), images };
    });
  }

  async function handleDeleteSession(sessionId: string) {
    setDeleteError(null);
    const res = await studioFetch(session, `/api/sessions/${sessionId}`, {
      method: "DELETE",
    });
    if (!res.ok) {
      setDeleteError("Could not delete this upload.");
      return;
    }
    setData((prev) => {
      if (!prev) return prev;
      const images = prev.images.filter((img) => img.sessionId !== sessionId);
      if (images.length === 0) setState("empty");
      return { ...prev, ...refreshCounts(images), images };
    });
  }

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        await loadMine();
      } catch {
        if (!cancelled) setState("error");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [loadMine]);

  if (state === "loading") {
    return <p className="text-[var(--studio-muted)]">Loading your gallery…</p>;
  }

  if (state === "empty") {
    return (
      <div className="text-center text-[var(--studio-muted)]">
        <p>You have no red carpet photos yet.</p>
        <Link href="/" className="mt-4 inline-block text-[var(--studio-gold)]">
          Upload a photo
        </Link>
      </div>
    );
  }

  if (state === "error" || !data) {
    return (
      <div className="text-center text-[var(--studio-muted)]">
        <p>Could not load your gallery.</p>
        <Link href="/" className="mt-4 inline-block text-[var(--studio-gold)]">
          Back to studio
        </Link>
      </div>
    );
  }

  return (
    <div className="flex w-full max-w-4xl flex-col gap-3">
      {deleteError ? (
        <p className="text-center text-sm text-[var(--studio-crimson-glow)]">
          {deleteError}
        </p>
      ) : null}
      <RedCarpetSlideshow
        images={data.images}
        headerRight={`Your ${data.totalImages} photos · ${data.totalSessions} uploads`}
        showSessionInCaption
        onDeleteImage={handleDeleteImage}
        onDeleteSession={handleDeleteSession}
      />
    </div>
  );
}