export const MAX_PORTFOLIO_VIDEOS = 2;
export const MAX_VIDEO_MB = 10;
export const MAX_VIDEO_BYTES = MAX_VIDEO_MB * 1024 * 1024;
export const MAX_VIDEO_SECONDS = 30;
export const MAX_VIDEO_SECONDS_GRACE = 32;

export const MAX_AVATAR_MB = 2;
export const MAX_AVATAR_BYTES = MAX_AVATAR_MB * 1024 * 1024;

export function parsePortfolioVideoUrl(rawUrl: string): {
  videoUrl: string;
  posterUrl?: string;
} {
  const trimmed = (rawUrl || '').trim();
  const hashIndex = trimmed.indexOf('#');
  if (hashIndex === -1) {
    return { videoUrl: trimmed };
  }

  const base = trimmed.slice(0, hashIndex);
  const hash = trimmed.slice(hashIndex + 1);
  const params = new URLSearchParams(hash);
  const poster = params.get('p')?.trim();
  return {
    videoUrl: base,
    posterUrl: poster || undefined,
  };
}

export function appendPosterToVideoUrl(videoUrl: string, posterUrl?: string | null): string {
  const cleanVideo = (videoUrl || '').trim();
  const cleanPoster = (posterUrl || '').trim();
  if (!cleanPoster) return cleanVideo;
  return `${cleanVideo}#p=${encodeURIComponent(cleanPoster)}`;
}

/**
 * Compresses and resizes an avatar image in the browser (max 640px) to save Storage and egress.
 */
export async function compressAvatarImage(file: File): Promise<File> {
  if (typeof document === 'undefined') return file;
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('No se pudo leer la imagen.'));
      el.src = objectUrl;
    });

    const maxDim = 640;
    const scale = Math.min(1, maxDim / Math.max(img.naturalWidth || 1, img.naturalHeight || 1));
    const width = Math.max(1, Math.round((img.naturalWidth || maxDim) * scale));
    const height = Math.max(1, Math.round((img.naturalHeight || maxDim) * scale));

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return file;

    ctx.drawImage(img, 0, 0, width, height);

    const blob = await new Promise<Blob | null>((resolve) => {
      canvas.toBlob((res) => resolve(res), 'image/webp', 0.82);
    });
    if (!blob) return file;

    const outputType = blob.type === 'image/webp' ? 'image/webp' : 'image/jpeg';
    const ext = outputType === 'image/webp' ? 'webp' : 'jpg';
    const baseName = file.name.replace(/\.[^.]+$/, '') || 'avatar';
    const compressed = new File([blob], `${baseName}.${ext}`, { type: outputType });

    return compressed.size > 0 && compressed.size < file.size ? compressed : file;
  } catch {
    return file;
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

/**
 * Measures video duration and extracts a lightweight JPEG/WebP poster frame for preload="none" playback.
 */
export async function extractVideoMetadataAndPoster(
  file: File
): Promise<{ duration: number; posterFile: File | null }> {
  if (typeof document === 'undefined') {
    return { duration: 0, posterFile: null };
  }

  const objectUrl = URL.createObjectURL(file);
  const videoEl = document.createElement('video');
  videoEl.preload = 'metadata';
  videoEl.muted = true;
  videoEl.playsInline = true;

  try {
    const duration = await new Promise<number>((resolve) => {
      const timeout = window.setTimeout(() => resolve(0), 5000);
      videoEl.onloadedmetadata = () => {
        window.clearTimeout(timeout);
        resolve(Number.isFinite(videoEl.duration) ? videoEl.duration : 0);
      };
      videoEl.onerror = () => {
        window.clearTimeout(timeout);
        resolve(0);
      };
      videoEl.src = objectUrl;
    });

    if (!videoEl.videoWidth || !videoEl.videoHeight) {
      return { duration, posterFile: null };
    }

    const seekTime = duration > 0 ? Math.min(0.6, Math.max(0.1, duration * 0.15)) : 0.1;
    await new Promise<void>((resolve) => {
      const timeout = window.setTimeout(() => resolve(), 2500);
      videoEl.onseeked = () => {
        window.clearTimeout(timeout);
        resolve();
      };
      videoEl.onerror = () => {
        window.clearTimeout(timeout);
        resolve();
      };
      try {
        videoEl.currentTime = seekTime;
      } catch {
        window.clearTimeout(timeout);
        resolve();
      }
    });

    const maxWidth = 480;
    const scale = Math.min(1, maxWidth / videoEl.videoWidth);
    const width = Math.max(1, Math.round(videoEl.videoWidth * scale));
    const height = Math.max(1, Math.round(videoEl.videoHeight * scale));

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return { duration, posterFile: null };

    ctx.drawImage(videoEl, 0, 0, width, height);
    const blob = await new Promise<Blob | null>((resolve) => {
      canvas.toBlob((res) => resolve(res), 'image/jpeg', 0.78);
    });
    if (!blob || blob.size <= 0) {
      return { duration, posterFile: null };
    }

    const posterFile = new File([blob], 'poster.jpg', { type: blob.type || 'image/jpeg' });
    return { duration, posterFile };
  } catch {
    return { duration: 0, posterFile: null };
  } finally {
    videoEl.removeAttribute('src');
    videoEl.load();
    URL.revokeObjectURL(objectUrl);
  }
}
