import { unstable_noStore as noStore } from "next/cache";
import { NextResponse } from "next/server";
import {
  canManageSession,
  resolveStudioAuthFromRequest,
} from "@/lib/auth/studio-access";
import { listAllGallerySlides, readManifest } from "@/lib/sessions/store";

export async function GET(request: Request) {
  noStore();
  const auth = resolveStudioAuthFromRequest(request);
  const employeeCode = auth?.employeeCode ?? null;
  const images = await listAllGallerySlides();
  const sessionIds = new Set(images.map((img) => img.sessionId));

  const canManageBySession = new Map<string, boolean>();
  const enriched = await Promise.all(
    images.map(async (img) => {
      let canDelete = canManageBySession.get(img.sessionId);
      if (canDelete === undefined) {
        try {
          const manifest = await readManifest(img.sessionId);
          canDelete = canManageSession(manifest, employeeCode);
        } catch {
          canDelete = false;
        }
        canManageBySession.set(img.sessionId, canDelete);
      }
      return { ...img, canDelete };
    }),
  );

  return NextResponse.json({
    totalImages: enriched.length,
    totalSessions: sessionIds.size,
    images: enriched,
  });
}