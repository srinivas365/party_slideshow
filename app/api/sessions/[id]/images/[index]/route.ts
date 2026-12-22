import { NextResponse } from "next/server";
import {
  contentTypeForFilename,
  readManifest,
  readSessionFile,
  sessionExists,
} from "@/lib/sessions/store";

type RouteContext = {
  params: Promise<{ id: string; index: string }>;
};

export async function GET(_request: Request, context: RouteContext) {
  const { id, index: indexRaw } = await context.params;
  const index = Number.parseInt(indexRaw, 10);

  if (!(await sessionExists(id)) || !Number.isFinite(index)) {
    return NextResponse.json({ error: "Image not found." }, { status: 404 });
  }

  const manifest = await readManifest(id);
  const entry = manifest.images.find((img) => img.index === index);
  if (!entry) {
    return NextResponse.json({ error: "Image not found." }, { status: 404 });
  }

  const data = await readSessionFile(id, entry.filename);
  return new NextResponse(new Uint8Array(data), {
    headers: {
      "Content-Type": contentTypeForFilename(entry.filename),
      "Cache-Control": "private, max-age=3600",
    },
  });
}