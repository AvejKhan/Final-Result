import defaultCategories from '../../data/categories.json';
import defaultServices from '../../data/services.json';
import defaultSiteBundle from '../../data/siteContent.json';
import type {
  CategoryItem,
  FAQItem,
  GalleryItem,
  ServiceItem,
  SiteContent,
  StorageStatusInfo,
  TestimonialItem,
} from '../../types';
import type { CMSBundle, StorageAdapter } from './types';

const KEYS = {
  services: 'khan_csc_v2_services',
  categories: 'khan_csc_v2_categories',
  siteContent: 'khan_csc_v2_site_content',
  faqs: 'khan_csc_v2_faqs',
  testimonials: 'khan_csc_v2_testimonials',
  gallery: 'khan_csc_v2_gallery',
  lastSavedAt: 'khan_csc_v2_last_saved_at',
  sheetUrl: 'khan_csc_v2_google_sheet_url',
  lastSyncedAt: 'khan_csc_v2_last_synced_at',
} as const;

export function getDefaultBundle(): CMSBundle {
  return {
    services: structuredClone(defaultServices) as ServiceItem[],
    categories: structuredClone(defaultCategories) as CategoryItem[],
    siteContent: structuredClone(defaultSiteBundle.siteContent) as SiteContent,
    faqs: structuredClone(defaultSiteBundle.faqs) as FAQItem[],
    testimonials: structuredClone(defaultSiteBundle.testimonials) as TestimonialItem[],
    gallery: structuredClone(defaultSiteBundle.gallery) as GalleryItem[],
  };
}

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as T;
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T): void {
  localStorage.setItem(key, JSON.stringify(value));
  localStorage.setItem(KEYS.lastSavedAt, new Date().toISOString());
}

export class LocalStorageAdapter implements StorageAdapter {
  readonly id = 'local' as const;
  readonly isLocalOnly = true;

  async loadAll(): Promise<CMSBundle> {
    const defaults = getDefaultBundle();
    return {
      services: readJson<ServiceItem[]>(KEYS.services, defaults.services),
      categories: readJson<CategoryItem[]>(KEYS.categories, defaults.categories),
      siteContent: { ...defaults.siteContent, ...readJson<Partial<SiteContent>>(KEYS.siteContent, {}) },
      faqs: readJson<FAQItem[]>(KEYS.faqs, defaults.faqs),
      testimonials: readJson<TestimonialItem[]>(KEYS.testimonials, defaults.testimonials),
      gallery: readJson<GalleryItem[]>(KEYS.gallery, defaults.gallery),
    };
  }

  async saveServices(services: ServiceItem[]): Promise<void> {
    writeJson(KEYS.services, services);
  }

  async saveCategories(categories: CategoryItem[]): Promise<void> {
    writeJson(KEYS.categories, categories);
  }

  async saveSiteContent(siteContent: SiteContent): Promise<void> {
    writeJson(KEYS.siteContent, siteContent);
  }

  async saveFaqs(faqs: FAQItem[]): Promise<void> {
    writeJson(KEYS.faqs, faqs);
  }

  async saveTestimonials(testimonials: TestimonialItem[]): Promise<void> {
    writeJson(KEYS.testimonials, testimonials);
  }

  async saveGallery(gallery: GalleryItem[]): Promise<void> {
    writeJson(KEYS.gallery, gallery);
  }

  async resetToDefaults(): Promise<CMSBundle> {
    Object.values(KEYS).forEach((k) => {
      if (k !== KEYS.sheetUrl) {
        localStorage.removeItem(k);
      }
    });
    return getDefaultBundle();
  }

  getStatus(): StorageStatusInfo {
    const savedSheetUrl = localStorage.getItem(KEYS.sheetUrl) || (import.meta.env.VITE_GOOGLE_SHEETS_WEBAPP_URL as string | undefined) || '';
    return {
      provider: savedSheetUrl ? 'google_sheets' : 'local',
      isLocalOnly: true,
      googleSheetUrl: savedSheetUrl,
      lastSavedAt: localStorage.getItem(KEYS.lastSavedAt) || undefined,
      lastSyncedAt: localStorage.getItem(KEYS.lastSyncedAt) || undefined,
    };
  }
}

export function getConfiguredSheetUrl(): string {
  return (
    localStorage.getItem(KEYS.sheetUrl) ||
    (import.meta.env.VITE_GOOGLE_SHEETS_WEBAPP_URL as string | undefined)?.trim() ||
    ''
  );
}

export function saveConfiguredSheetUrl(url: string): void {
  const trimmed = url.trim();
  if (!trimmed) {
    localStorage.removeItem(KEYS.sheetUrl);
    return;
  }
  localStorage.setItem(KEYS.sheetUrl, trimmed);
}

export function markSheetSynced(): void {
  localStorage.setItem(KEYS.lastSyncedAt, new Date().toISOString());
}
