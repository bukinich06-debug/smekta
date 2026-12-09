'use client';

/** Max long side after resize (px). */
const MAX_EDGE = 2000;
/** JPEG quality for canvas encode. */
const JPEG_QUALITY = 0.85;
/** Soft cap for the payload sent to the server (under Vercel 4.5 MB body limit). */
export const MAX_UPLOAD_BODY_BYTES = 4 * 1024 * 1024;

const IMAGE_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/heic',
  'image/heif',
  'image/webp',
]);

const isCompressibleImage = (file: File) => {
  if (IMAGE_TYPES.has(file.type)) return true;
  const name = file.name.toLowerCase();
  return /\.(jpe?g|png|heic|heif|webp)$/.test(name);
};

const toJpegName = (name: string) => {
  const base = name.replace(/\.[^.]+$/, '') || 'image';
  return `${base}.jpg`;
};

/**
 * Resize/re-encode images for upload. PDFs and non-images are returned unchanged.
 * On failure or if the result is larger than the original, returns the original file.
 */
export const compressImageForUpload = async (file: File): Promise<File> => {
  if (file.type === 'application/pdf' || !isCompressibleImage(file)) return file;

  try {
    const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
    try {
      const { width, height } = bitmap;
      if (!width || !height) return file;

      const scale = Math.min(1, MAX_EDGE / Math.max(width, height));
      const targetW = Math.max(1, Math.round(width * scale));
      const targetH = Math.max(1, Math.round(height * scale));

      const canvas = document.createElement('canvas');
      canvas.width = targetW;
      canvas.height = targetH;
      const ctx = canvas.getContext('2d');
      if (!ctx) return file;

      ctx.drawImage(bitmap, 0, 0, targetW, targetH);

      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob((b) => resolve(b), 'image/jpeg', JPEG_QUALITY)
      );

      if (!blob) return file;
      if (blob.size >= file.size && scale === 1) return file;

      return new File([blob], toJpegName(file.name), {
        type: 'image/jpeg',
        lastModified: Date.now(),
      });
    } finally {
      bitmap.close();
    }
  } catch {
    return file;
  }
};

export const prepareFileForUpload = async (file: File): Promise<File> => {
  const prepared = await compressImageForUpload(file);
  if (prepared.size > MAX_UPLOAD_BODY_BYTES) {
    throw new Error('Файл слишком большой для загрузки');
  }
  return prepared;
};

export const messageForUploadStatus = (status: number, fallback: string) => {
  if (status === 413) return 'Файл слишком большой для загрузки';
  return fallback;
};
