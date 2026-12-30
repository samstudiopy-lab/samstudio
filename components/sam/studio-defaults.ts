import type {
  EventRecord,
  FaqRecord,
  FilmRecord,
  PackageRecord
} from "@/types/content";

export const DEFAULT_HERO_BANNERS: string[] = [
  "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=2000&q=85",
  "https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=2000&q=85",
  "https://images.unsplash.com/photo-1583939003579-730e3918a45a?auto=format&fit=crop&w=2000&q=85"
];

export const DEFAULT_PACKAGES: PackageRecord[] = [
  {
    id: "pkg-silver",
    title: "Silver Package",
    description: "Perfect for intimate weddings looking for complete essential photo and video coverage.",
    price: "",
    coverImage: "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=900&q=80",
    includedServices: [
      "Essential wedding coverage",
      "Traditional photography",
      "Traditional videography",
      "Digital photo delivery"
    ],
    sortOrder: 1,
    isPublished: true
  },
  {
    id: "pkg-gold",
    title: "Gold Package",
    description: "Ideal for couples who want candid moments, traditional rituals, and stylish wedding memories.",
    price: "",
    coverImage: "https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=900&q=80",
    includedServices: [
      "Traditional photography",
      "Candid photography",
      "Traditional videography",
      "Candid cinematography",
      "Wedding album"
    ],
    sortOrder: 2,
    isPublished: true
  },
  {
    id: "pkg-platinum",
    title: "Platinum Package",
    description: "Best for grand weddings with comprehensive coverage, aerial views, and luxury experience.",
    price: "",
    coverImage: "https://images.unsplash.com/photo-1583939003579-730e3918a45a?auto=format&fit=crop&w=900&q=80",
    includedServices: [
      "Complete wedding photography",
      "Candid photography and cinematography",
      "Premium wedding film",
      "Wedding album",
      "Drone coverage where permitted"
    ],
    sortOrder: 3,
    isPublished: true
  },
  {
    id: "pkg-diamond",
    title: "Diamond Package",
    description:
      "This signature luxury collection ensures every emotional detail is captured through multi-camera cinematography, documentary storytelling, and heirloom prints.",
    price: "",
    coverImage: "https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&w=1200&q=80",
    includedServices: [
      "Luxury wedding photography experience",
      "Multi-camera cinematography",
      "Cinematic wedding documentary",
      "Candid photography and video",
      "Premium albums and digital delivery",
      "Additional creative coverage"
    ],
    sortOrder: 4,
    isPublished: true
  }
];

