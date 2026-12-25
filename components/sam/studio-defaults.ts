import type {
  EventRecord,
  FaqRecord,
  FilmRecord,
  PackageRecord,
  ServiceRecord,
  TestimonialRecord
} from "@/types/content";

export const DEFAULT_HERO_BANNERS: string[] = [
  "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=2000&q=85",
  "https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=2000&q=85",
  "https://images.unsplash.com/photo-1583939003579-730e3918a45a?auto=format&fit=crop&w=2000&q=85"
];

export const DEFAULT_SERVICES: ServiceRecord[] = [
  {
    id: "srv-wedding",
    title: "Wedding Photography",
    description:
      "Editorial, emotionally resonant coverage of every sacred vow, glance, and celebration from dawn rituals to midnight toasts.",
    coverImage: "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1400&q=80",
    sortOrder: 1,
    isPublished: true
  },
  {
    id: "srv-candid",
    title: "Candid Photography",
    description:
      "Unscripted laughter, quiet tears, and fleeting human connections captured discreetly without interrupting the moment.",
    coverImage: "https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&w=1400&q=80",
    sortOrder: 2,
    isPublished: true
  },
  {
    id: "srv-traditional",
    title: "Traditional Photography",
    description:
      "Timeless, finely composed family portraits and ceremonial documentation preserving heritage, attire, and lineage.",
    coverImage: "https://images.unsplash.com/photo-1583939003579-730e3918a45a?auto=format&fit=crop&w=1400&q=80",
    sortOrder: 3,
    isPublished: true
  },
  {
    id: "srv-cinema",
    title: "Wedding Cinematography",
    description:
      "4K multi-camera visual storytelling scored with atmospheric sound design, ambient vows, and cinema-grade color grading.",
    coverImage: "https://images.unsplash.com/photo-1537633552985-df8429e8048b?auto=format&fit=crop&w=1400&q=80",
    sortOrder: 4,
    isPublished: true
  },
  {
    id: "srv-prewedding",
    title: "Pre-Wedding Photography",
    description:
      "Intimate destination and editorial couple sessions crafted around natural light, architecture, and your personal chemistry.",
    coverImage: "https://images.unsplash.com/photo-1529636798458-92182e662485?auto=format&fit=crop&w=1400&q=80",
    sortOrder: 5,
    isPublished: true
  },
  {
    id: "srv-engagement",
    title: "Engagement Photography",
    description:
      "Refined coverage of your ring ceremony and intimate family celebrations marking the beginning of forever.",
    coverImage: "https://images.unsplash.com/photo-1515934751635-c81c6bc9a2d8?auto=format&fit=crop&w=1400&q=80",
    sortOrder: 6,
    isPublished: true
  },
  {
    id: "srv-reception",
    title: "Reception Photography",
    description:
      "High-energy evening portraiture, stage grandeur, and candid celebration under sculpted architectural lighting.",
    coverImage: "https://images.unsplash.com/photo-1465495976277-4387d4b0b4c6?auto=format&fit=crop&w=1400&q=80",
    sortOrder: 7,
    isPublished: true
  },
  {
    id: "srv-maternity",
    title: "Baby & Maternity Photography",
    description:
      "Gentle, warm, natural-light portraiture celebrating motherhood, newborn milestones, and growing families.",
    coverImage: "https://images.unsplash.com/photo-1519689680058-324335c77eba?auto=format&fit=crop&w=1400&q=80",
    sortOrder: 8,
    isPublished: true
  },
  {
    id: "srv-events",
    title: "Birthday & Special Events",
    description:
      "Editorial documentation of milestone anniversaries, private galas, and cherished family gatherings.",
    coverImage: "https://images.unsplash.com/photo-1530103862676-de8c9debad1d?auto=format&fit=crop&w=1400&q=80",
    sortOrder: 9,
    isPublished: true
  },
  {
    id: "srv-outdoor-studio",
    title: "Outdoor & Studio Photography",
    description:
      "Fine-art editorial portraits photographed in controlled studio lighting or curated outdoor locations.",
    coverImage: "https://images.unsplash.com/photo-1520854221256-17451cc331bf?auto=format&fit=crop&w=1400&q=80",
    sortOrder: 10,
    isPublished: true
  }
];

