/**
 * Cloudflare R2 media helper for Empire Index.
 *
 * When VITE_MEDIA_URL is unset (default prior to R2 provisioning), returns null
 * so zero broken <img> or <video> tags render and pages gracefully fall back to
 * crisp typographic archival cards and SVG heraldry.
 *
 * Target bucket: empire-index-media
 * Target CDN:    https://empire.mainindex.fun
 */
const MEDIA_BASE = (import.meta.env.VITE_MEDIA_URL ?? '').trim().replace(/\/$/, '');

export interface EmpireMediaUrls {
  image: string;
  image640: string;
  poster: string;
  video: string;
}

export function isMediaEnabled(): boolean {
  return Boolean(MEDIA_BASE);
}

export function getEmpireMedia(slug: string): EmpireMediaUrls | null {
  if (!MEDIA_BASE) return null;
  return {
    image: `${MEDIA_BASE}/images/${slug}.webp`,
    image640: `${MEDIA_BASE}/images/${slug}-640.webp`,
    poster: `${MEDIA_BASE}/videos/${slug}-poster.webp`,
    video: `${MEDIA_BASE}/videos/${slug}-cinematic.mp4`,
  };
}

export function getBannerMedia(key: string): string | null {
  if (!MEDIA_BASE) return null;
  return `${MEDIA_BASE}/banners/${key}.webp`;
}
