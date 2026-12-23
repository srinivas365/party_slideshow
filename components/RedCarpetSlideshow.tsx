"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";

export type SlideshowImage = {
  id: string;
  index: number;
  label: string;
  url: string;
  sessionId?: string;
  originalUrl?: string;
  canDelete?: boolean;
};

type Props = {
  images: SlideshowImage[];
  /** @deprecated use per-image originalUrl */
  sessionId?: string;
  originalUrl?: string;
  initialIndex?: number;
  headerRight?: string;
  showSessionInCaption?: boolean;
  onDeleteImage?: (image: SlideshowImage) => Promise<void>;
  onDeleteSession?: (sessionId: string) => Promise<void>;
};

const AUTOPLAY_MS = 5000;

export default function RedCarpetSlideshow({
  images,
  sessionId,
  originalUrl,
  initialIndex = 0,
  headerRight,
  showSessionInCaption = false,
  onDeleteImage,
  onDeleteSession,
}: Props) {
  const [index, setIndex] = useState(initialIndex);
  const [playing, setPlaying] = useState(true);
  const [deleteBusy, setDeleteBusy] = useState(false);
  const activeImageIdRef = useRef<string | null>(null);

  const count = images.length;
  const current = images[index];

  useEffect(() => {
    if (current?.id) activeImageIdRef.current = current.id;
  }, [current?.id]);

  const go = useCallback(
    (delta: number) => {
      if (!count) return;
      setIndex((i) => (i + delta + count) % count);
    },
    [count],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") go(-1);
      if (e.key === "ArrowRight") go(1);
      if (e.key === " ") {
        e.preventDefault();
        setPlaying((p) => !p);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go]);

  useEffect(() => {
    if (!images.length) return;
    const pinned = activeImageIdRef.current;
    if (pinned) {
      const found = images.findIndex((img) => img.id === pinned);
      if (found >= 0) {
        setIndex(found);
        return;
      }
    }
    setIndex((i) => Math.min(i, Math.max(0, images.length - 1)));
  }, [images]);

  useEffect(() => {
    if (!playing || count <= 1) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)")
      .matches;
    if (reduced) return;
    const id = window.setInterval(() => go(1), AUTOPLAY_MS);
    return () => window.clearInterval(id);
  }, [playing, count, go]);

  if (!current) {
    return (
      <p className="text-[var(--studio-muted)]">No images in this gallery yet.</p>
    );
  }

  const currentOriginal =
    current.originalUrl ?? originalUrl ?? null;
  const currentSessionId = current.sessionId ?? sessionId ?? "gallery";
  const header =
    headerRight ??
    (sessionId ? `Gallery ${sessionId.slice(0, 8)}…` : undefined);

  const canDeleteImage = Boolean(onDeleteImage && current.canDelete);
  const deleteSessionId = current.sessionId ?? sessionId;
  const showDeleteSession = Boolean(
    onDeleteSession && deleteSessionId && current.canDelete,
  );

  async function handleDeleteImage() {
    if (!onDeleteImage || deleteBusy) return;
    if (
      !window.confirm(
        `Remove “${current.label}” from your gallery? This cannot be undone.`,
      )
    ) {
      return;
    }
    setDeleteBusy(true);
    try {
      await onDeleteImage(current);
    } finally {
      setDeleteBusy(false);
    }
  }

  async function handleDeleteSession() {
    if (!onDeleteSession || !deleteSessionId || deleteBusy) return;
    if (
      !window.confirm(
        "Delete this entire upload and all generated red-carpet photos? This cannot be undone.",
      )
    ) {
      return;
    }
    setDeleteBusy(true);
    try {
      await onDeleteSession(deleteSessionId);
    } finally {
      setDeleteBusy(false);
    }
  }

  return (
    <div className="flex w-full max-w-4xl flex-col gap-6">
      <div className="flex items-center justify-between gap-4 text-sm text-[var(--studio-muted)]">
        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/"
            className="text-[var(--studio-gold)] hover:text-[var(--studio-gold-soft)]"
          >
            ← Studio
          </Link>
          <Link
            href="/show/all"
            className="hover:text-[var(--studio-cream)]"
          >
            All photos
          </Link>
        </div>
        {header ? (
          <span className="truncate text-[var(--studio-muted)]">{header}</span>
        ) : null}
      </div>

      <div className="spotlight-card relative overflow-hidden rounded-2xl ring-1 ring-[var(--studio-border)]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={current.url}
          alt={current.label}
          className="mx-auto max-h-[70vh] w-full object-contain"
        />
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#050508] via-[#050508]/90 to-transparent px-6 pb-5 pt-16">
          <p className="font-display text-xl font-semibold text-[var(--studio-cream)]">
            {current.label}
          </p>
          <p className="text-sm text-[var(--studio-muted)]">
            {index + 1} / {count}
            {showSessionInCaption && current.sessionId ? (
              <span className="text-[var(--studio-muted)]/80">
                {" "}
                · upload {current.sessionId.slice(0, 8)}…
              </span>
            ) : null}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={() => go(-1)}
          className="rounded-full border border-[var(--studio-border)] px-4 py-2 text-sm text-[var(--studio-cream)] hover:border-[var(--studio-gold)] hover:bg-white/5"
        >
          Previous
        </button>
        <button
          type="button"
          onClick={() => setPlaying((p) => !p)}
          className="rounded-full border border-[var(--studio-border)] px-4 py-2 text-sm text-[var(--studio-cream)] hover:border-[var(--studio-gold)] hover:bg-white/5"
        >
          {playing ? "Pause" : "Play"}
        </button>
        <button
          type="button"
          onClick={() => go(1)}
          className="rounded-full border border-[var(--studio-border)] px-4 py-2 text-sm text-[var(--studio-cream)] hover:border-[var(--studio-gold)] hover:bg-white/5"
        >
          Next
        </button>
        <a
          href={current.url}
          download={`red-carpet-${currentSessionId}-${current.index}.png`}
          className="spotlight-btn-primary rounded-full px-4 py-2 text-sm"
        >
          Download slide
        </a>
        {canDeleteImage ? (
          <button
            type="button"
            disabled={deleteBusy}
            onClick={() => void handleDeleteImage()}
            className="rounded-full border border-[var(--studio-crimson)]/50 px-4 py-2 text-sm text-[var(--studio-crimson-glow)] hover:border-[var(--studio-crimson)] hover:bg-[var(--studio-crimson)]/10 disabled:opacity-50"
          >
            {deleteBusy ? "Removing…" : "Delete this look"}
          </button>
        ) : null}
        {showDeleteSession ? (
          <button
            type="button"
            disabled={deleteBusy}
            onClick={() => void handleDeleteSession()}
            className="rounded-full border border-white/15 px-4 py-2 text-sm text-[var(--studio-muted)] hover:border-white/30 hover:text-[var(--studio-cream)] disabled:opacity-50"
          >
            Delete upload
          </button>
        ) : null}
      </div>

      <div className="flex max-w-full justify-center gap-1.5 overflow-x-auto px-1 pb-1">
        {images.map((img, i) => (
          <button
            key={img.id}
            type="button"
            aria-label={`Show ${img.label}`}
            onClick={() => setIndex(i)}
            className={`h-2.5 w-2.5 shrink-0 rounded-full transition ${
              i === index ? "bg-[var(--studio-gold)]" : "bg-white/20"
            }`}
          />
        ))}
      </div>

      <div className="border-t border-[var(--studio-border)] pt-4">
        <p className="mb-2 text-xs uppercase tracking-wider text-[var(--studio-gold)]/80">
          Thumbnails
        </p>
        <div className="flex gap-2 overflow-x-auto pb-1">
          {currentOriginal ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={currentOriginal}
              alt="Original upload for this look"
              className="h-16 w-16 shrink-0 rounded-lg object-cover ring-2 ring-[var(--studio-gold)]/60"
            />
          ) : null}
          {images.map((img, i) => (
            <button key={img.id} type="button" onClick={() => setIndex(i)}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={img.url}
                alt={img.label}
                className={`h-16 w-16 shrink-0 rounded-lg object-cover ${
                  i === index
                    ? "ring-2 ring-[var(--studio-gold)]"
                    : "opacity-75"
                }`}
              />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}