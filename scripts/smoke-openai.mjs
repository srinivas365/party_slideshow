/**
 * One-shot OpenAI image edit smoke test. Loads .env.local from project root.
 * Usage: node --env-file=.env.local scripts/smoke-openai.mjs [path-to-photo.jpg]
 */
import fs from "node:fs";
import OpenAI from "openai";
import { toFile } from "openai/uploads";

const key = process.env.OPENAI_API_KEY?.trim();
if (!key) {
  console.error("Set OPENAI_API_KEY in .env.local first.");
  process.exit(1);
}

const model = process.env.OPENAI_IMAGE_MODEL ?? "gpt-image-2.6-flare";
const inputPath = process.argv[2];
if (!inputPath || !fs.existsSync(inputPath)) {
  console.error("Usage: node --env-file=.env.local scripts/smoke-openai.mjs <photo.jpg>");
  process.exit(1);
}

const client = new OpenAI({ apiKey: key });
const buffer = fs.readFileSync(inputPath);
const upload = await toFile(buffer, "upload.jpg", { type: "image/jpeg" });

console.log(`Calling images.edit model=${model}…`);

const response = await client.images.edit({
  model,
  image: upload,
  prompt:
    "Place the people in this photo on a Hollywood red carpet premiere with spotlights. Preserve faces exactly.",
  quality: "high",
  size: "auto",
  output_format: "png",
  ...(model.startsWith("gpt-image-1") ? { input_fidelity: "high" } : {}),
});

const b64 = response.data?.[0]?.b64_json;
if (!b64) {
  console.error("No image in response:", response);
  process.exit(1);
}

const out = "smoke-openai-output.png";
fs.writeFileSync(out, Buffer.from(b64, "base64"));
console.log(`Wrote ${out}`);