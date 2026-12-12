// Shrinks and converts a photo to JPEG in the browser before upload, so large
// phone photos (or HEIC files) upload quickly and display everywhere.
export async function prepareImage(file: File, maxSide = 1800): Promise<File> {
  if (file.type === 'image/svg+xml' || file.type === 'image/gif') return file;
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext('2d')!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>(r => canvas.toBlob(r, 'image/jpeg', 0.85));
    if (!blob) return file;
    const name = (file.name.replace(/\.[^.]+$/, '') || 'image').replace(/[^\w-]+/g, '-') + '.jpg';
    return new File([blob], name, { type: 'image/jpeg' });
  } catch {
    return file;
  }
}

export const uploadError = (e: unknown) => `Upload failed: ${e instanceof Error ? e.message : 'please try again'}`;
