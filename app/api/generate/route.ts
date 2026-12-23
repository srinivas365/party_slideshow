import { randomUUID } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import {
  ALLOWED_UPLOAD_MIME,
  MAX_UPLOAD_BYTES,
  getRedCarpetVariantCount,
} from "@/lib/config";
import { handleImageRouteError } from "@/lib/api/handle-image-route-error";
import {
  hashEmployeeCode,
  resolveStudioAuthFromRequest,
} from "@/lib/auth/studio-access";
import { pickRandomVariants } from "@/lib/prompts/red-carpet";
import { createSession, pruneExpiredSessions } from "@/lib/sessions/store";

export async function POST(request: NextRequest) {
  try {
    await pruneExpiredSessions();

    const form = await request.formData();
    const file = form.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "Missing image file." }, { status: 400 });
    }

    if (!ALLOWED_UPLOAD_MIME.has(file.type)) {
      return NextResponse.json(
        { error: "Unsupported format. Use JPEG, PNG, or WebP." },
        { status: 400 },
      );
    }

    if (file.size > MAX_UPLOAD_BYTES) {
      return NextResponse.json(
        { error: "Image is too large. Maximum size is 10 MB." },
        { status: 400 },
      );
    }

    const auth = resolveStudioAuthFromRequest(request);
    if (!auth) {
      return NextResponse.json(
        { error: "Studio access and a 4-digit employee code are required." },
        { status: 401 },
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const sessionId = randomUUID();
    const selected = pickRandomVariants(getRedCarpetVariantCount());
    const plannedVariants = selected.map((v, index) => ({
      index,
      label: v.label,
      variantId: v.id,
    }));

    await createSession(
      sessionId,
      buffer,
      file.type,
      plannedVariants,
      hashEmployeeCode(auth.employeeCode),
    );

    return NextResponse.json({
      sessionId,
      originalUrl: `/api/sessions/${sessionId}/original`,
      variantCount: plannedVariants.length,
      variants: plannedVariants,
    });
  } catch (err) {
    return handleImageRouteError(err, "POST /api/generate");
  }
}