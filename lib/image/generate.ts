import { getImageProvider } from "@/lib/config";
import { generateRedCarpetImage as generateWithGemini } from "@/lib/gemini/image-edit";
import { generateRedCarpetImage as generateWithOpenAi } from "@/lib/openai/image-edit";

export { ImageGenerationError } from "@/lib/image/error";

export async function generateRedCarpetImage(
  imageBuffer: Buffer,
  mimeType: string,
  prompt: string,
): Promise<Buffer> {
  const provider = getImageProvider();
  if (provider === "openai") {
    return generateWithOpenAi(imageBuffer, mimeType, prompt);
  }
  return generateWithGemini(imageBuffer, mimeType, prompt);
}