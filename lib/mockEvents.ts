import type { EventDocument, EventPhoto } from "@/types/event";

function buildPhoto(
  id: string,
  url: string,
  alt: string,
  width: number,
  height: number,
  sortOrder: number,
  caption?: string
): EventPhoto {
  return { id, url, alt, width, height, sortOrder, caption };
}

export const MOCK_EVENTS: EventDocument[] = [
  {
    id: "evt-whitetown-courtyard-2026",
    title: "White Town Heritage Courtyard — Evening Reception",
    description:
      "An intimate evening celebration inside a restored Franco-Tamil courtyard in White Town, Pondicherry. Warm lantern light across lime-plaster arches as family and guests gathered for music and portraits.",
    eventDate: "2026-12-21",
    eventTime: "18:30 IST",
    location: "Rue Romain Rolland, White Town, Pondicherry",
    coordinates: "11.9341° N, 79.8306° E",
    category: "WEDDING",
    isFeaturedInHero: true,
    status: "published",
    createdAt: "2026-12-21T19:45:00.000Z",
    updatedAt: "2026-12-21T20:10:00.000Z",
    coverPhoto:
      "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1800&q=85",
    photos: [
      buildPhoto(
        "wt-01",
        "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1800&q=85",
        "Candlelit reception inside the White Town heritage courtyard",
        1800,
        1200,
        0,
        "Main courtyard arrival at dusk — White Town"
      ),
      buildPhoto(
        "wt-02",
        "https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=1600&q=85",
        "Long banquet table styled with minimal stoneware and warm tapers",
        1600,
        1067,
        1,
        "Courtyard dinner table sequence"
      ),
      buildPhoto(
        "wt-03",
        "https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?auto=format&fit=crop&w=1600&q=85",
        "Guests conversing under suspended warm filament lighting",
        1600,
        1067,
        2,
        "Evening conversation in the colonnade"
      ),
      buildPhoto(
        "wt-04",
        "https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&w=1600&q=85",
        "Editorial portrait of coastal florals in smoked glass",
        1600,
        2000,
        3,
        "Botanical detail — smoked vessel"
      ),
      buildPhoto(
        "wt-05",
        "https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=1600&q=85",
        "Minimalist place setting with linen and stoneware",
        1600,
        1067,
        4,
        "Reception table study"
      ),
      buildPhoto(
        "wt-06",
        "https://images.unsplash.com/photo-1505236858219-8359eb29e329?auto=format&fit=crop&w=1600&q=85",
        "Wide view of evening courtyard celebration with warm ambient glow",
        1600,
        1067,
        5,
        "Heritage hall perspective"
      ),
      buildPhoto(
        "wt-07",
        "https://images.unsplash.com/photo-1513151233558-d860c5398176?auto=format&fit=crop&w=1600&q=85",
        "Celebratory toast captured in crisp low-light contrast",
        1600,
        1067,
        6,
        "Family toast & remarks"
      ),
      buildPhoto(
        "wt-08",
        "https://images.unsplash.com/photo-1530103862676-de8c9debad1d?auto=format&fit=crop&w=1600&q=85",
        "Atmospheric interior lighting against heritage plaster walls",
        1600,
        1067,
        7,
        "Veranda light study"
      ),
      buildPhoto(
        "wt-09",
        "https://images.unsplash.com/photo-1478146896981-b80fe463b330?auto=format&fit=crop&w=1600&q=85",
        "Minimalist floral installation framed by arched timber doors",
        1600,
        1067,
        8,
        "Timber arch detail"
      ),
      buildPhoto(
        "wt-10",
        "https://images.unsplash.com/photo-1520854221256-17451cc331bf?auto=format&fit=crop&w=1600&q=85",
        "Closing portrait beneath the lantern-lit veranda",
        1600,
        1067,
        9,
        "Closing frame — White Town"
      )
    ]
  },
  {
    id: "evt-promenade-twilight-2026",
    title: "Promenade Beachfront — Twilight Engagement",
    description:
      "Golden-hour coastal walk along Goubert Avenue followed by a private rooftop dinner overlooking the Bay of Bengal.",
    eventDate: "2026-12-18",
    eventTime: "17:45 IST",
    location: "Goubert Avenue, Promenade Beach, Pondicherry",
    coordinates: "11.9315° N, 79.8358° E",
    category: "ENGAGEMENT",
    isFeaturedInHero: false,
    status: "published",
    createdAt: "2026-12-18T11:30:00.000Z",
    updatedAt: "2026-12-18T12:15:00.000Z",
    coverPhoto:
      "https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=1600&q=85",
    photos: [
      buildPhoto(
        "pb-01",
        "https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=1600&q=85",
        "Guests gathered at the beachfront terrace reception",
        1600,
        1067,
        0,
        "Promenade terrace opening"
      ),
      buildPhoto(
        "pb-02",
        "https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1600&q=85",
        "Evening welcome address overlooking the coast",
        1600,
        1067,
        1,
        "Welcome address"
      ),
      buildPhoto(
        "pb-03",
        "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=1600&q=85",
        "Warm evening lighting across the sea-facing deck",
        1600,
        1067,
        2,
        "Sea-breeze deck lighting"
      ),
      buildPhoto(
        "pb-04",
        "https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?auto=format&fit=crop&w=1600&q=85",
        "Silhouette of family and friends during acoustic performance",
        1600,
        1067,
        3,
        "Acoustic set silhouette"
      ),
      buildPhoto(
        "pb-05",
        "https://images.unsplash.com/photo-1515169067868-5387ec356754?auto=format&fit=crop&w=1600&q=85",
        "Candid conversation in the rooftop lounge",
        1600,
        1067,
        4,
        "Lounge candid"
      ),
      buildPhoto(
        "pb-06",
        "https://images.unsplash.com/photo-1528605248644-14dd04022da1?auto=format&fit=crop&w=1600&q=85",
        "Coastal supper shared with close family",
        1600,
        1067,
        5,
        "Twilight supper"
      ),
      buildPhoto(
        "pb-07",
        "https://images.unsplash.com/photo-1517457373958-b7bdd4587205?auto=format&fit=crop&w=1600&q=85",
        "Final frame along the stone staircase at nightfall",
        1600,
        1067,
        6,
        "Closing hour — Goubert Avenue"
      )
    ]
  },
  {
    id: "evt-auroville-pavilion-2026",
    title: "Auroville Banyan Pavilion — Cultural Gathering",
    description:
      "An open-air acoustic evening and monochrome exhibition hosted beneath the banyan canopy near Auroville, Puducherry.",
    eventDate: "2026-12-18",
    eventTime: "20:30 IST",
    location: "Auroville, Puducherry",
    coordinates: "12.0070° N, 79.8106° E",
    category: "CULTURAL",
    isFeaturedInHero: false,
    status: "published",
    createdAt: "2026-12-18T21:45:00.000Z",
    updatedAt: "2026-12-18T22:00:00.000Z",
    coverPhoto:
      "https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=1600&q=85",
    photos: [
      buildPhoto(
        "av-01",
        "https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=1600&q=85",
        "Open pavilion dining hall prepared for cultural evening",
        1600,
        1067,
        0,
        "Banyan pavilion hall"
      ),
      buildPhoto(
        "av-02",
        "https://images.unsplash.com/photo-1469371670807-013ccf25f16a?auto=format&fit=crop&w=1600&q=85",
        "Garden gathering under warm canopy lights",
        1600,
        1067,
        1,
        "Garden aperitif"
      ),
      buildPhoto(
        "av-03",
        "https://images.unsplash.com/photo-1507504031003-b417219a0fde?auto=format&fit=crop&w=1600&q=85",
        "Hand-printed program card and ceramic tableware",
        1600,
        1067,
        2,
        "Program & ceramic study"
      ),
      buildPhoto(
        "av-04",
        "https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?auto=format&fit=crop&w=1600&q=85",
        "Live instrumental performance illuminated by single spot",
        1600,
        1067,
        3,
        "Late-evening ensemble"
      )
    ]
  },
  {
    id: "evt-serenity-dawn-2026",
    title: "Serenity Beach — Dawn Portrait Study",
    description:
      "Single-frame documentation of an early-morning coastal portrait session along Serenity Beach, Pondicherry.",
    eventDate: "2026-12-12",
    eventTime: "06:15 IST",
    location: "Serenity Beach, Kottakuppam, Pondicherry",
    coordinates: "11.9647° N, 79.8431° E",
    category: "PORTRAIT",
    isFeaturedInHero: false,
    status: "published",
    createdAt: "2026-12-12T08:00:00.000Z",
    updatedAt: "2026-12-12T08:15:00.000Z",
    coverPhoto:
      "https://images.unsplash.com/photo-1505373877841-8d25f7d46678?auto=format&fit=crop&w=1600&q=85",
    photos: [
      buildPhoto(
        "sb-01",
        "https://images.unsplash.com/photo-1505373877841-8d25f7d46678?auto=format&fit=crop&w=1600&q=85",
        "Speaker and guests during morning gathering near the coast",
        1600,
        1067,
        0,
        "06:15 IST — Dawn coastal study"
      )
    ]
  }
];
