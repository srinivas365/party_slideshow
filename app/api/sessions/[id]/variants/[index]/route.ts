import { NextResponse } from "next/server";
import {
  canManageSession,
  resolveStudioAuthFromRequest,
} from "@/lib/auth/studio-access";
import { handleImageRouteError } from "@/lib/api/handle-image-route-error";
import { generateRedCarpetImage } from "@/lib/image/generate";
import { resolveVariantForSession } from "@/lib/prompts/red-carpet";
import {
  appendSessionImage,
  readManifest,
  readSessionFile,
  sessionExists,
} from "@/lib/sessions/store";
export const maxDuration = 180;

type RouteContext = {
  params: Promise<{ id: string; index: string }>;
};

export async function POST(request: Request, context: RouteContext) {
  const { id: sessionId, index: indexRaw } = await context.params;
  const index = Number.parseInt(indexRaw, 10);

  if (!(await sessionExists(sessionId)) || !Number.isFinite(index)) {
    return NextResponse.json({ error: "Session not found." }, { status: 404 });
  }

  try {
    const manifest = await readManifest(sessionId);
    const auth = resolveStudioAuthFromRequest(request);
    if (!canManageSession(manifest, auth?.employeeCode ?? null)) {
      return NextResponse.json(
        { error: "Not allowed to generate for this upload." },
        { status: 403 },
      );
    }
    const variant = resolveVariantForSession(manifest, index);
    if (!variant) {
      return NextResponse.json({ error: "Invalid variant index." }, { status: 400 });
    }
    const existing = manifest.images.find((img) => img.index === index);
    if (existing) {
      return NextResponse.json({
        index,
        label: existing.label,
        url: `/api/sessions/${sessionId}/images/${index}`,
        skipped: true,
      });
    }

    const started = Date.now();
    console.log(
      `[generate] session=${sessionId} variant=${index} (${variant.label}) start`,
    );

    const originalBuffer = await readSessionFile(
      sessionId,
      manifest.originalFilename,
    );
    const pngBuffer = await generateRedCarpetImage(
      originalBuffer,
      manifest.originalMimeType,
      variant.prompt,
    );

    const filename = `${index}.png`;
    await appendSessionImage(
      sessionId,
      {
        index,
        label: variant.label,
        variantId: variant.id,
        filename,
      },
      pngBuffer,
    );

    const elapsedSec = ((Date.now() - started) / 1000).toFixed(1);
    console.log(
      `[generate] session=${sessionId} variant=${index} done in ${elapsedSec}s`,
    );

    return NextResponse.json({
      index,
      label: variant.label,
      url: `/api/sessions/${sessionId}/images/${index}`,
    });
  } catch (err) {
    return handleImageRouteError(
      err,
      `POST /api/sessions/${sessionId}/variants/${index}`,
    );
  }
}