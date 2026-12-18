export type EventStatus = "draft" | "published" | "archived";
export type PhotoContentType = "image/jpeg" | "image/png" | "image/webp";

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
  description: string;
  eventDate: string;
  eventTime: string;
  location: string;
  categoryId: string;
  photos: PhotoAsset[];
  coverPhoto: string;
  coverPhotoObjectKey: string;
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
  sortOrder: number;
  isPublished: boolean;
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
  defaultHeroImage: string;
}

export interface SessionIdentity {
  uid: string;
  email: string | undefined;
}
