import { NextResponse } from "next/server";
import { ImageGenerationError } from "@/lib/image/error";
import { BlobNotFoundError } from "@vercel/blob";

function publicErrorMessage(err: unknown): string | null {
  if (!(err instanceof Error)) return null;
  const msg = err.message;
  if (
    msg.includes("OPENAI_API_KEY") ||
    msg.includes("GEMINI_API_KEY") ||
    msg.includes("Configure OPENAI_API_KEY")
  ) {
    return "Server is missing image API keys. Set OPENAI_API_KEY or GEMINI_API_KEY in Vercel Environment Variables.";
  }
  if (msg.includes("Vercel Blob is required")) return msg;
  if (msg.includes("BLOB_READ_WRITE_TOKEN")) return msg;
  if (msg.includes("EROFS") || msg.includes("read-only")) {
    return "Session storage failed on serverless. Connect Vercel Blob storage and redeploy.";
  }
  if (msg.includes("Session file not found") || err instanceof BlobNotFoundError) {
    return "Session expired or not found. Upload again.";
  }
  if (process.env.NODE_ENV !== "production" && msg) {
    return msg;
  }
  return null;
}

export function handleImageRouteError(
  err: unknown,
  logLabel: string,
): NextResponse {
  if (err instanceof ImageGenerationError) {
    return NextResponse.json({ error: err.message }, { status: err.status });
  }

  const friendly = publicErrorMessage(err);
  if (friendly) {
    const status = friendly.includes("missing") ? 500 : 503;
    return NextResponse.json({ error: friendly }, { status });
  }

  console.error(logLabel, err);
  return NextResponse.json(
    { error: "Failed to create red carpet gallery." },
    { status: 500 },
  );
}