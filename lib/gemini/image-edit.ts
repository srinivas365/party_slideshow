import { GoogleGenAI, Modality } from "@google/genai";
import { getGeminiApiKey, getGeminiImageModel } from "@/lib/config";
import { ImageGenerationError } from "@/lib/image/error";

function getClient(): GoogleGenAI {
  return new GoogleGenAI({ apiKey: getGeminiApiKey() });
}

function mapApiError(err: unknown): ImageGenerationError {
  const text =
    err instanceof Error ? err.message : "Image generation failed unexpectedly";
  const lower = text.toLowerCase();
  if (
    lower.includes("429") ||
    lower.includes("quota") ||
    lower.includes("rate")
  ) {
    return new ImageGenerationError(
      "Image service is busy. Please try again in a moment.",
      429,
    );
  }
  if (
    lower.includes("safety") ||
    lower.includes("blocked") ||
    lower.includes("prohibited")
  ) {
    return new ImageGenerationError(
      "This image could not be transformed due to content safety rules. Try a different photo.",
      422,
    );
  }
  return new ImageGenerationError(
    "Failed to generate red carpet image. Check your API key and model access.",
    502,
  );
}

export async function generateRedCarpetImage(
  imageBuffer: Buffer,
  mimeType: string,
  prompt: string,
): Promise<Buffer> {
  const client = getClient();
  const model = getGeminiImageModel();

  try {
    const response = await client.models.generateContent({
      model,
      contents: [
        { text: prompt },
        {
          inlineData: {
            mimeType,
            data: imageBuffer.toString("base64"),
          },
        },
      ],
      config: {
        responseModalities: [Modality.IMAGE],
      },
    });

    const parts = response.candidates?.[0]?.content?.parts ?? [];
    for (const part of parts) {
      const data = part.inlineData?.data;
      if (data) {
        return Buffer.from(data, "base64");
      }
    }

    const finish = response.candidates?.[0]?.finishReason;
    if (finish && String(finish).includes("SAFETY")) {
      throw new ImageGenerationError(
        "The model declined to generate this variant. Try another photo or variant.",
        422,
      );
    }

    throw new ImageGenerationError(
      "No image was returned from the model. Verify GEMINI_IMAGE_MODEL supports image output.",
      502,
    );
  } catch (err) {
    if (err instanceof ImageGenerationError) throw err;
    throw mapApiError(err);
  }
}