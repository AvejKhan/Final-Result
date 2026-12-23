import Papa from 'papaparse';
import type { ServiceItem, ServicePriceType, ServiceStatus } from '../../types';
import { cleanText, sanitizeUrl, slugify } from '../../utils/security';

export const CSV_COLUMNS = [
  'id',
  'name',
  'slug',
  'category',
  'description',
  'price',
  'priceType',
  'requiredDocuments',
  'eligibility',
  'processingTime',
  'image',
  'whatsappMessage',
  'status',
  'featured',
  'sortOrder',
] as const;

export const REQUIRED_CSV_COLUMNS = ['id', 'name', 'category', 'description', 'status'] as const;

const VALID_PRICE_TYPES: ServicePriceType[] = ['fixed', 'starting_from', 'contact', 'varies'];
const VALID_STATUSES: ServiceStatus[] = ['active', 'inactive'];

export interface CsvRowError {
  rowNumber: number; // 1-based CSV row (header is row 1, first data row is row 2)
  id: string;
  name: string;
  field: string;
  message: string;
}

export interface CsvPreviewRow {
  rowNumber: number;
  action: 'create' | 'update' | 'invalid';
  service?: ServiceItem;
  raw: Record<string, string>;
  errors: CsvRowError[];
}

export interface CsvParseSummary {
  totalRows: number;
  validCount: number;
  createCount: number;
  updateCount: number;
  invalidCount: number;
  duplicateIds: string[];
  missingColumns: string[];
  rows: CsvPreviewRow[];
  errors: CsvRowError[];
}

export function servicesToCsvString(services: ServiceItem[]): string {
  const rows = services.map((svc) => ({
    id: svc.id,
    name: svc.name,
    slug: svc.slug,
    category: svc.category,
    description: svc.description,
    price: svc.price,
    priceType: svc.priceType,
    requiredDocuments: svc.requiredDocuments.join('|'),
    eligibility: svc.eligibility,
    processingTime: svc.processingTime,
    image: svc.image,
    whatsappMessage: svc.whatsappMessage,
    status: svc.status,
    featured: svc.featured ? 'true' : 'false',
    sortOrder: String(svc.sortOrder),
  }));

  return Papa.unparse(rows, {
    columns: [...CSV_COLUMNS],
    quotes: true,
    newline: '\r\n',
  });
}

export function generateSampleTemplateCsv(): string {
  const sampleRows: ServiceItem[] = [
    {
      id: 'S001',
      name: 'PAN Card Application',
      slug: 'pan-card',
      category: 'PAN Card Services',
      description: 'New PAN application assistance, corrections, and reprint support.',
      price: '',
      priceType: 'contact',
      requiredDocuments: ['Aadhaar Card', 'Photo', 'Mobile Number'],
      eligibility: 'As applicable under Income Tax Department rules',
      processingTime: 'As per NSDL/UTIITSL dispatch timelines',
      image: '',
      whatsappMessage: 'Hello Khan MultiServices, I want information about PAN Card Application.',
      status: 'active',
      featured: true,
      sortOrder: 1,
    },
    {
      id: 'S901',
      name: 'पॅन कार्ड सेवा (मराठी नमुना)',
      slug: 'pan-card-marathi-sample',
      category: 'PAN Card Services',
      description: 'नवीन पॅन कार्ड अर्ज आणि दुरुस्ती सहाय्य.\nसंपूर्ण कागदपत्र तपासणीसह.',
      price: '150',
      priceType: 'starting_from',
      requiredDocuments: ['आधार कार्ड', 'फोटो', 'मोबाईल नंबर'],
      eligibility: 'नियमांनुसार पात्र नागरिक',
      processingTime: 'विभागानुसार',
      image: '',
      whatsappMessage: '',
      status: 'active',
      featured: false,
      sortOrder: 26,
    },
  ];
  return servicesToCsvString(sampleRows);
}

