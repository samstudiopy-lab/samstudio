import { format, isValid, parseISO } from "date-fns";
import { z } from "zod";

const eventDateSchema = z.string().refine((value) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsedDate = parseISO(value);
  return isValid(parsedDate) && format(parsedDate, "yyyy-MM-dd") === value;
}, "Use a valid date in YYYY-MM-DD format.");

export const photoAssetSchema = z.object({
  id: z.string().min(1).max(100),
  objectKey: z.string().min(1).max(512),
  url: z.string().url(),
  alt: z.string().max(250),
  width: z.number().int().positive(),
  height: z.number().int().positive(),
  sortOrder: z.number().int().nonnegative(),
  contentType: z.enum(["image/jpeg", "image/png", "image/webp"]),
  size: z.number().int().positive().max(20 * 1024 * 1024)
});

export const eventFormSchema = z.object({
  id: z.string().regex(/^[A-Za-z0-9_-]{1,120}$/).optional(),
  title: z.string().trim().min(2).max(120),
  description: z.string().trim().min(1).max(5000),
  eventDate: eventDateSchema,
  eventTime: z.string().max(30),
  location: z.string().trim().max(200),
  categoryId: z.string().max(120),
  photos: z.array(photoAssetSchema),
  coverPhotoObjectKey: z.string().max(512),
  isFeaturedInHero: z.boolean(),
  status: z.enum(["draft", "published"])
}).superRefine((event, context) => {
  if (event.status === "published" && event.photos.length === 0) {
    context.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["photos"],
      message: "Add at least one photograph before publishing."
    });
  }
  if (event.photos.length > 0 && !event.photos.some((photo) => photo.objectKey === event.coverPhotoObjectKey)) {
    context.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["coverPhotoObjectKey"],
      message: "Choose a cover photograph from this event's uploaded images."
    });
  }
  if (event.status !== "published" && event.isFeaturedInHero) {
    context.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["isFeaturedInHero"],
      message: "Only published events can be featured."
    });
  }
});

export const presignRequestSchema = z.object({
  eventId: z.string().regex(/^[A-Za-z0-9_-]{1,120}$/),
  fileName: z.string().min(1).max(255),
  contentType: z.enum(["image/jpeg", "image/png", "image/webp"]),
  size: z.number().int().positive().max(20 * 1024 * 1024)
});

export const objectKeySchema = z.string().regex(
  /^events\/[A-Za-z0-9_-]{1,120}\/[0-9a-f-]{36}\.(jpg|png|webp)$/i,
  "Invalid event image key."
);

export const categorySchema = z.object({
  name: z.string().trim().min(2).max(80),
  slug: z.string().trim().regex(/^[a-z0-9-]{2,80}$/),
  sortOrder: z.number().int().nonnegative(),
  isPublished: z.boolean()
});

export const serviceSchema = z.object({
  title: z.string().trim().min(2).max(100),
  description: z.string().trim().max(3000),
  coverImage: z.string().url().or(z.literal("")),
  sortOrder: z.number().int().nonnegative(),
  isPublished: z.boolean()
});

export const packageSchema = z.object({
  title: z.string().trim().min(2).max(100),
  description: z.string().trim().max(3000),
  price: z.string().trim().max(80),
  coverImage: z.string().url().or(z.literal("")).optional().default(""),
  includedServices: z.array(z.string().max(100)).max(30),
  sortOrder: z.number().int().nonnegative(),
  isPublished: z.boolean()
});

export const testimonialSchema = z.object({
  clientName: z.string().trim().min(2).max(120),
  quote: z.string().trim().min(10).max(2000),
  eventType: z.string().trim().max(100),
  rating: z.number().int().min(1).max(5),
  photoUrl: z.string().url().or(z.literal("")).optional().default(""),
  videoUrl: z.string().url().or(z.literal("")).optional().default(""),
  sortOrder: z.number().int().nonnegative(),
  isPublished: z.boolean()
});

export const filmSchema = z.object({
  title: z.string().trim().min(2).max(140),
  coupleNames: z.string().trim().max(140).optional().default(""),
  category: z.string().trim().max(80).optional().default("Wedding Film"),
  youtubeUrl: z.string().url().or(z.literal("")),
  thumbnailUrl: z.string().url().or(z.literal("")),
  duration: z.string().trim().max(30).optional().default(""),
  sortOrder: z.number().int().nonnegative(),
  isPublished: z.boolean()
});

export const faqSchema = z.object({
  question: z.string().trim().min(5).max(300),
  answer: z.string().trim().min(5).max(3000),
  sortOrder: z.number().int().nonnegative(),
  isPublished: z.boolean()
});

export const siteSettingsSchema = z.object({
  studioName: z.string().trim().min(2).max(100),
  heroHeadline: z.string().trim().min(2).max(200),
  introduction: z.string().trim().max(5000),
  phone: z.string().max(40),
  whatsapp: z.string().max(40),
  email: z.string().email().or(z.literal("")),
  address: z.string().max(500),
  googleMapsUrl: z.string().url().or(z.literal("")),
  instagramUrl: z.string().url().or(z.literal("")),
  youtubeUrl: z.string().url().or(z.literal("")).optional().default(""),
  defaultHeroImage: z.string().url().or(z.literal("")),
  heroBanners: z.array(z.string().url()).optional().default([]),
  portfolioHeroImages: z.array(z.string().url()).optional().default([]),
  statWeddings: z.string().trim().max(40).optional().default(""),
  statCouples: z.string().trim().max(40).optional().default(""),
  statYears: z.string().trim().max(40).optional().default(""),
  statFilms: z.string().trim().max(40).optional().default("")
});
