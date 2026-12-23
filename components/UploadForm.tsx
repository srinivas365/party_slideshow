"use client";

import CameraCapture from "@/components/CameraCapture";
import { useStudioAccess } from "@/components/StudioAccessProvider";
import { studioFetch } from "@/lib/studio-session";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";

type VariantMeta = { index: number; label: string };
type SourceMode = "gallery" | "camera";

type Props = {
  variantCount?: number;
};

type CreateSessionResponse = {
  sessionId?: string;
  variantCount?: number;
  variants?: VariantMeta[];
  error?: string;
};

export default function UploadForm({ variantCount = 4 }: Props) {
  const { session } = useStudioAccess();
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const [sourceMode, setSourceMode] = useState<SourceMode>("gallery");
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const [stepIndex, setStepIndex] = useState(0);
  const [totalSteps, setTotalSteps] = useState(variantCount);
  const [currentLabel, setCurrentLabel] = useState("");
  const [elapsedSec, setElapsedSec] = useState(0);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      abortRef.current?.abort();
    };
  }, [previewUrl]);

  useEffect(() => {
    if (!loading) return;
    const t0 = Date.now();
    const id = window.setInterval(() => {
      setElapsedSec(Math.floor((Date.now() - t0) / 1000));
    }, 1000);
    return () => window.clearInterval(id);
  }, [loading]);

  const pickFile = useCallback((next: File | null) => {
    setError(null);
    setFile(next);
    setPreviewUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return next ? URL.createObjectURL(next) : null;
    });
  }, []);

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const f = e.dataTransfer.files[0];
    if (f) {
      setSourceMode("gallery");
      pickFile(f);
    }
  };

  const onSubmit = async () => {
    if (!file || loading) return;
    setLoading(true);
    setError(null);
    setStepIndex(0);
    setElapsedSec(0);

    const abort = new AbortController();
    abortRef.current = abort;

    try {
      const body = new FormData();
      body.append("file", file);
      const createRes = await studioFetch(session, "/api/generate", {
        method: "POST",
        body,
        signal: abort.signal,
      });
      const created = (await createRes.json()) as CreateSessionResponse;
      if (!createRes.ok || !created.sessionId || !created.variants?.length) {
        throw new Error(created.error ?? "Could not start gallery.");
      }

      const { sessionId, variants } = created;
      setTotalSteps(variants.length);

      for (const variant of variants) {
        if (abort.signal.aborted) return;
        setStepIndex(variant.index);
        setCurrentLabel(variant.label);

        const genRes = await studioFetch(
          session,
          `/api/sessions/${sessionId}/variants/${variant.index}`,
          { method: "POST", signal: abort.signal },
        );
        const genData = (await genRes.json()) as { error?: string };
        if (!genRes.ok) {
          throw new Error(genData.error ?? `Variant ${variant.index + 1} failed.`);
        }
      }

      router.push("/show/mine");
    } catch (err) {
      if (err instanceof Error && err.name === "AbortError") return;
      setError(err instanceof Error ? err.message : "Something went wrong.");
      setLoading(false);
    }
  };

  const cancel = () => {
    abortRef.current?.abort();
    setLoading(false);
    setError("Cancelled.");
  };

  const minutes = Math.floor(elapsedSec / 60);
  const seconds = elapsedSec % 60;
  const elapsed =
    minutes > 0 ? `${minutes}m ${seconds}s` : `${seconds}s`;

  const modeButtonClass = (mode: SourceMode) =>
    `flex-1 rounded-full px-3 py-2 text-sm transition ${
      sourceMode === mode
        ? "bg-[var(--studio-gold)]/20 text-[var(--studio-cream)] ring-1 ring-[var(--studio-gold)]"
        : "text-[var(--studio-muted)] hover:text-[var(--studio-cream)]"
    }`;

  return (
    <div className="w-full max-w-xl space-y-6">
      <div
        role="group"
        aria-label="Photo source"
        className="flex gap-2 rounded-full border border-[var(--studio-border)] bg-black/30 p-1"
      >
        <button
          type="button"
          className={modeButtonClass("gallery")}
          onClick={() => setSourceMode("gallery")}
          disabled={loading}
        >
          Gallery upload
        </button>
        <button
          type="button"
          className={modeButtonClass("camera")}
          onClick={() => setSourceMode("camera")}
          disabled={loading}
        >
          Camera
        </button>
      </div>

      {previewUrl ? (
        <div className="space-y-3 rounded-xl border border-[var(--studio-border)] bg-black/20 px-6 py-6 text-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={previewUrl}
            alt="Selected photo preview"
            className="mx-auto max-h-64 rounded-lg object-contain shadow-sm"
          />
          <button
            type="button"
            disabled={loading}
            onClick={() => pickFile(null)}
            className="text-sm text-[var(--studio-gold)] hover:underline"
          >
            Choose a different photo
          </button>
        </div>
      ) : sourceMode === "gallery" ? (
        <div
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") inputRef.current?.click();
          }}
          onClick={() => inputRef.current?.click()}
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
          className={`cursor-pointer rounded-xl border-2 border-dashed px-6 py-10 text-center transition-all ${
            dragging
              ? "spotlight-dropzone-active border-[var(--studio-gold)]"
              : "border-[var(--studio-border)] bg-black/20 hover:border-[var(--studio-border-strong)]"
          }`}
        >
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="hidden"
            onChange={(e) => pickFile(e.target.files?.[0] ?? null)}
          />
          <div className="space-y-2 text-[var(--studio-muted)]">
            <p className="text-lg font-medium text-[var(--studio-cream)]">
              Drop your photo in the spotlight
            </p>
            <p className="text-sm">JPEG, PNG, or WebP · up to 10 MB</p>
          </div>
        </div>
      ) : (
        <CameraCapture
          disabled={loading}
          onCapture={(captured) => pickFile(captured)}
        />
      )}

      <p className="text-center text-xs leading-relaxed text-[var(--studio-muted)]">
        AI creates {variantCount} stylized look{variantCount === 1 ? "" : "s"} —
        each picks a random style from 19 premiere prompts.
        Often 1–3 minutes per look on OpenAI. Faces stay yours.
      </p>

      {error && (
        <p className="rounded-lg border border-[var(--studio-crimson-glow)]/40 bg-[var(--studio-crimson)]/30 px-4 py-3 text-sm text-[var(--studio-gold-soft)]">
          {error}
        </p>
      )}

      {loading && (
        <div className="rounded-xl border border-[var(--studio-border)] bg-black/40 px-5 py-4 text-sm text-[var(--studio-cream)]">
          <p className="font-medium text-[var(--studio-gold)]">
            Creating your gallery…
          </p>
          <p className="mt-1 text-[var(--studio-muted)]">
            Generating look {stepIndex + 1} of {totalSteps}
            {currentLabel ? `: ${currentLabel}` : ""}
          </p>
          <p className="mt-1 text-xs text-[var(--studio-muted)]">
            Elapsed {elapsed}
          </p>
          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-black/50">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[var(--studio-crimson-glow)] to-[var(--studio-gold)] transition-all duration-500"
              style={{
                width: `${Math.max(8, ((stepIndex + 0.35) / totalSteps) * 100)}%`,
              }}
            />
          </div>
          <button
            type="button"
            onClick={cancel}
            className="mt-3 text-xs text-[var(--studio-muted)] underline hover:text-[var(--studio-gold)]"
          >
            Cancel
          </button>
        </div>
      )}

      <button
        type="button"
        disabled={!file || loading}
        onClick={onSubmit}
        className="spotlight-btn-primary w-full rounded-full py-3.5 text-sm transition"
      >
        {loading ? "Working…" : "Roll the red carpet"}
      </button>
    </div>
  );
}