export type SessionImageEntry = {
  index: number;
  label: string;
  variantId: string;
  filename: string;
};

/** Randomly chosen looks for this upload (indices 0 … N-1). */
export type SessionPlannedVariant = {
  index: number;
  label: string;
  variantId: string;
};

export type SessionManifest = {
  id: string;
  createdAt: string;
  originalMimeType: string;
  originalFilename: string;
  images: SessionImageEntry[];
  plannedVariants?: SessionPlannedVariant[];
  /** SHA-256 of studio access code; set on upload. */
  ownerCodeHash?: string;
};

export type GallerySlide = {
  id: string;
  sessionId: string;
  sessionCreatedAt: string;
  index: number;
  label: string;
  variantId: string;
  url: string;
  originalUrl: string;
  canDelete?: boolean;
};