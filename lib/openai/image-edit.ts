import OpenAI from "openai";
import { toFile } from "openai/uploads";
import { ImageGenerationError } from "@/lib/image/error";
import { getOpenAiApiKey, getOpenAiImageModel } from "@/lib/config";

function getClient(): OpenAI {
  return new OpenAI({ apiKey: getOpenAiApiKey() });
}

function extensionForMime(mimeType: string): string {
  if (mimeType === "image/png") return "png";
  if (mimeType === "image/webp") return "webp";
  return "jpg";
}

function mapOpenAiError(err: unknown): ImageGenerationError {
  const text =
    err instanceof Error ? err.message : "Image generation failed unexpectedly";
  const lower = text.toLowerCase();
  if (
    lower.includes("429") ||
    lower.includes("rate") ||
    lower.includes("quota")
  ) {
    return new ImageGenerationError(
      "Image service is busy. Please try again in a moment.",
      429,
    );
  }
  if (
    lower.includes("safety") ||
    lower.includes("content_policy") ||
    lower.includes("moderation")
  ) {
    return new ImageGenerationError(
      "This image could not be transformed due to content safety rules. Try a different photo.",
      422,
    );
  }
  if (lower.includes("verification") || lower.includes("organization")) {
    return new ImageGenerationError(
      "Your OpenAI account may need verification to use GPT Image models.",
      403,
    );
  }
  return new ImageGenerationError(
    `OpenAI image edit failed: ${text}`,
    502,
  );
}

export async function generateRedCarpetImage(
  imageBuffer: Buffer,
  mimeType: string,
  prompt: string,
): Promise<Buffer> {
  const client = getClient();
  const model = getOpenAiImageModel();
  const ext = extensionForMime(mimeType);

  try {
    const upload = await toFile(imageBuffer, `upload.${ext}`, { type: mimeType });

    const response = await client.images.edit({
      model,
      image: upload,
      prompt,
      quality: "high",
      size: "auto",
      output_format: "png",
      ...(model.startsWith("gpt-image-1")
        ? { input_fidelity: "high" as const }
        : {}),
    });

    const b64 = response.data?.[0]?.b64_json;
    if (!b64) {
      throw new ImageGenerationError(
        "OpenAI returned no image data. Check OPENAI_IMAGE_MODEL and billing.",
        502,
      );
    }

    return Buffer.from(b64, "base64");
  } catch (err) {
    if (err instanceof ImageGenerationError) throw err;
    throw mapOpenAiError(err);
  }
}