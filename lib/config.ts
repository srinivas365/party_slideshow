export type ResolvedImageProvider = "openai" | "gemini";

function readInt(name: string, fallback: number): number {
  const raw = process.env[name];
  if (!raw) return fallback;
  const n = Number.parseInt(raw, 10);
  return Number.isFinite(n) ? n : fallback;
}

function hasOpenAiKey(): boolean {
  return Boolean(process.env.OPENAI_API_KEY?.trim());
}

function hasGeminiKey(): boolean {
  return Boolean(process.env.GEMINI_API_KEY?.trim());
}

export function getOpenAiApiKey(): string {
  const key = process.env.OPENAI_API_KEY?.trim();
  if (!key) {
    throw new Error("OPENAI_API_KEY is not configured");
  }
  return key;
}

export function getOpenAiImageModel(): string {
  return process.env.OPENAI_IMAGE_MODEL ?? "gpt-image-2.6-flare";
}

export function getImageProvider(): ResolvedImageProvider {
  const mode = (process.env.IMAGE_PROVIDER ?? "auto").toLowerCase();
  if (mode === "openai") {
    if (!hasOpenAiKey()) {
      throw new Error("OPENAI_API_KEY is not configured");
    }
    return "openai";
  }
  if (mode === "gemini") {
    if (!hasGeminiKey()) {
      throw new Error("GEMINI_API_KEY is not configured");
    }
    return "gemini";
  }
  if (mode !== "auto") {
    throw new Error(
      'IMAGE_PROVIDER must be "openai", "gemini", or "auto" (default)',
    );
  }
  if (hasOpenAiKey()) return "openai";
  if (hasGeminiKey()) return "gemini";
  throw new Error(
    "Configure OPENAI_API_KEY (recommended) or GEMINI_API_KEY in .env.local",
  );
}

export function getGeminiApiKey(): string {
  const key = process.env.GEMINI_API_KEY?.trim();
  if (!key) {
    throw new Error("GEMINI_API_KEY is not configured");
  }
  return key;
}

export function getGeminiImageModel(): string {
  return process.env.GEMINI_IMAGE_MODEL ?? "gemini-2.5-flash-image";
}

export function getRedCarpetPromptPoolSize(): number {
  return 20;
}

export function getRedCarpetVariantCount(): number {
  const n = readInt("RED_CARPET_VARIANT_COUNT", 4);
  const max = getRedCarpetPromptPoolSize();
  return Math.min(Math.max(n, 1), max);
}

export function getSessionTtlMs(): number {
  const hours = readInt("SESSION_TTL_HOURS", 24);
  return hours * 60 * 60 * 1000;
}

export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;

export const ALLOWED_UPLOAD_MIME = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
]);