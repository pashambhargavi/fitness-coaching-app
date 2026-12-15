const MAX_PHOTO_BYTES = 2 * 1024 * 1024; // 2MB

const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
]);

/**
 * Converts an uploaded image File into a validated base64 data URL
 * so uploads work on read-only serverless hosts like Vercel.
 */
export async function fileToDataUrl(file: File): Promise<string> {
  if (file.size > MAX_PHOTO_BYTES) {
    throw new Error("Photo must be 2MB or smaller.");
  }

  const mime = file.type.toLowerCase();
  if (!ALLOWED_MIME_TYPES.has(mime)) {
    throw new Error("Only JPG, PNG, or WebP images are supported.");
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const normalizedMime = mime === "image/jpg" ? "image/jpeg" : mime;
  return `data:${normalizedMime};base64,${buffer.toString("base64")}`;
}
