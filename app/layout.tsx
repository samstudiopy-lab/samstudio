import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, JetBrains_Mono, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-serif",
  display: "swap"
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap"
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap"
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"
  ),
  title: {
    default: "SAM STUDIO — Luxury Wedding Photography & Cinematography",
    template: "%s | SAM STUDIO"
  },
  description:
    "SAM STUDIO is a luxury wedding photography and cinematography studio in Puducherry crafting timeless editorial stories, candid moments, and documentary wedding films.",
  keywords: [
    "SAM STUDIO",
    "wedding photography Puducherry",
    "candid wedding photography",
    "wedding cinematography",
    "pre-wedding photography",
    "destination wedding photographer India"
  ],
  alternates: {
    canonical: "/"
  },
  robots: {
    index: true,
    follow: true
  },
  openGraph: {
    siteName: "SAM STUDIO",
    locale: "en_IN",
    title: "SAM STUDIO — Luxury Wedding Photography & Cinematography",
    description:
      "We don't just capture moments. We preserve forever. Timeless wedding photography and cinematic documentary films by SAM STUDIO.",
    type: "website",
    images: [
      {
        url: "/logo.jpeg",
        width: 800,
        height: 800,
        alt: "SAM STUDIO"
      }
    ]
  },
  twitter: {
    card: "summary_large_image",
    title: "SAM STUDIO — Luxury Wedding Photography & Cinematography",
    description:
      "Timeless wedding photography, editorial portraits, and cinematic documentary films by SAM STUDIO.",
    images: ["/logo.jpeg"]
  },
  icons: {
    icon: [{ url: "/icon.svg", type: "image/svg+xml" }],
    apple: "/logo.jpeg"
  }
};

export const viewport: Viewport = {
  viewportFit: "cover"
};

export default function RootLayout({
  children
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      data-theme="light"
      className={`${cormorant.variable} ${plusJakarta.variable} ${jetbrainsMono.variable}`}
    >
      <body className="min-h-screen bg-ivory font-sans text-charcoal antialiased selection:bg-gold selection:text-charcoal">
        {children}
      </body>
    </html>
  );
}
