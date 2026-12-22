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