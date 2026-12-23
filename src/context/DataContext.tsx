import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import {
  fetchServicesFromGoogleSheet,
  type SheetSyncResult,
} from '../services/storage/googleSheetsAdapter';
import {
  getConfiguredSheetUrl,
  getDefaultBundle,
  saveConfiguredSheetUrl,
} from '../services/storage/localStorageAdapter';
import { cmsRepository } from '../services/storage/repository';
import type {
  CategoryItem,
  FAQItem,
  GalleryItem,
  ServiceItem,
  SiteContent,
  StorageStatusInfo,
  TestimonialItem,
} from '../types';

interface DataContextValue {
  loading: boolean;
  error: string | null;
  services: ServiceItem[];
  categories: CategoryItem[];
  siteContent: SiteContent;
  faqs: FAQItem[];
  testimonials: TestimonialItem[];
  gallery: GalleryItem[];
  storageStatus: StorageStatusInfo;
  updateServices: (next: ServiceItem[]) => Promise<void>;
  updateCategories: (next: CategoryItem[]) => Promise<void>;
  updateSiteContent: (next: SiteContent) => Promise<void>;
  updateFaqs: (next: FAQItem[]) => Promise<void>;
  updateTestimonials: (next: TestimonialItem[]) => Promise<void>;
  updateGallery: (next: GalleryItem[]) => Promise<void>;
  syncFromGoogleSheet: (url?: string) => Promise<SheetSyncResult>;
  disconnectGoogleSheet: () => void;
  resetAllToDefaults: () => Promise<void>;
}

const DataContext = createContext<DataContextValue | null>(null);

export function DataProvider({ children }: { children: ReactNode }) {
  const defaults = getDefaultBundle();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [services, setServices] = useState<ServiceItem[]>(defaults.services);
  const [categories, setCategories] = useState<CategoryItem[]>(defaults.categories);
  const [siteContent, setSiteContent] = useState<SiteContent>(defaults.siteContent);
  const [faqs, setFaqs] = useState<FAQItem[]>(defaults.faqs);
  const [testimonials, setTestimonials] = useState<TestimonialItem[]>(defaults.testimonials);
  const [gallery, setGallery] = useState<GalleryItem[]>(defaults.gallery);
  const [storageStatus, setStorageStatus] = useState<StorageStatusInfo>(cmsRepository.getStatus());

  const refreshStatus = useCallback(() => {
    setStorageStatus(cmsRepository.getStatus());
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const bundle = await cmsRepository.loadAll();
        if (!active) return;
        setServices(bundle.services);
        setCategories(bundle.categories);
        setSiteContent(bundle.siteContent);
        setFaqs(bundle.faqs);
        setTestimonials(bundle.testimonials);
        setGallery(bundle.gallery);
        refreshStatus();
      } catch (err) {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Failed to load service data.');
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [refreshStatus]);

  const updateServices = useCallback(
    async (next: ServiceItem[]) => {
      setServices(next);
      await cmsRepository.saveServices(next);
      refreshStatus();
    },
    [refreshStatus]
  );

  const updateCategories = useCallback(
    async (next: CategoryItem[]) => {
      setCategories(next);
      await cmsRepository.saveCategories(next);
      refreshStatus();
    },
    [refreshStatus]
  );

  const updateSiteContent = useCallback(
    async (next: SiteContent) => {
      setSiteContent(next);
      await cmsRepository.saveSiteContent(next);
      refreshStatus();
    },
    [refreshStatus]
  );

  const updateFaqs = useCallback(
    async (next: FAQItem[]) => {
      setFaqs(next);
      await cmsRepository.saveFaqs(next);
      refreshStatus();
    },
    [refreshStatus]
  );

  const updateTestimonials = useCallback(
    async (next: TestimonialItem[]) => {
      setTestimonials(next);
      await cmsRepository.saveTestimonials(next);
      refreshStatus();
    },
    [refreshStatus]
  );

  const updateGallery = useCallback(
    async (next: GalleryItem[]) => {
      setGallery(next);
      await cmsRepository.saveGallery(next);
      refreshStatus();
    },
    [refreshStatus]
  );

  const syncFromGoogleSheet = useCallback(
    async (url?: string): Promise<SheetSyncResult> => {
      const targetUrl = (url ?? getConfiguredSheetUrl()).trim();
      const result = await fetchServicesFromGoogleSheet(targetUrl);
      if (url !== undefined) {
        saveConfiguredSheetUrl(targetUrl);
      }
      setServices(result.services);
      await cmsRepository.saveServices(result.services);
      refreshStatus();
      return result;
    },
    [refreshStatus]
  );

  const disconnectGoogleSheet = useCallback(() => {
    saveConfiguredSheetUrl('');
    refreshStatus();
  }, [refreshStatus]);

  const resetAllToDefaults = useCallback(async () => {
    const fresh = await cmsRepository.resetToDefaults();
    setServices(fresh.services);
    setCategories(fresh.categories);
    setSiteContent(fresh.siteContent);
    setFaqs(fresh.faqs);
    setTestimonials(fresh.testimonials);
    setGallery(fresh.gallery);
    refreshStatus();
  }, [refreshStatus]);

  return (
    <DataContext.Provider
      value={{
        loading,
        error,
        services,
        categories,
        siteContent,
        faqs,
        testimonials,
        gallery,
        storageStatus,
        updateServices,
        updateCategories,
        updateSiteContent,
        updateFaqs,
        updateTestimonials,
        updateGallery,
        syncFromGoogleSheet,
        disconnectGoogleSheet,
        resetAllToDefaults,
      }}
    >
      {children}
    </DataContext.Provider>
  );
}

export function useData(): DataContextValue {
  const ctx = useContext(DataContext);
  if (!ctx) {
    throw new Error('useData must be used within DataProvider');
  }
  return ctx;
}