export const DEFAULT_STORIES: EventRecord[] = [
  {
    id: "sample-story-1",
    title: "Aanya & Vikram — Coastal Vows",
    coupleNames: "Aanya & Vikram",
    description:
      "An intimate golden-hour wedding along the French Quarter and Promenade coastline, weaving heirloom silk traditions with quiet coastal light.",
    eventDate: "2026-11-18",
    eventTime: "06:30 AM",
    location: "Puducherry, India",
    categoryId: "Wedding",
    coverPhoto: "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1600&q=85",
    coverPhotoObjectKey: "sample-1",
    videoUrl: "",
    isFeaturedInHero: true,
    status: "published",
    createdAt: "2026-11-18T00:00:00.000Z",
    updatedAt: "2026-11-18T00:00:00.000Z",
    publishedAt: "2026-11-18T00:00:00.000Z",
    createdBy: "sam-studio",
    photos: [
      {
        id: "p1",
        objectKey: "sample-1",
        url: "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1600&q=85",
        alt: "Bride and groom walking together at golden hour",
        width: 1600,
        height: 1067,
        sortOrder: 0,
        contentType: "image/jpeg",
        size: 100000
      },
      {
        id: "p2",
        objectKey: "sample-2",
        url: "https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=1600&q=85",
        alt: "Editorial couple portrait in warm natural light",
        width: 1600,
        height: 1067,
        sortOrder: 1,
        contentType: "image/jpeg",
        size: 100000
      },
      {
        id: "p3",
        objectKey: "sample-3",
        url: "https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&w=1600&q=85",
        alt: "Candid wedding celebration moment",
        width: 1600,
        height: 1067,
        sortOrder: 2,
        contentType: "image/jpeg",
        size: 100000
      }
    ]
  },
  {
    id: "sample-story-2",
    title: "Meera & Arjun — Heritage Courtyard",
    coupleNames: "Meera & Arjun",
    description:
      "Three days of jasmine garlands, candlelit sangeet nights, and deeply emotional family blessings in a restored Chettinad courtyard.",
    eventDate: "2026-10-24",
    eventTime: "07:00 PM",
    location: "Chennai, India",
    categoryId: "Destination Wedding",
    coverPhoto: "https://images.unsplash.com/photo-1583939003579-730e3918a45a?auto=format&fit=crop&w=1600&q=85",
    coverPhotoObjectKey: "sample-4",
    videoUrl: "",
    isFeaturedInHero: false,
    status: "published",
    createdAt: "2026-10-24T00:00:00.000Z",
    updatedAt: "2026-10-24T00:00:00.000Z",
    publishedAt: "2026-10-24T00:00:00.000Z",
    createdBy: "sam-studio",
    photos: [
      {
        id: "p4",
        objectKey: "sample-4",
        url: "https://images.unsplash.com/photo-1583939003579-730e3918a45a?auto=format&fit=crop&w=1600&q=85",
        alt: "Traditional wedding ceremony rituals",
        width: 1600,
        height: 1067,
        sortOrder: 0,
        contentType: "image/jpeg",
        size: 100000
      },
      {
        id: "p5",
        objectKey: "sample-5",
        url: "https://images.unsplash.com/photo-1465495976277-4387d4b0b4c6?auto=format&fit=crop&w=1600&q=85",
        alt: "Evening wedding reception ambiance",
        width: 1600,
        height: 1067,
        sortOrder: 1,
        contentType: "image/jpeg",
        size: 100000
      }
    ]
  },
  {
    id: "sample-story-3",
    title: "Diya & Rohan — Dawn by the Sea",
    coupleNames: "Diya & Rohan",
    description:
      "A serene pre-wedding editorial photographed at first light, celebrating stillness, architecture, and effortless connection.",
    eventDate: "2026-09-12",
    eventTime: "05:45 AM",
    location: "Mahabalipuram, India",
    categoryId: "Pre-Wedding",
    coverPhoto: "https://images.unsplash.com/photo-1529636798458-92182e662485?auto=format&fit=crop&w=1600&q=85",
    coverPhotoObjectKey: "sample-6",
    videoUrl: "",
    isFeaturedInHero: false,
    status: "published",
    createdAt: "2026-09-12T00:00:00.000Z",
    updatedAt: "2026-09-12T00:00:00.000Z",
    publishedAt: "2026-09-12T00:00:00.000Z",
    createdBy: "sam-studio",
    photos: [
      {
        id: "p6",
        objectKey: "sample-6",
        url: "https://images.unsplash.com/photo-1529636798458-92182e662485?auto=format&fit=crop&w=1600&q=85",
        alt: "Pre-wedding editorial couple portrait",
        width: 1600,
        height: 1067,
        sortOrder: 0,
        contentType: "image/jpeg",
        size: 100000
      }
    ]
  }
];

export const DEFAULT_FILMS: FilmRecord[] = [
  {
    id: "sample-film-1",
    title: "Echoes of Forever — Wedding Highlight",
    coupleNames: "Sample Film Showcase (Add Your YouTube Film in Admin)",
    category: "Cinematic Highlight",
    youtubeUrl: "",
    thumbnailUrl: "https://images.unsplash.com/photo-1537633552985-df8429e8048b?auto=format&fit=crop&w=1600&q=85",
    duration: "04:18",
    sortOrder: 1,
    isPublished: true
  },
  {
    id: "sample-film-2",
    title: "Two Families, One Story — Documentary",
    coupleNames: "Sample Documentary Showcase (Add Your YouTube Film in Admin)",
    category: "Wedding Documentary",
    youtubeUrl: "",
    thumbnailUrl: "https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=1600&q=85",
    duration: "12:40",
    sortOrder: 2,
    isPublished: true
  }
];

