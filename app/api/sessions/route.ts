import { NextResponse } from "next/server";
import { listAllGallerySlides } from "@/lib/sessions/store";

export async function GET() {
  const images = await listAllGallerySlides();
  const sessionIds = new Set(images.map((img) => img.sessionId));

  return NextResponse.json({
    totalImages: images.length,
    totalSessions: sessionIds.size,
    images,
  });
}