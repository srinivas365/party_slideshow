import { head, put } from "@vercel/blob";
import { NextResponse } from "next/server";
import {
  getBlobReadWriteToken,
  getBlobSdkOptions,
  isBlobStorageConfigured,
} from "@/lib/blob/auth";
import { unstable_noStore as noStore } from "next/cache";

export async function GET() {
  noStore();
  if (!isBlobStorageConfigured()) {
    return NextResponse.json(
      {
        ok: false,
        store: "party-slideshow-blob",
        error:
          'Blob not configured. In Vercel: Storage → party-slideshow-blob → Connect to project → Redeploy.',
        hasToken: Boolean(getBlobReadWriteToken()),
      },
      { status: 503 },
    );
  }

  const pathname = "health/ping.txt";
  try {
    await put(pathname, `ok-${Date.now()}`, {
      access: "private",
      allowOverwrite: true,
      contentType: "text/plain",
      ...getBlobSdkOptions(),
    });
    await head(pathname, getBlobSdkOptions());
    return NextResponse.json({
      ok: true,
      store: "party-slideshow-blob",
      pathname,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Blob check failed";
    return NextResponse.json(
      { ok: false, store: "party-slideshow-blob", error: message },
      { status: 500 },
    );
  }
}