export const DEFAULT_PACKAGES: PackageRecord[] = [
  {
    id: "pkg-silver",
    title: "SILVER PACKAGE",
    description: "Essential wedding coverage crafted with classic precision and timeless clarity.",
    price: "",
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
    title: "GOLD PACKAGE",
    description: "A balanced blend of candid storytelling, traditional coverage, and handcrafted print.",
    price: "",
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
    title: "PLATINUM PACKAGE",
    description: "Full-scale editorial photography and cinematic filmmaking for grand celebrations.",
    price: "",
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
    title: "DIAMOND PACKAGE",
    description: "Our signature luxury wedding documentary and multi-camera editorial experience.",
    price: "",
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

export const DEFAULT_TESTIMONIALS: TestimonialRecord[] = [
  {
    id: "sample-testimonial-1",
    clientName: "Sample Client Review (Replace in Admin)",
    quote:
      "Placeholder testimonial: Replace this sample quote with verified feedback from a real SAM STUDIO couple in the Admin Testimonials dashboard.",
    eventType: "Sample Placeholder — Wedding Photography & Film",
    rating: 5,
    photoUrl: "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=900&q=80",
    videoUrl: "",
    sortOrder: 1,
    isPublished: true
  }
];

export const DEFAULT_FAQS: FaqRecord[] = [
  {
    id: "faq-1",
    question: "How early should we book our wedding photography?",
    answer:
      "We recommend reserving your dates 4 to 8 months in advance, especially for peak wedding seasons and multi-day destination celebrations, so our senior photography and cinematography team can dedicate full creative attention to your story.",
    sortOrder: 1,
    isPublished: true
  },
  {
    id: "faq-2",
    question: "What photography packages do you offer?",
    answer:
      "We offer four signature collections — Silver, Gold, Platinum, and Diamond — ranging from essential traditional coverage to full multi-camera cinematography, drone coverage, handcrafted albums, and documentary wedding films.",
    sortOrder: 2,
    isPublished: true
  },
  {
    id: "faq-3",
    question: "Do you provide candid photography?",
    answer:
      "Yes. Candid storytelling is at the heart of SAM STUDIO. Our photographers focus on genuine, unposed emotions, quiet glances, and spontaneous joy alongside refined editorial portraits.",
    sortOrder: 3,
    isPublished: true
  },
  {
    id: "faq-4",
    question: "When will we receive our wedding photographs?",
    answer:
      "A curated preview gallery is shared shortly after your celebration, followed by your complete color-graded digital archive within 4 to 6 weeks, and handcrafted wedding films and albums shortly thereafter.",
    sortOrder: 4,
    isPublished: true
  },
  {
    id: "faq-5",
    question: "Do you provide wedding cinematography?",
    answer:
      "Yes. Our cinematography team creates cinematic wedding highlights, teaser reels, and signature 10–15 minute Wedding Documentary Films capturing interviews, rituals, and live sound.",
    sortOrder: 5,
    isPublished: true
  },
  {
    id: "faq-6",
    question: "Can we customize our packages?",
    answer:
      "Every celebration is unique. Any of our four packages can be tailored to match your number of events, guest count, additional creative sessions, or heirloom album preferences.",
    sortOrder: 6,
    isPublished: true
  },
  {
    id: "faq-7",
    question: "Do you travel to other cities?",
    answer:
      "Yes. While rooted in South India, SAM STUDIO travels across India and internationally for destination weddings, pre-wedding editorials, and family celebrations.",
    sortOrder: 7,
    isPublished: true
  },
  {
    id: "faq-8",
    question: "How can we confirm our booking?",
    answer:
      "Simply submit the booking enquiry form below or message us on WhatsApp with your event dates and venue. Once we confirm availability and finalize your custom collection, a booking retainer secures your dates.",
    sortOrder: 8,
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
