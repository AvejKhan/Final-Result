import type { ServiceItem, ServicePriceType, ServiceStatus } from '../../types';
import { cleanText, sanitizeUrl, slugify } from '../../utils/security';
import { markSheetSynced } from './localStorageAdapter';

export interface SheetSyncResult {
  services: ServiceItem[];
  elapsedMs: number;
  count: number;
}

export function isValidAppsScriptUrl(url: string): boolean {
  try {
    const parsed = new URL(url.trim());
    return parsed.protocol === 'https:' && parsed.hostname === 'script.google.com';
  } catch {
    return false;
  }
}

/**
 * Normalizes a row returned by either the legacy khan-services-sheet.gs (v1)
 * or the updated v2 Apps Script endpoint into our strict ServiceItem shape.
 */
function normalizeSheetRow(raw: Record<string, unknown>, idx: number): ServiceItem | null {
  const id = cleanText(raw.id, 64);
  const name = cleanText(raw.name ?? raw.title, 180);
  if (!id || !name) return null;

  const slug = cleanText(raw.slug, 180) || slugify(name) || slugify(id);
  const category = cleanText(raw.category, 100) || 'Other Digital Services';
  const description = cleanText(raw.description ?? raw.details ?? raw.desc, 4000);
  const price = cleanText(raw.price ?? raw.fee, 120);

  const rawPriceType = cleanText(raw.priceType, 32).toLowerCase();
  const priceType: ServicePriceType =
    rawPriceType === 'fixed' || rawPriceType === 'starting_from' || rawPriceType === 'contact' || rawPriceType === 'varies'
      ? rawPriceType
      : price && /^\d+(\.\d+)?$/.test(price)
        ? 'fixed'
        : 'contact';

  let requiredDocuments: string[] = [];
  const docSource = raw.requiredDocuments ?? raw.documents;
  if (Array.isArray(docSource)) {
    requiredDocuments = docSource.map((d) => cleanText(d, 300)).filter(Boolean);
  } else if (typeof docSource === 'string') {
    requiredDocuments = docSource
      .split('|')
      .map((d) => cleanText(d, 300))
      .filter(Boolean);
  }

  const eligibility = cleanText(raw.eligibility, 1000) || 'As applicable under official guidelines';
  const processingTime = cleanText(raw.processingTime ?? raw.duration, 240) || 'Depends on department / portal';
  const image = sanitizeUrl(cleanText(raw.image ?? raw.photo, 1000), false);
  const whatsappMessage = cleanText(raw.whatsappMessage, 1000);

  const rawStatus = cleanText(raw.status ?? raw.active, 20).toLowerCase();
  const status: ServiceStatus =
    rawStatus === 'inactive' || rawStatus === 'false' ? 'inactive' : 'active';

  const rawFeatured = cleanText(raw.featured, 10).toLowerCase();
  const featured = rawFeatured === 'true' || rawFeatured === '1' || rawFeatured === 'yes';

  const parsedSort = Number(raw.sortOrder);
  const sortOrder = Number.isFinite(parsedSort) && parsedSort > 0 ? Math.round(parsedSort) : idx + 1;

  return {
    id,
    name,
    slug,
    category,
    description,
    price,
    priceType,
    requiredDocuments,
    eligibility,
    processingTime,
    image,
    whatsappMessage,
    status,
    featured,
    sortOrder,
    updatedAt: new Date().toISOString(),
  };
}

export async function fetchServicesFromGoogleSheet(webAppUrl: string): Promise<SheetSyncResult> {
  if (!isValidAppsScriptUrl(webAppUrl)) {
    throw new Error('Invalid URL. Please enter an HTTPS Google Apps Script Web App URL (https://script.google.com/...).');
  }

  const separator = webAppUrl.includes('?') ? '&' : '?';
  const start = performance.now();
  const response = await fetch(`${webAppUrl}${separator}_=${Date.now()}`, {
    method: 'GET',
    headers: { Accept: 'application/json' },
  });

  if (!response.ok) {
    throw new Error(`Google Sheet endpoint returned HTTP ${response.status}.`);
  }

  const payload = (await response.json()) as unknown;
  if (!Array.isArray(payload)) {
    const errMsg =
      payload && typeof payload === 'object' && 'error' in payload
        ? String((payload as { error: unknown }).error)
        : 'Unexpected response format from Google Apps Script.';
    throw new Error(errMsg);
  }

  const normalized = payload
    .map((row, idx) => (row && typeof row === 'object' ? normalizeSheetRow(row as Record<string, unknown>, idx) : null))
    .filter((item): item is ServiceItem => item !== null);

  if (normalized.length === 0) {
    throw new Error('The Google Sheet returned 0 valid service rows.');
  }

  markSheetSynced();
  return {
    services: normalized,
    elapsedMs: Math.round(performance.now() - start),
    count: normalized.length,
  };
}
