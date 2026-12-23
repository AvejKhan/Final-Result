export type Language = 'en' | 'mr' | 'hi';

export type ServicePriceType = 'fixed' | 'starting_from' | 'contact' | 'varies';

export type ServiceStatus = 'active' | 'inactive';

export interface ServiceItem {
  id: string;
  name: string;
  slug: string;
  category: string;
  description: string;
  price: string;
  priceType: ServicePriceType;
  requiredDocuments: string[];
  eligibility: string;
  processingTime: string;
  image: string;
  whatsappMessage: string;
  status: ServiceStatus;
  featured: boolean;
  sortOrder: number;
  updatedAt?: string;
}

export interface CategoryItem {
  id: string;
  name: string;
  slug: string;
  description: string;
  icon: string;
  order: number;
}

export interface FAQItem {
  id: string;
  question: string;
  answer: string;
  category: string;
  order: number;
}

export interface TestimonialItem {
  id: string;
  name: string;
  role: string;
  rating: number;
  quote: string;
  service: string;
  initials: string;
}

export interface GalleryItem {
  id: string;
  title: string;
  category: string;
  description: string;
  image: string;
  alt: string;
}

export interface SiteContent {
  businessName: string;
  tagline: string;
  heroBadge: string;
  heroTitle: string;
  heroSubtitle: string;
  aboutHeading: string;
  aboutLead: string;
  aboutBody: string;
  founderName: string;
  founderRole: string;
  founderQuote: string;
  establishedYear: string;
  address: string;
  primaryPhone: string;
  secondaryPhone: string;
  whatsappNumber: string;
  hoursWeekdays: string;
  hoursSunday: string;
  mapEmbedUrl: string;
  mapDirectionsUrl: string;
  disclaimer: string;
}

export interface AdminSession {
  token: string;
  username: string;
  role: 'admin' | 'editor';
  authMode: 'demo' | 'env-hash';
  issuedAt: number;
  expiresAt: number;
}

export interface StorageStatusInfo {
  provider: 'local' | 'google_sheets';
  isLocalOnly: boolean;
  googleSheetUrl: string;
  lastSyncedAt?: string;
  lastSavedAt?: string;
}
