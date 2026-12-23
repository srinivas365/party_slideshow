"use client";

import { useCallback, useEffect, useRef, useState } from "react";

type Props = {
  onCapture: (file: File) => void;
  disabled?: boolean;
};

type CameraState = "idle" | "starting" | "live" | "denied" | "unsupported";

export default function CameraCapture({ onCapture, disabled }: Props) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const galleryCameraRef = useRef<HTMLInputElement>(null);
  const [cameraState, setCameraState] = useState<CameraState>("idle");
  const [message, setMessage] = useState<string | null>(null);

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
    if (disabled) return;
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
          "Camera access was blocked. Allow camera in browser settings, or choose a photo from your gallery below.",
        );
      } else {
        setCameraState("unsupported");
        setMessage(
          "Could not open the camera on this device. Use gallery upload instead.",
        );
      }
    }
  }, [disabled, stopStream]);

  useEffect(() => {
    void startCamera();
    return () => stopStream();
  }, [startCamera, stopStream]);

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

  const onGalleryCameraPick = (f: File | undefined) => {
    if (f) onCapture(f);
  };

  return (
    <div className="space-y-4">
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

      {message && cameraState === "live" ? null : message ? (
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
            Try camera again
          </button>
        ) : null}
      </div>

      <div className="border-t border-[var(--studio-border)] pt-4 text-center">
        <p className="mb-2 text-xs text-[var(--studio-muted)]">
          On mobile you can also open the system camera
        </p>
        <input
          ref={galleryCameraRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          capture="user"
          className="hidden"
          onChange={(e) => {
            onGalleryCameraPick(e.target.files?.[0]);
            e.target.value = "";
          }}
        />
        <button
          type="button"
          disabled={disabled}
          onClick={() => galleryCameraRef.current?.click()}
          className="text-sm text-[var(--studio-gold)] hover:underline"
        >
          Take photo with device camera app
        </button>
      </div>
    </div>
  );
}