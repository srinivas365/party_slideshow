import { NextResponse } from "next/server";
import {
  deleteSession,
  readManifest,
  sessionExists,
} from "@/lib/sessions/store";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(_request: Request, context: RouteContext) {
  const { id } = await context.params;

  if (!(await sessionExists(id))) {
    return NextResponse.json({ error: "Gallery not found." }, { status: 404 });
  }

  const manifest = await readManifest(id);

  return NextResponse.json({
    sessionId: manifest.id,
    createdAt: manifest.createdAt,
    originalUrl: `/api/sessions/${id}/original`,
    images: manifest.images.map((img) => ({
      index: img.index,
      label: img.label,
      variantId: img.variantId,
      url: `/api/sessions/${id}/images/${img.index}`,
    })),
  });
}

export async function DELETE(_request: Request, context: RouteContext) {
  const { id } = await context.params;

  if (!(await sessionExists(id))) {
    return NextResponse.json({ error: "Gallery not found." }, { status: 404 });
  }

  await deleteSession(id);
  return NextResponse.json({ ok: true, sessionId: id });
}