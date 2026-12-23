import { NextResponse } from "next/server";
import {
  canManageSession,
  resolveStudioAuthFromRequest,
} from "@/lib/auth/studio-access";
import {
  deleteSession,
  readManifest,
  sessionExists,
} from "@/lib/sessions/store";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(request: Request, context: RouteContext) {
  const { id } = await context.params;

  if (!(await sessionExists(id))) {
    return NextResponse.json({ error: "Gallery not found." }, { status: 404 });
  }

  const manifest = await readManifest(id);
  const auth = resolveStudioAuthFromRequest(request);
  const canDelete = canManageSession(manifest, auth?.employeeCode ?? null);

  return NextResponse.json({
    sessionId: manifest.id,
    createdAt: manifest.createdAt,
    originalUrl: `/api/sessions/${id}/original`,
    canDelete,
    images: manifest.images.map((img) => ({
      index: img.index,
      label: img.label,
      variantId: img.variantId,
      url: `/api/sessions/${id}/images/${img.index}`,
      canDelete,
    })),
  });
}

export async function DELETE(request: Request, context: RouteContext) {
  const { id } = await context.params;

  if (!(await sessionExists(id))) {
    return NextResponse.json({ error: "Gallery not found." }, { status: 404 });
  }

  const manifest = await readManifest(id);
  const auth = resolveStudioAuthFromRequest(request);
  if (!canManageSession(manifest, auth?.employeeCode ?? null)) {
    return NextResponse.json(
      { error: "You can only delete your own uploads." },
      { status: 403 },
    );
  }

  await deleteSession(id);
  return NextResponse.json({ ok: true, sessionId: id });
}