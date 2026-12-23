import fs from "node:fs/promises";
import path from "node:path";
import { getSessionTtlMs } from "@/lib/config";
import { isBlobStorageConfigured } from "@/lib/blob/auth";
import {
  blobAppendSessionImage,
  blobCreateSession,
  blobDeleteSession,
  blobDeleteSessionImage,
  blobListSessionIds,
  blobPruneExpiredSessions,
  blobReadManifest,
  blobReadSessionFile,
  blobSessionExists,
} from "@/lib/sessions/blob-store";
import type {
  GallerySlide,
  SessionImageEntry,
  SessionManifest,
  SessionPlannedVariant,
} from "@/lib/sessions/store-types";

export type { GallerySlide, SessionImageEntry, SessionManifest };

const DATA_ROOT = path.join(process.cwd(), ".data", "sessions");

/** Blob only when a read-write token exists (never throw during `next build`). */
function useBlobStorage(): boolean {
  return isBlobStorageConfigured();
}

export function sessionDir(sessionId: string): string {
  return path.join(DATA_ROOT, sessionId);
}

export function manifestPath(sessionId: string): string {
  return path.join(sessionDir(sessionId), "manifest.json");
}

async function ensureDir(dir: string): Promise<void> {
  await fs.mkdir(dir, { recursive: true });
}

export async function createSession(
  sessionId: string,
  originalBuffer: Buffer,
  originalMimeType: string,
  plannedVariants?: SessionPlannedVariant[],
  ownerCodeHash?: string,
): Promise<void> {
  if (useBlobStorage()) {
    return blobCreateSession(
      sessionId,
      originalBuffer,
      originalMimeType,
      plannedVariants,
      ownerCodeHash,
    );
  }

  const dir = sessionDir(sessionId);
  await ensureDir(dir);

  const ext =
    originalMimeType === "image/png"
      ? "png"
      : originalMimeType === "image/webp"
        ? "webp"
        : "jpg";

  const originalFilename = `original.${ext}`;
  await fs.writeFile(path.join(dir, originalFilename), originalBuffer);

  const manifest: SessionManifest = {
    id: sessionId,
    createdAt: new Date().toISOString(),
    originalMimeType,
    originalFilename,
    images: [],
    ...(plannedVariants?.length ? { plannedVariants } : {}),
    ...(ownerCodeHash ? { ownerCodeHash } : {}),
  };
  await fs.writeFile(manifestPath(sessionId), JSON.stringify(manifest, null, 2));
}

export async function appendSessionImage(
  sessionId: string,
  entry: SessionImageEntry,
  pngBuffer: Buffer,
): Promise<void> {
  if (useBlobStorage()) {
    return blobAppendSessionImage(sessionId, entry, pngBuffer);
  }

  const dir = sessionDir(sessionId);
  await fs.writeFile(path.join(dir, entry.filename), pngBuffer);
  const manifest = await readManifest(sessionId);
  manifest.images.push(entry);
  await fs.writeFile(manifestPath(sessionId), JSON.stringify(manifest, null, 2));
}

export async function readManifest(
  sessionId: string,
): Promise<SessionManifest> {
  if (useBlobStorage()) {
    return blobReadManifest(sessionId);
  }
  const raw = await fs.readFile(manifestPath(sessionId), "utf8");
  return JSON.parse(raw) as SessionManifest;
}

export async function sessionExists(sessionId: string): Promise<boolean> {
  if (useBlobStorage()) {
    return blobSessionExists(sessionId);
  }
  try {
    await fs.access(manifestPath(sessionId));
    return true;
  } catch {
    return false;
  }
}

export async function deleteSessionImage(
  sessionId: string,
  index: number,
): Promise<boolean> {
  if (useBlobStorage()) {
    return blobDeleteSessionImage(sessionId, index);
  }

  const manifest = await readManifest(sessionId);
  const entry = manifest.images.find((img) => img.index === index);
  if (!entry) return false;

  const filePath = path.join(sessionDir(sessionId), entry.filename);
  try {
    await fs.unlink(filePath);
  } catch {
    /* file may already be missing */
  }
  manifest.images = manifest.images.filter((img) => img.index !== index);
  await fs.writeFile(manifestPath(sessionId), JSON.stringify(manifest, null, 2));
  return true;
}

export async function deleteSession(sessionId: string): Promise<void> {
  if (useBlobStorage()) {
    return blobDeleteSession(sessionId);
  }
  try {
    await fs.rm(sessionDir(sessionId), { recursive: true, force: true });
  } catch {
    /* ignore */
  }
}

export async function readSessionFile(
  sessionId: string,
  filename: string,
): Promise<Buffer> {
  if (useBlobStorage()) {
    return blobReadSessionFile(sessionId, filename);
  }
  const filePath = path.join(sessionDir(sessionId), filename);
  await fs.access(filePath);
  return fs.readFile(filePath);
}

export async function pruneExpiredSessions(): Promise<void> {
  if (useBlobStorage()) {
    return blobPruneExpiredSessions();
  }

  const ttl = getSessionTtlMs();
  const now = Date.now();
  let entries: string[];
  try {
    entries = await fs.readdir(DATA_ROOT);
  } catch {
    return;
  }

  await Promise.all(
    entries.map(async (id) => {
      try {
        const manifest = await readManifest(id);
        const created = Date.parse(manifest.createdAt);
        if (Number.isFinite(created) && now - created > ttl) {
          await fs.rm(sessionDir(id), { recursive: true, force: true });
        }
      } catch {
        /* ignore corrupt sessions */
      }
    }),
  );
}

export function contentTypeForFilename(filename: string): string {
  if (filename.endsWith(".png")) return "image/png";
  if (filename.endsWith(".webp")) return "image/webp";
  if (filename.endsWith(".json")) return "application/json";
  return "image/jpeg";
}

export type GalleryListFilter = {
  ownerCodeHash?: string;
};

export async function listGallerySlides(
  filter?: GalleryListFilter,
): Promise<GallerySlide[]> {
  await pruneExpiredSessions();

  let entries: string[];
  if (useBlobStorage()) {
    entries = await blobListSessionIds();
  } else {
    try {
      entries = await fs.readdir(DATA_ROOT);
    } catch {
      return [];
    }
  }

  const slides: GallerySlide[] = [];

  for (const sessionId of entries) {
    try {
      const manifest = await readManifest(sessionId);
      if (
        filter?.ownerCodeHash &&
        manifest.ownerCodeHash !== filter.ownerCodeHash
      ) {
        continue;
      }
      for (const img of manifest.images) {
        slides.push({
          id: `${sessionId}-${img.index}`,
          sessionId,
          sessionCreatedAt: manifest.createdAt,
          index: img.index,
          label: img.label,
          variantId: img.variantId,
          url: `/api/sessions/${sessionId}/images/${img.index}`,
          originalUrl: `/api/sessions/${sessionId}/original`,
        });
      }
    } catch {
      /* skip invalid session folders */
    }
  }

  slides.sort((a, b) => {
    const tb = Date.parse(b.sessionCreatedAt);
    const ta = Date.parse(a.sessionCreatedAt);
    if (Number.isFinite(tb) && Number.isFinite(ta) && tb !== ta) {
      return tb - ta;
    }
    if (a.sessionId !== b.sessionId) {
      return b.sessionId.localeCompare(a.sessionId);
    }
    return a.index - b.index;
  });

  return slides;
}

export async function listAllGallerySlides(): Promise<GallerySlide[]> {
  return listGallerySlides();
}