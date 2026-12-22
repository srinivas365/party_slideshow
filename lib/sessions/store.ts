import fs from "node:fs/promises";
import path from "node:path";
import { getSessionTtlMs } from "@/lib/config";

export type SessionImageEntry = {
  index: number;
  label: string;
  variantId: string;
  filename: string;
};

export type SessionManifest = {
  id: string;
  createdAt: string;
  originalMimeType: string;
  originalFilename: string;
  images: SessionImageEntry[];
};

const DATA_ROOT = path.join(process.cwd(), ".data", "sessions");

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
): Promise<void> {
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
  };
  await fs.writeFile(manifestPath(sessionId), JSON.stringify(manifest, null, 2));
}

export async function appendSessionImage(
  sessionId: string,
  entry: SessionImageEntry,
  pngBuffer: Buffer,
): Promise<void> {
  const dir = sessionDir(sessionId);
  await fs.writeFile(path.join(dir, entry.filename), pngBuffer);
  const manifest = await readManifest(sessionId);
  manifest.images.push(entry);
  await fs.writeFile(manifestPath(sessionId), JSON.stringify(manifest, null, 2));
}

export async function readManifest(
  sessionId: string,
): Promise<SessionManifest> {
  const raw = await fs.readFile(manifestPath(sessionId), "utf8");
  return JSON.parse(raw) as SessionManifest;
}

export async function sessionExists(sessionId: string): Promise<boolean> {
  try {
    await fs.access(manifestPath(sessionId));
    return true;
  } catch {
    return false;
  }
}

export async function readSessionFile(
  sessionId: string,
  filename: string,
): Promise<Buffer> {
  const filePath = path.join(sessionDir(sessionId), filename);
  await fs.access(filePath);
  return fs.readFile(filePath);
}

export async function pruneExpiredSessions(): Promise<void> {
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
  return "image/jpeg";
}

export type GallerySlide = {
  id: string;
  sessionId: string;
  sessionCreatedAt: string;
  index: number;
  label: string;
  variantId: string;
  url: string;
  originalUrl: string;
};

export async function listAllGallerySlides(): Promise<GallerySlide[]> {
  await pruneExpiredSessions();

  let entries: string[];
  try {
    entries = await fs.readdir(DATA_ROOT);
  } catch {
    return [];
  }

  const slides: GallerySlide[] = [];

  for (const sessionId of entries) {
    try {
      const manifest = await readManifest(sessionId);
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