export function parseAndValidateServicesCsv(
  csvText: string,
  existingServices: ServiceItem[]
): CsvParseSummary {
  // Strip UTF-8 BOM if present
  const normalizedInput = csvText.replace(/^\uFEFF/, '');

  const parsed = Papa.parse<Record<string, unknown>>(normalizedInput, {
    header: true,
    skipEmptyLines: 'greedy',
    transformHeader: (h) => h.trim(),
  });

  const headers = parsed.meta.fields ?? [];
  const missingColumns = REQUIRED_CSV_COLUMNS.filter((col) => !headers.includes(col));

  if (missingColumns.length > 0) {
    const headerErr: CsvRowError = {
      rowNumber: 1,
      id: '',
      name: '',
      field: 'header',
      message: `Missing required CSV column(s): ${missingColumns.join(', ')}`,
    };
    return {
      totalRows: 0,
      validCount: 0,
      createCount: 0,
      updateCount: 0,
      invalidCount: 1,
      duplicateIds: [],
      missingColumns: [...missingColumns],
      rows: [],
      errors: [headerErr],
    };
  }

  const existingById = new Map(existingServices.map((s) => [s.id.trim().toLowerCase(), s]));
  const seenIds = new Map<string, number>();
  const duplicateIdSet = new Set<string>();

  const previewRows: CsvPreviewRow[] = [];
  const allErrors: CsvRowError[] = [];

  parsed.data.forEach((record, idx) => {
    const rowNumber = idx + 2; // +1 for 0-index, +1 for header row
    const raw: Record<string, string> = {};
    CSV_COLUMNS.forEach((col) => {
      raw[col] = cleanText(record[col], 5000);
    });

    const rowErrors: CsvRowError[] = [];
    const pushErr = (field: string, message: string) => {
      const err: CsvRowError = {
        rowNumber,
        id: raw.id || '',
        name: raw.name || '',
        field,
        message,
      };
      rowErrors.push(err);
    };

    // Check PapaParse row-level parsing issues
    const parseIssue = parsed.errors.find((e) => e.row === idx);
    if (parseIssue) {
      pushErr('csv', `CSV syntax error: ${parseIssue.message}`);
    }

    // 1. Validate ID & duplicates
    const id = raw.id.trim();
    if (!id) {
      pushErr('id', 'Service ID is required (e.g., S001).');
    } else if (!/^[A-Za-z0-9_-]{2,48}$/.test(id)) {
      pushErr('id', 'ID must be 2-48 characters using letters, numbers, hyphens, or underscores.');
    } else {
      const idKey = id.toLowerCase();
      if (seenIds.has(idKey)) {
        duplicateIdSet.add(id);
        pushErr('id', `Duplicate service ID "${id}" also found on row ${seenIds.get(idKey)}.`);
      } else {
        seenIds.set(idKey, rowNumber);
      }
    }

    // 2. Validate Name
    const name = raw.name.trim();
    if (!name) {
      pushErr('name', 'Service name is required.');
    }

    // 3. Validate Slug
    const rawSlug = raw.slug.trim();
    const resolvedSlug = rawSlug ? slugify(rawSlug) : slugify(name || id);
    if (!resolvedSlug) {
      pushErr('slug', 'Could not resolve a valid URL slug. Provide an alphanumeric slug.');
    }

    // 4. Validate Category
    const category = raw.category.trim();
    if (!category) {
      pushErr('category', 'Category is required.');
    }

    // 5. Validate Description
    const description = raw.description.trim();
    if (!description) {
      pushErr('description', 'Description is required.');
    }

    // 6. Validate priceType & price
    const rawPriceType = (raw.priceType.trim().toLowerCase() || 'contact') as ServicePriceType;
    if (!VALID_PRICE_TYPES.includes(rawPriceType)) {
      pushErr(
        'priceType',
        `Invalid priceType "${raw.priceType}". Allowed: ${VALID_PRICE_TYPES.join(', ')}.`
      );
    }

    const price = raw.price.trim();
    if ((rawPriceType === 'fixed' || rawPriceType === 'starting_from') && !price) {
      pushErr('price', `Price is required when priceType is "${rawPriceType}".`);
    } else if (price && !/^\d+(\.\d{1,2})?$/.test(price)) {
      pushErr('price', `Price "${price}" must be a valid non-negative number (or empty for contact/varies).`);
    }

    // 7. Validate status
    const rawStatus = raw.status.trim().toLowerCase() as ServiceStatus;
    if (!VALID_STATUSES.includes(rawStatus)) {
      pushErr('status', `Invalid status "${raw.status}". Allowed: active, inactive.`);
    }

    // 8. Validate featured
    const rawFeatured = raw.featured.trim().toLowerCase();
    let featured = false;
    if (!rawFeatured || rawFeatured === 'false' || rawFeatured === '0' || rawFeatured === 'no') {
      featured = false;
    } else if (rawFeatured === 'true' || rawFeatured === '1' || rawFeatured === 'yes') {
      featured = true;
    } else {
      pushErr('featured', `Invalid featured value "${raw.featured}". Use true or false.`);
    }

    // 9. Validate sortOrder
    const rawSort = raw.sortOrder.trim();
    let sortOrder = idx + 1;
    if (rawSort) {
      const parsedNum = Number(rawSort);
      if (!Number.isInteger(parsedNum) || parsedNum < 0) {
        pushErr('sortOrder', `Invalid sortOrder "${raw.sortOrder}". Must be a non-negative integer.`);
      } else {
        sortOrder = parsedNum;
      }
    }

    // 10. Validate image URL safely
    const rawImage = raw.image.trim();
    const safeImage = rawImage ? sanitizeUrl(rawImage, true) : '';
    if (rawImage && !safeImage) {
      pushErr('image', 'Image URL is invalid or uses an unsafe protocol.');
    }

    // 11. Parse pipe-separated requiredDocuments
    const requiredDocuments = raw.requiredDocuments
      ? raw.requiredDocuments
          .split('|')
          .map((d) => d.trim())
          .filter(Boolean)
      : [];

    if (rowErrors.length > 0) {
      allErrors.push(...rowErrors);
      previewRows.push({
        rowNumber,
        action: 'invalid',
        raw,
        errors: rowErrors,
      });
      return;
    }

    const isUpdate = existingById.has(id.toLowerCase());
    const service: ServiceItem = {
      id,
      name,
      slug: resolvedSlug,
      category,
      description,
      price,
      priceType: rawPriceType,
      requiredDocuments,
      eligibility: raw.eligibility.trim() || 'As applicable',
      processingTime: raw.processingTime.trim() || 'Contact center for estimate',
      image: safeImage,
      whatsappMessage: raw.whatsappMessage.trim(),
      status: rawStatus,
      featured,
      sortOrder,
      updatedAt: new Date().toISOString(),
    };

    previewRows.push({
      rowNumber,
      action: isUpdate ? 'update' : 'create',
      service,
      raw,
      errors: [],
    });
  });

  // Also check if two valid rows collide on the same slug
  const seenSlugs = new Map<string, number>();
  previewRows.forEach((row) => {
    if (!row.service) return;
    const slugKey = row.service.slug.toLowerCase();
    if (seenSlugs.has(slugKey)) {
      const err: CsvRowError = {
        rowNumber: row.rowNumber,
        id: row.service.id,
        name: row.service.name,
        field: 'slug',
        message: `Duplicate slug "${row.service.slug}" also used on row ${seenSlugs.get(slugKey)}.`,
      };
      row.action = 'invalid';
      row.service = undefined;
      row.errors.push(err);
      allErrors.push(err);
    } else {
      seenSlugs.set(slugKey, row.rowNumber);
    }
  });

  const createCount = previewRows.filter((r) => r.action === 'create').length;
  const updateCount = previewRows.filter((r) => r.action === 'update').length;
  const invalidCount = previewRows.filter((r) => r.action === 'invalid').length;

  return {
    totalRows: previewRows.length,
    validCount: createCount + updateCount,
    createCount,
    updateCount,
    invalidCount,
    duplicateIds: Array.from(duplicateIdSet),
    missingColumns: [],
    rows: previewRows,
    errors: allErrors,
  };
}

