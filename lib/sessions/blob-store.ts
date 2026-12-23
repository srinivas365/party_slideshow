import { del, get, head, list, put } from "@vercel/blob";
import {
  assertBlobStorageConfigured,
  getBlobSdkOptions,
} from "@/lib/blob/auth";
import { getSessionTtlMs } from "@/lib/config";
import type {
  SessionImageEntry,
  SessionManifest,
  SessionPlannedVariant,
} from "@/lib/sessions/store-types";

function blobPath(sessionId: string, filename: string): string {
  return `sessions/${sessionId}/${filename}`;
}

function ttlDaysFromConfig(): number | undefined {
  const hours = getSessionTtlMs() / (60 * 60 * 1000);
  const days = Math.ceil(hours / 24);
  if (days < 1) return 1;
  if (days > 730) return 730;
  return days;
}

async function streamToBuffer(
  stream: ReadableStream<Uint8Array>,
): Promise<Buffer> {
  const reader = stream.getReader();
  const chunks: Uint8Array[] = [];
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    if (value) chunks.push(value);
  }
  return Buffer.concat(chunks);
}

function blobPutOptions(contentType: string, ttlDays?: number) {
  return {
    access: "private" as const,
    allowOverwrite: true,
    contentType,
    ttlDays,
    ...getBlobSdkOptions(),
  };
}

export async function blobCreateSession(
  sessionId: string,
  originalBuffer: Buffer,
  originalMimeType: string,
  plannedVariants?: SessionPlannedVariant[],
  ownerCodeHash?: string,
): Promise<void> {
  assertBlobStorageConfigured();
  const ext =
    originalMimeType === "image/png"
      ? "png"
      : originalMimeType === "image/webp"
        ? "webp"
        : "jpg";
  const originalFilename = `original.${ext}`;
  const ttlDays = ttlDaysFromConfig();

  await put(
    blobPath(sessionId, originalFilename),
    originalBuffer,
    blobPutOptions(originalMimeType, ttlDays),
  );

  const manifest: SessionManifest = {
    id: sessionId,
    createdAt: new Date().toISOString(),
    originalMimeType,
    originalFilename,
    images: [],
    ...(plannedVariants?.length ? { plannedVariants } : {}),
    ...(ownerCodeHash ? { ownerCodeHash } : {}),
  };
  await put(
    blobPath(sessionId, "manifest.json"),
    JSON.stringify(manifest, null, 2),
    blobPutOptions("application/json", ttlDays),
  );
}

export async function blobAppendSessionImage(
  sessionId: string,
  entry: SessionImageEntry,
  pngBuffer: Buffer,
): Promise<void> {
  const ttlDays = ttlDaysFromConfig();
  await put(
    blobPath(sessionId, entry.filename),
    pngBuffer,
    blobPutOptions("image/png", ttlDays),
  );
  const manifest = await blobReadManifest(sessionId);
  manifest.images.push(entry);
  await put(
    blobPath(sessionId, "manifest.json"),
    JSON.stringify(manifest, null, 2),
    blobPutOptions("application/json", ttlDays),
  );
}

export async function blobReadManifest(
  sessionId: string,
): Promise<SessionManifest> {
  const raw = await blobReadSessionFile(sessionId, "manifest.json");
  return JSON.parse(raw.toString("utf8")) as SessionManifest;
}

export async function blobSessionExists(sessionId: string): Promise<boolean> {
  try {
    await head(blobPath(sessionId, "manifest.json"), getBlobSdkOptions());
    return true;
  } catch {
    return false;
  }
}

export async function blobReadSessionFile(
  sessionId: string,
  filename: string,
): Promise<Buffer> {
  const result = await get(blobPath(sessionId, filename), {
    access: "private",
    ...getBlobSdkOptions(),
  });
  if (!result?.stream) {
    throw new Error(`Session file not found: ${filename}`);
  }
  return streamToBuffer(result.stream);
}

export async function blobListSessionIds(): Promise<string[]> {
  const ids = new Set<string>();
  let cursor: string | undefined;

  do {
    const page = await list({
      prefix: "sessions/",
      cursor,
      limit: 1000,
      ...getBlobSdkOptions(),
    });
    for (const item of page.blobs) {
      const match = item.pathname.match(/^sessions\/([^/]+)\//);
      if (match) ids.add(match[1]);
    }
    cursor = page.hasMore ? page.cursor : undefined;
  } while (cursor);

  return [...ids];
}

export async function blobDeleteSessionImage(
  sessionId: string,
  index: number,
): Promise<boolean> {
  const manifest = await blobReadManifest(sessionId);
  const entry = manifest.images.find((img) => img.index === index);
  if (!entry) return false;

  await del(blobPath(sessionId, entry.filename), getBlobSdkOptions());
  manifest.images = manifest.images.filter((img) => img.index !== index);
  const ttlDays = ttlDaysFromConfig();
  await put(
    blobPath(sessionId, "manifest.json"),
    JSON.stringify(manifest, null, 2),
    blobPutOptions("application/json", ttlDays),
  );
  return true;
}

export async function blobDeleteSession(sessionId: string): Promise<void> {
  let manifest: SessionManifest;
  try {
    manifest = await blobReadManifest(sessionId);
  } catch {
    return;
  }

  const toDelete = [
    blobPath(sessionId, "manifest.json"),
    blobPath(sessionId, manifest.originalFilename),
    ...manifest.images.map((img) => blobPath(sessionId, img.filename)),
  ];
  await del(toDelete, getBlobSdkOptions());
}

export async function blobPruneExpiredSessions(): Promise<void> {
  const ttl = getSessionTtlMs();
  const now = Date.now();
  const ids = await blobListSessionIds();
  await Promise.all(
    ids.map(async (id) => {
      try {
        const manifest = await blobReadManifest(id);
        const created = Date.parse(manifest.createdAt);
        if (Number.isFinite(created) && now - created > ttl) {
          const toDelete = [
            blobPath(id, "manifest.json"),
            blobPath(id, manifest.originalFilename),
            ...manifest.images.map((img) => blobPath(id, img.filename)),
          ];
          await del(toDelete, getBlobSdkOptions());
        }
      } catch {
        /* ignore */
      }
    }),
  );
}