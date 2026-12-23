import { unstable_noStore as noStore } from "next/cache";
import { NextResponse } from "next/server";
import {
  hashDeviceId,
  resolveStudioAuthFromRequest,
} from "@/lib/auth/studio-access";
import { listGallerySlides } from "@/lib/sessions/store";

export async function GET(request: Request) {
  noStore();
  const auth = resolveStudioAuthFromRequest(request);
  if (!auth) {
    return NextResponse.json(
      { error: "Studio access required." },
      { status: 401 },
    );
  }

  const ownerCodeHash = hashDeviceId(auth.deviceId);
  const images = await listGallerySlides({ ownerCodeHash });
  const sessionIds = new Set(images.map((img) => img.sessionId));
  const enriched = images.map((img) => ({ ...img, canDelete: true }));

  return NextResponse.json({
    totalImages: enriched.length,
    totalSessions: sessionIds.size,
    images: enriched,
  });
}