export const DEFAULT_FAQS: FaqRecord[] = [
  {
    id: "faq-1",
    question: "How far in advance should we reserve our wedding dates?",
    answer:
      "We recommend booking 4 to 8 months ahead, particularly for auspicious dates and multi-day destination celebrations. Because we take on a curated number of weddings each season, early reservation ensures our senior photography and cinematography team is dedicated exclusively to your celebration.",
    sortOrder: 1,
    isPublished: true
  },
  {
    id: "faq-2",
    question: "What does your wedding photography & cinematography style look like?",
    answer:
      "Our approach blends unscripted documentary storytelling with refined editorial portraiture. We focus on quiet glances, heirloom traditions, and genuine emotion—preserving every frame in timeless, true-to-life color rather than fleeting trends.",
    sortOrder: 2,
    isPublished: true
  },
  {
    id: "faq-3",
    question: "Can we tailor a collection to match our events and rituals?",
    answer:
      "Absolutely. Every celebration has its own rhythm—from intimate temple ceremonies and coastal pre-weddings to grand multi-day receptions. We craft bespoke coverage plans covering candid & traditional photography, 4K cinema, drone aerials, and heirloom albums.",
    sortOrder: 3,
    isPublished: true
  },
  {
    id: "faq-4",
    question: "When will we receive our curated gallery, films, and albums?",
    answer:
      "A handpicked preview gallery arrives within days of your celebration so you can relive the highlights right away. Your complete color-graded digital archive is delivered within 4 to 6 weeks, followed by your signature wedding film and custom-bound fine-art albums.",
    sortOrder: 4,
    isPublished: true
  },
  {
    id: "faq-5",
    question: "Do you travel outside Puducherry for destination celebrations?",
    answer:
      "Yes. While our studio is rooted in Puducherry, our team regularly travels across Chennai, Bengaluru, Chettinad, Kerala, Rajasthan, and international destinations for weddings and editorial couple sessions.",
    sortOrder: 5,
    isPublished: true
  },
  {
    id: "faq-6",
    question: "How do we confirm our booking with SAM STUDIO?",
    answer:
      "Share your celebration dates, venue, and vision through our enquiry form or WhatsApp. Once we confirm availability and finalize your bespoke collection together, a booking retainer officially locks your dates on our studio calendar.",
    sortOrder: 6,
    isPublished: true
  }
];

export const JOURNEY_MILESTONES = [
  {
    year: "Chapter I",
    title: "The First Frame",
    caption: "Where a love for natural light, darkroom discipline, and human emotion laid the foundation of SAM STUDIO.",
    image: "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=1200&q=80",
    tag: "Origins & Craft"
  },
  {
    year: "Chapter II",
    title: "Behind Every Lens",
    caption: "Building an intimate collective of visual storytellers, candid artists, and cinema directors who move unseen.",
    image: "https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?auto=format&fit=crop&w=1200&q=80",
    tag: "The Collective"
  },
  {
    year: "Chapter III",
    title: "The Documentary Approach",
    caption: "Evolving beyond posed portraits into unscripted wedding documentary filmmaking that preserves voices and family bonds.",
    image: "https://images.unsplash.com/photo-1537633552985-df8429e8048b?auto=format&fit=crop&w=1200&q=80",
    tag: "Cinematography"
  },
  {
    year: "Chapter IV",
    title: "The Editorial Atelier",
    caption: "Crafting heirloom albums, private film screenings, and timeless visual archives for couples across the globe.",
    image: "https://images.unsplash.com/photo-1520854221256-17451cc331bf?auto=format&fit=crop&w=1200&q=80",
    tag: "Today"
  }
];

export function extractYouTubeId(url: string): string | null {
  if (!url) return null;
  try {
    const parsed = new URL(url);
    if (parsed.hostname.includes("youtu.be")) {
      return parsed.pathname.slice(1).split("/")[0] || null;
    }
    if (parsed.hostname.includes("youtube.com")) {
      if (parsed.pathname.startsWith("/shorts/")) {
        return parsed.pathname.split("/")[2] || null;
      }
      if (parsed.pathname.startsWith("/embed/")) {
        return parsed.pathname.split("/")[2] || null;
      }
      return parsed.searchParams.get("v");
    }
    return null;
  } catch {
    return null;
  }
}

export function getWhatsAppHref(whatsappNumber: string, message: string): string {
  const digits = whatsappNumber.replace(/[^\d]/g, "");
  if (!digits) return "#contact";
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}
