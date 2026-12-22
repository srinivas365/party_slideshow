import { NextResponse } from "next/server";
import {
  contentTypeForFilename,
  readManifest,
  readSessionFile,
  sessionExists,
} from "@/lib/sessions/store";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(_request: Request, context: RouteContext) {
  const { id } = await context.params;

  if (!(await sessionExists(id))) {
    return NextResponse.json({ error: "Image not found." }, { status: 404 });
  }

  const manifest = await readManifest(id);
  const data = await readSessionFile(id, manifest.originalFilename);

  return new NextResponse(new Uint8Array(data), {
    headers: {
      "Content-Type":
        manifest.originalMimeType ||
        contentTypeForFilename(manifest.originalFilename),
      "Cache-Control": "private, max-age=3600",
    },
  });
}