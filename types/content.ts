export type EventStatus = "draft" | "published";
export type PhotoContentType = "image/jpeg" | "image/png" | "image/webp";
export type InquiryStatus = "new" | "contacted" | "booked" | "archived";

export interface PhotoAsset {
  id: string;
  objectKey: string;
  url: string;
  alt: string;
  width: number;
  height: number;
  sortOrder: number;
  contentType: PhotoContentType;
  size: number;
}

export interface EventRecord {
  id: string;
  title: string;
  coupleNames?: string;
  description: string;
  eventDate: string;
  eventTime: string;
  location: string;
  categoryId: string;
  photos: PhotoAsset[];
  coverPhoto: string;
  coverPhotoObjectKey: string;
  videoUrl?: string;
  isFeaturedInHero: boolean;
  status: EventStatus;
  createdAt: string;
  updatedAt: string;
  publishedAt: string | null;
  createdBy: string;
}

export interface CategoryRecord {
  id: string;
  name: string;
  slug: string;
  sortOrder: number;
  isPublished: boolean;
}

export interface ServiceRecord {
  id: string;
  title: string;
  description: string;
  coverImage: string;
  sortOrder: number;
  isPublished: boolean;
}

export interface PackageRecord {
  id: string;
  title: string;
  description: string;
  price: string;
  coverImage?: string;
  includedServices: string[];
  sortOrder: number;
  isPublished: boolean;
}

export interface TestimonialRecord {
  id: string;
  clientName: string;
  quote: string;
  eventType: string;
  rating: number;
  photoUrl?: string;
  videoUrl?: string;
  sortOrder: number;
  isPublished: boolean;
}

export interface FilmRecord {
  id: string;
  title: string;
  coupleNames: string;
  category: string;
  youtubeUrl: string;
  thumbnailUrl: string;
  duration: string;
  sortOrder: number;
  isPublished: boolean;
}

export interface FaqRecord {
  id: string;
  question: string;
  answer: string;
  sortOrder: number;
  isPublished: boolean;
}

export interface ContactInquiryRecord {
  id: string;
  name: string;
  phone: string;
  email: string;
  eventType: string;
  eventDate: string;
  eventLocation: string;
  interestedPackage: string;
  message: string;
  status: InquiryStatus;
  createdAt: string;
}

export interface SiteSettingsRecord {
  id: "public";
  studioName: string;
  heroHeadline: string;
  introduction: string;
  phone: string;
  whatsapp: string;
  email: string;
  address: string;
  googleMapsUrl: string;
  instagramUrl: string;
  youtubeUrl: string;
  defaultHeroImage: string;
  heroBanners: string[];
  portfolioHeroImages: string[];
  statWeddings: string;
  statCouples: string;
  statYears: string;
  statFilms: string;
}

export interface SessionIdentity {
  uid: string;
  email: string | undefined;
}
