import type {
  CategoryItem,
  FAQItem,
  GalleryItem,
  ServiceItem,
  SiteContent,
  StorageStatusInfo,
  TestimonialItem,
} from '../../types';

export interface CMSBundle {
  services: ServiceItem[];
  categories: CategoryItem[];
  siteContent: SiteContent;
  faqs: FAQItem[];
  testimonials: TestimonialItem[];
  gallery: GalleryItem[];
}

export interface StorageAdapter {
  readonly id: 'local' | 'google_sheets';
  readonly isLocalOnly: boolean;
  loadAll(): Promise<CMSBundle>;
  saveServices(services: ServiceItem[]): Promise<void>;
  saveCategories(categories: CategoryItem[]): Promise<void>;
  saveSiteContent(siteContent: SiteContent): Promise<void>;
  saveFaqs(faqs: FAQItem[]): Promise<void>;
  saveTestimonials(testimonials: TestimonialItem[]): Promise<void>;
  saveGallery(gallery: GalleryItem[]): Promise<void>;
  resetToDefaults(): Promise<CMSBundle>;
  getStatus(): StorageStatusInfo;
}
