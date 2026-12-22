import { unstable_noStore as noStore } from "next/cache";
import { NextResponse } from "next/server";
import { listAllGallerySlides } from "@/lib/sessions/store";

export async function GET() {
  noStore();
  const images = await listAllGallerySlides();
  const sessionIds = new Set(images.map((img) => img.sessionId));

  return NextResponse.json({
    totalImages: images.length,
    totalSessions: sessionIds.size,
    images,
  });
}