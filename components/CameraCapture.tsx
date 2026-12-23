"use client";

import { useCallback, useEffect, useRef, useState } from "react";

type Props = {
  onCapture: (file: File) => void;
  disabled?: boolean;
};

type CameraState = "idle" | "starting" | "live" | "denied" | "unsupported";

function usePreferNativeCamera(): boolean {
  const [prefer, setPrefer] = useState(false);
  useEffect(() => {
    const coarse = window.matchMedia("(pointer: coarse)").matches;
    const narrow = window.matchMedia("(max-width: 900px)").matches;
    setPrefer(coarse || narrow);
  }, []);
  return prefer;
}

export default function CameraCapture({ onCapture, disabled }: Props) {
  const preferNative = usePreferNativeCamera();
  const [useInBrowser, setUseInBrowser] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const selfieInputRef = useRef<HTMLInputElement>(null);
  const rearInputRef = useRef<HTMLInputElement>(null);
  const libraryInputRef = useRef<HTMLInputElement>(null);
  const [cameraState, setCameraState] = useState<CameraState>("idle");
  const [message, setMessage] = useState<string | null>(null);

  const nativeMode = preferNative && !useInBrowser;

  const stopStream = useCallback(() => {
    for (const track of streamRef.current?.getTracks() ?? []) {
      track.stop();
    }
    streamRef.current = null;
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  }, []);

  const startCamera = useCallback(async () => {
    if (disabled || nativeMode) return;
    setMessage(null);
    if (
      typeof navigator === "undefined" ||
      !navigator.mediaDevices?.getUserMedia
    ) {
      setCameraState("unsupported");
      return;
    }
    setCameraState("starting");
    stopStream();
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: { ideal: "user" },
          width: { ideal: 1920 },
          height: { ideal: 1080 },
        },
        audio: false,
      });
      streamRef.current = stream;
      const video = videoRef.current;
      if (video) {
        video.srcObject = stream;
        await video.play();
      }
      setCameraState("live");
    } catch (err) {
      stopStream();
      if (err instanceof DOMException && err.name === "NotAllowedError") {
        setCameraState("denied");
        setMessage(
          "Camera access was blocked. Allow camera in browser settings, or use the device camera app instead.",
        );
      } else {
        setCameraState("unsupported");
        setMessage(
          "Could not open the in-browser camera. Use the device camera app instead.",
        );
      }
    }
  }, [disabled, nativeMode, stopStream]);

  useEffect(() => {
    if (nativeMode) {
      stopStream();
      setCameraState("idle");
      return;
    }
    void startCamera();
    return () => stopStream();
  }, [nativeMode, startCamera, stopStream]);

  const captureFrame = useCallback(() => {
    const video = videoRef.current;
    if (!video || video.readyState < 2 || disabled) return;
    const w = video.videoWidth;
    const h = video.videoHeight;
    if (w < 1 || h < 1) return;

    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.drawImage(video, 0, 0, w, h);
    canvas.toBlob(
      (blob) => {
        if (!blob) return;
        const captured = new File([blob], `camera-${Date.now()}.jpg`, {
          type: "image/jpeg",
        });
        onCapture(captured);
      },
      "image/jpeg",
      0.92,
    );
  }, [disabled, onCapture]);

  const onNativePick = (f: File | undefined) => {
    if (f) onCapture(f);
  };

  const nativeFileInput = (
    facing: "user" | "environment",
    ref: React.RefObject<HTMLInputElement | null>,
  ) => (
    <input
      ref={ref}
      type="file"
      accept="image/*"
      capture={facing}
      className="hidden"
      onChange={(e) => {
        onNativePick(e.target.files?.[0]);
        e.target.value = "";
      }}
    />
  );

  if (nativeMode) {
    return (
      <div className="space-y-5 rounded-xl border border-[var(--studio-border)] bg-black/20 px-6 py-8 text-center">
        {nativeFileInput("user", selfieInputRef)}
        {nativeFileInput("environment", rearInputRef)}
        <input
          ref={libraryInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="hidden"
          onChange={(e) => {
            onNativePick(e.target.files?.[0]);
            e.target.value = "";
          }}
        />
        <p className="text-lg font-medium text-[var(--studio-cream)]">
          Use your phone camera
        </p>
        <p className="text-sm text-[var(--studio-muted)]">
          Opens the system camera app. After you take a photo and confirm, you
          return here with the image ready to style.
        </p>
        <div className="flex flex-col gap-3 pt-2">
          <button
            type="button"
            disabled={disabled}
            onClick={() => selfieInputRef.current?.click()}
            className="spotlight-btn-primary w-full rounded-full py-3 text-sm"
          >
            Open selfie camera
          </button>
          <button
            type="button"
            disabled={disabled}
            onClick={() => rearInputRef.current?.click()}
            className="w-full rounded-full border border-[var(--studio-border)] py-3 text-sm text-[var(--studio-cream)] hover:border-[var(--studio-gold)]"
          >
            Open back camera
          </button>
          <button
            type="button"
            disabled={disabled}
            onClick={() => libraryInputRef.current?.click()}
            className="text-sm text-[var(--studio-gold)] hover:underline"
          >
            Choose existing photo instead
          </button>
        </div>
        <button
          type="button"
          disabled={disabled}
          onClick={() => setUseInBrowser(true)}
          className="text-xs text-[var(--studio-muted)] hover:text-[var(--studio-cream)]"
        >
          Use in-browser camera instead
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {preferNative ? (
        <div className="flex justify-center">
          <button
            type="button"
            disabled={disabled}
            onClick={() => {
              setUseInBrowser(false);
              stopStream();
            }}
            className="text-xs text-[var(--studio-gold)] hover:underline"
          >
            ← Back to device camera app
          </button>
        </div>
      ) : null}
      <div className="relative overflow-hidden rounded-xl border border-[var(--studio-border)] bg-black/50">
        <video
          ref={videoRef}
          playsInline
          muted
          className={`mx-auto max-h-72 w-full object-contain ${
            cameraState === "live" ? "opacity-100" : "opacity-30"
          }`}
        />
        {cameraState === "starting" ? (
          <p className="absolute inset-0 flex items-center justify-center text-sm text-[var(--studio-muted)]">
            Requesting camera…
          </p>
        ) : null}
        {cameraState === "denied" || cameraState === "unsupported" ? (
          <p className="absolute inset-0 flex items-center justify-center px-6 text-center text-sm text-[var(--studio-muted)]">
            {message ?? "Camera unavailable"}
          </p>
        ) : null}
      </div>

      {message && cameraState !== "live" ? (
        <p className="text-center text-sm text-[var(--studio-crimson-glow)]">
          {message}
        </p>
      ) : null}

      <div className="flex flex-wrap justify-center gap-3">
        <button
          type="button"
          disabled={disabled || cameraState !== "live"}
          onClick={captureFrame}
          className="spotlight-btn-primary rounded-full px-6 py-2.5 text-sm disabled:opacity-50"
        >
          Capture photo
        </button>
        {cameraState === "denied" || cameraState === "unsupported" ? (
          <button
            type="button"
            disabled={disabled}
            onClick={() => void startCamera()}
            className="rounded-full border border-[var(--studio-border)] px-4 py-2.5 text-sm text-[var(--studio-cream)] hover:border-[var(--studio-gold)]"
          >
            Try again
          </button>
        ) : null}
      </div>

      <div className="border-t border-[var(--studio-border)] pt-4 text-center">
        {nativeFileInput("user", selfieInputRef)}
        <button
          type="button"
          disabled={disabled}
          onClick={() => selfieInputRef.current?.click()}
          className="text-sm text-[var(--studio-gold)] hover:underline"
        >
          Or open device camera app
        </button>
      </div>
    </div>
  );
}