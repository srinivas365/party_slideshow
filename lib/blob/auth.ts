/** Vercel injects tokens when a Blob store is linked to the project. */
const NAMED_TOKEN_KEYS = [
  "BLOB_READ_WRITE_TOKEN",
  "party_slideshow_blob_READ_WRITE_TOKEN",
  "PARTY_SLIDESHOW_BLOB_READ_WRITE_TOKEN",
  "BLOB_READ_WRITE_TOKEN_PARTY_SLIDESHOW_BLOB",
] as const;

export function getBlobReadWriteToken(): string | undefined {
  for (const key of NAMED_TOKEN_KEYS) {
    const value = process.env[key]?.trim();
    if (value) return value;
  }

  for (const [key, value] of Object.entries(process.env)) {
    if (!value?.trim()) continue;
    if (!key.includes("READ_WRITE_TOKEN")) continue;
    if (
      key.toLowerCase().includes("party") ||
      key.toLowerCase().includes("slideshow")
    ) {
      return value.trim();
    }
  }

  return undefined;
}

/** Passed to @vercel/blob SDK calls (token and optional store id). */
export function getBlobSdkOptions(): {
  token?: string;
  storeId?: string;
} {
  const token = getBlobReadWriteToken();
  const storeId = process.env.BLOB_STORE_ID?.trim();
  const opts: { token?: string; storeId?: string } = {};
  if (token) opts.token = token;
  if (storeId) opts.storeId = storeId;
  return opts;
}

export function isBlobStorageConfigured(): boolean {
  if (getBlobReadWriteToken()) return true;
  if (process.env.VERCEL && process.env.BLOB_STORE_ID?.trim()) return true;
  return false;
}

export function assertBlobStorageConfigured(): void {
  if (isBlobStorageConfigured()) return;
  if (process.env.VERCEL) {
    throw new Error(
      'Link Blob store "party-slideshow-blob" to this Vercel project (Storage tab), then redeploy so BLOB_READ_WRITE_TOKEN is set.',
    );
  }
}