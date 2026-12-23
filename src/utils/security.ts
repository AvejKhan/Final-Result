const ALLOWED_IMAGE_DATA_PREFIXES = [
  'data:image/png;base64,',
  'data:image/jpeg;base64,',
  'data:image/jpg;base64,',
  'data:image/webp;base64,',
];

/**
 * Sanitizes URLs to prevent javascript:, vbscript:, or unsafe data: URI injection.
 * Allows http(s), root-relative paths (/), and validated raster image data URIs.
 */
export function sanitizeUrl(raw: string | undefined | null, allowDataImage = true): string {
  if (!raw) return '';
  const trimmed = raw.trim();
  if (!trimmed) return '';

  const lower = trimmed.toLowerCase();
  if (lower.startsWith('javascript:') || lower.startsWith('vbscript:') || lower.startsWith('file:')) {
    return '';
  }

  if (lower.startsWith('data:')) {
    if (!allowDataImage) return '';
    const isSafeRaster = ALLOWED_IMAGE_DATA_PREFIXES.some((prefix) => lower.startsWith(prefix));
    return isSafeRaster ? trimmed : '';
  }

  if (trimmed.startsWith('/')) {
    return trimmed;
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return '';
  } catch {
    return '';
  }
}

/**
 * Validates an uploaded image file (MIME type + max size) and returns a safe base64 data URL.
 */
export function validateAndReadImageFile(file: File, maxSizeBytes = 1_500_000): Promise<string> {
  const allowedTypes = ['image/png', 'image/jpeg', 'image/webp'];
  if (!allowedTypes.includes(file.type)) {
    return Promise.reject(new Error('Unsupported file format. Please upload PNG, JPG, or WebP images only.'));
  }
  if (file.size > maxSizeBytes) {
    return Promise.reject(
      new Error(`Image is too large (${(file.size / 1024 / 1024).toFixed(2)} MB). Maximum allowed size is 1.5 MB.`)
    );
  }

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const safe = sanitizeUrl(result, true);
      if (!safe) {
        reject(new Error('Image failed safety validation.'));
        return;
      }
      resolve(safe);
    };
    reader.onerror = () => reject(new Error('Could not read the selected image file.'));
    reader.readAsDataURL(file);
  });
}

/**
 * Generates a clean URL slug from any service or category name.
 */
export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

/**
 * Computes SHA-256 hex digest using the browser Web Crypto API.
 */
export async function sha256Hex(value: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(value);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
}

/**
 * Constant-time string comparison to reduce timing leaks in hash checks.
 */
export function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let mismatch = 0;
  for (let i = 0; i < a.length; i += 1) {
    mismatch |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return mismatch === 0;
}

/**
 * Trims and clamps plain text input to a safe maximum length.
 */
export function cleanText(value: unknown, maxLength = 2000): string {
  if (value === null || value === undefined) return '';
  return String(value).replace(/\0/g, '').trim().slice(0, maxLength);
}
