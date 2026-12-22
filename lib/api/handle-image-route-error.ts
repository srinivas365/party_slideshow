import { NextResponse } from "next/server";
import { ImageGenerationError } from "@/lib/image/error";

export function handleImageRouteError(
  err: unknown,
  logLabel: string,
): NextResponse {
  if (err instanceof ImageGenerationError) {
    return NextResponse.json({ error: err.message }, { status: err.status });
  }
  if (
    err instanceof Error &&
    (err.message.includes("OPENAI_API_KEY") ||
      err.message.includes("GEMINI_API_KEY") ||
      err.message.includes("Configure OPENAI_API_KEY"))
  ) {
    return NextResponse.json(
      {
        error:
          "Server is missing image API keys. Set OPENAI_API_KEY or GEMINI_API_KEY in .env.local.",
      },
      { status: 500 },
    );
  }
  console.error(logLabel, err);
  return NextResponse.json(
    { error: "Failed to create red carpet gallery." },
    { status: 500 },
  );
}