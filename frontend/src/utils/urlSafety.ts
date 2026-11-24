/**
 * Security utilities for validating and sanitizing user-supplied image URLs and data URIs.
 * Blocks `javascript:`, `vbscript:`, `file:`, `data:text/html`, `data:image/svg+xml` (stored XSS vector),
 * cleartext `http:` tracking/SSRF links, and private/loopback network hosts.
 */

export const ALLOWED_RASTER_IMAGE_MIMES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/gif',
]);

export const MAX_RAW_IMAGE_UPLOAD_BYTES = 15 * 1024 * 1024; // 15 MB pre-compression cap

const SAFE_RASTER_DATA_URI_REGEX =
  /^data:image\/(?:jpeg|jpg|png|webp|gif);base64,[A-Za-z0-9+/=\s]+$/i;

const SAFE_RELATIVE_ASSET_REGEX = /^\/[A-Za-z0-9_./-]+$/;

function isPrivateOrLoopbackHostname(hostname: string): boolean {
  const lower = hostname.trim().toLowerCase();
  if (
    !lower ||
    lower === 'localhost' ||
    lower.endsWith('.local') ||
    lower.endsWith('.internal') ||
    lower === '[::1]'
  ) {
    return true;
  }

  // IPv4 loopback, link-local (169.254.0.0/16 cloud metadata), and RFC1918 private ranges
  const ipv4Match = lower.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (ipv4Match) {
    const [, a, b] = ipv4Match.map(Number);
    if (
      a === 0 ||
      a === 10 ||
      a === 127 ||
      (a === 169 && b === 254) ||
      (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && b === 168)
    ) {
      return true;
    }
  }

  return false;
}

/**
 * Validates an external HTTPS image URL provided by a user before network fetch / preload.
 */
export function isSafeExternalImageUrl(rawUrl: string): boolean {
  const trimmed = rawUrl.trim();
  if (!trimmed || trimmed.length > 2048) return false;

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:') return false;
    if (parsed.username || parsed.password) return false;
    if (isPrivateOrLoopbackHostname(parsed.hostname)) return false;
    return true;
  } catch {
    return false;
  }
}

/**
 * Sanitizes any user-supplied or Firestore-loaded image `src` (tribute artwork or user avatar).
 * Returns an empty string if the URL uses an unsafe protocol, non-raster data URI (e.g., SVG/HTML),
 * or malformed path.
 */
export function sanitizeImageSrc(rawSrc: string | null | undefined): string {
  if (!rawSrc || typeof rawSrc !== 'string') return '';
  const trimmed = rawSrc.trim();
  if (!trimmed) return '';

  if (SAFE_RELATIVE_ASSET_REGEX.test(trimmed) && !trimmed.startsWith('//') && !trimmed.includes('..')) {
    return trimmed;
  }

  if (trimmed.startsWith('data:')) {
    return SAFE_RASTER_DATA_URI_REGEX.test(trimmed) ? trimmed : '';
  }

  if (trimmed.startsWith('blob:')) {
    try {
      const blobOrigin = trimmed.slice(5);
      if (
        typeof window !== 'undefined' &&
        blobOrigin.startsWith(`${window.location.origin}/`)
      ) {
        return trimmed;
      }
    } catch {
      return '';
    }
    return '';
  }

  if (isSafeExternalImageUrl(trimmed)) {
    return trimmed;
  }

  return '';
}