export function applyCsvImport(
  existingServices: ServiceItem[],
  summary: CsvParseSummary
): {
  merged: ServiceItem[];
  created: number;
  updated: number;
  skippedInvalid: number;
} {
  const byId = new Map(existingServices.map((s) => [s.id.toLowerCase(), s]));
  const orderedIds = existingServices.map((s) => s.id.toLowerCase());

  let created = 0;
  let updated = 0;

  summary.rows.forEach((row) => {
    if (!row.service || row.action === 'invalid') return;
    const key = row.service.id.toLowerCase();
    if (byId.has(key)) {
      byId.set(key, row.service);
      updated += 1;
    } else {
      byId.set(key, row.service);
      orderedIds.push(key);
      created += 1;
    }
  });

  const merged = orderedIds
    .map((key) => byId.get(key))
    .filter((s): s is ServiceItem => Boolean(s));

  return {
    merged,
    created,
    updated,
    skippedInvalid: summary.invalidCount,
  };
}

export function exportCsvErrorReport(errors: CsvRowError[]): string {
  const rows = errors.map((e) => ({
    rowNumber: String(e.rowNumber),
    id: e.id,
    name: e.name,
    field: e.field,
    error: e.message,
  }));

  return Papa.unparse(rows, {
    columns: ['rowNumber', 'id', 'name', 'field', 'error'],
    quotes: true,
    newline: '\r\n',
  });
}

export function downloadUtf8Csv(filename: string, csvBody: string): void {
  const bom = '\uFEFF';
  const blob = new Blob([bom + csvBody], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
