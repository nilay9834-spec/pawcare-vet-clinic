import { useCallback, useState } from 'react';

const BASE = (import.meta.env.VITE_API_URL ?? '').replace(/\/$/, '');

/** Uploads an image straight to Cloudinary using a short-lived signature from our API. */
export async function uploadImage(file: File): Promise<{ url: string }> {
  const sigRes = await fetch(`${BASE}/api/uploadSignature`, { method: 'POST', credentials: 'include' });
  if (!sigRes.ok) {
    const e = await sigRes.json().catch(() => null);
    throw new Error(sigRes.status === 401 ? 'Please sign in again, then retry' : e?.error ?? 'Could not start the upload');
  }
  const { cloudName, apiKey, timestamp, folder, signature } = await sigRes.json();

  const form = new FormData();
  form.append('file', file);
  form.append('api_key', apiKey);
  form.append('timestamp', String(timestamp));
  form.append('folder', folder);
  form.append('signature', signature);

  const res = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, { method: 'POST', body: form });
  if (!res.ok) {
    const e = await res.json().catch(() => null);
    throw new Error(e?.error?.message ?? 'Cloudinary rejected the file');
  }
  const { secure_url } = await res.json();
  // Ask Cloudinary for the best format and quality automatically.
  return { url: String(secure_url).replace('/upload/', '/upload/f_auto,q_auto/') };
}

export function useUpload() {
  const [isUploading, setUploading] = useState(false);
  const upload = useCallback(async (file: File) => {
    setUploading(true);
    try { return await uploadImage(file); } finally { setUploading(false); }
  }, []);
  return { upload, isUploading };
}
