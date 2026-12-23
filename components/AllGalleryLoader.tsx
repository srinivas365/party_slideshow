"use client";

import { useStudioAccess } from "@/components/StudioAccessProvider";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import RedCarpetSlideshow, {
  type SlideshowImage,
} from "@/components/RedCarpetSlideshow";
import { studioFetch } from "@/lib/studio-session";

const ADMIN_GALLERY_POLL_MS = 5_000;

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
  const { session } = useStudioAccess();
  const isAdmin = session?.role === "admin";
  const [state, setState] = useState<"loading" | "ready" | "empty" | "error">(
    "loading",
  );
  const [data, setData] = useState<AllSessionsResponse | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [liveRefreshing, setLiveRefreshing] = useState(false);
  const [lastRefreshedAt, setLastRefreshedAt] = useState<number | null>(null);
  const pollInFlight = useRef(false);

  const refreshCounts = (images: SlideshowImage[]) => {
    const sessionIds = new Set(
      images.map((img) => img.sessionId).filter(Boolean) as string[],
    );
    return {
      totalImages: images.length,
      totalSessions: sessionIds.size,
    };
  };

  const fetchGalleries = useCallback(async (): Promise<AllSessionsResponse> => {
    const res = await studioFetch(session, "/api/sessions");
    const json = (await res.json()) as AllSessionsResponse;
    if (!res.ok) throw new Error("load failed");
    return json;
  }, [session]);

  const applyGalleryData = useCallback((json: AllSessionsResponse) => {
    setData(json);
    setLastRefreshedAt(Date.now());
    setState(json.totalImages > 0 ? "ready" : "empty");
  }, []);

  const loadGalleries = useCallback(async () => {
    const json = await fetchGalleries();
    applyGalleryData(json);
  }, [applyGalleryData, fetchGalleries]);

  const refreshGalleriesInBackground = useCallback(async () => {
    if (pollInFlight.current) return;
    pollInFlight.current = true;
    setLiveRefreshing(true);
    try {
      const json = await fetchGalleries();
      applyGalleryData(json);
    } catch {
      /* keep showing last good data */
    } finally {
      pollInFlight.current = false;
      setLiveRefreshing(false);
    }
  }, [applyGalleryData, fetchGalleries]);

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
    if (res.status === 403) {
      setDeleteError("You can only delete your own photos.");
      return;
    }
    if (!res.ok) {
      setDeleteError("Could not delete this photo.");
      return;
    }
    setData((prev) => {
      if (!prev) return prev;
      const images = prev.images.filter((img) => img.id !== image.id);
      if (images.length === 0) {
        setState("empty");
        return { ...prev, ...refreshCounts(images), images };
      }
      return { ...prev, ...refreshCounts(images), images };
    });
  }

  async function handleDeleteSession(sessionId: string) {
    setDeleteError(null);
    const res = await studioFetch(session, `/api/sessions/${sessionId}`, {
      method: "DELETE",
    });
    if (res.status === 403) {
      setDeleteError("You can only delete your own uploads.");
      return;
    }
    if (!res.ok) {
      setDeleteError("Could not delete this upload.");
      return;
    }
    setData((prev) => {
      if (!prev) return prev;
      const images = prev.images.filter((img) => img.sessionId !== sessionId);
      if (images.length === 0) {
        setState("empty");
        return { ...prev, ...refreshCounts(images), images };
      }
      return { ...prev, ...refreshCounts(images), images };
    });
  }

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        await loadGalleries();
      } catch {
        if (!cancelled) setState("error");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [loadGalleries]);

  useEffect(() => {
    if (!isAdmin || state === "loading" || state === "error") return;

    const tick = () => void refreshGalleriesInBackground();
    const intervalId = window.setInterval(tick, ADMIN_GALLERY_POLL_MS);

    const onVisible = () => {
      if (document.visibilityState === "visible") tick();
    };
    document.addEventListener("visibilitychange", onVisible);

    return () => {
      window.clearInterval(intervalId);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [isAdmin, state, refreshGalleriesInBackground]);

  const headerRight =
    data &&
    `${data.totalImages} photos · ${data.totalSessions} uploads${
      isAdmin
        ? liveRefreshing
          ? " · refreshing…"
          : " · live"
        : ""
    }`;

  if (state === "loading") {
    return (
      <p className="text-[var(--studio-muted)]">Loading all galleries…</p>
    );
  }

  if (state === "empty") {
    return (
      <div className="text-center text-[var(--studio-muted)]">
        <p>No red carpet photos yet.</p>
        {isAdmin ? (
          <p className="mt-2 text-xs text-[var(--studio-gold)]/90">
            Live refresh on — new uploads appear automatically.
          </p>
        ) : null}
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
    <div className="flex w-full max-w-4xl flex-col gap-3">
      {isAdmin ? (
        <p className="text-center text-xs text-[var(--studio-muted)]">
          <span className="inline-flex items-center gap-1.5">
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                liveRefreshing
                  ? "animate-pulse bg-[var(--studio-gold)]"
                  : "bg-emerald-500/90"
              }`}
              aria-hidden
            />
            Admin live gallery
            {lastRefreshedAt
              ? ` · updated ${new Date(lastRefreshedAt).toLocaleTimeString()}`
              : ""}
          </span>
        </p>
      ) : null}
      {deleteError ? (
        <p className="text-center text-sm text-[var(--studio-crimson-glow)]">
          {deleteError}
        </p>
      ) : null}
      <RedCarpetSlideshow
        images={data.images}
        initialIndex={Math.min(
          Math.max(0, startIndex),
          Math.max(0, data.images.length - 1),
        )}
        headerRight={headerRight ?? undefined}
        showSessionInCaption
        onDeleteImage={handleDeleteImage}
        onDeleteSession={handleDeleteSession}
      />
    </div>
  );
}