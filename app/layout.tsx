import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: "Sam Studio — Every moment, remembered",
  description:
    "A living archive of the weddings, gatherings and little moments that make a life. Explore the Sam Studio event archive by date.",
  openGraph: {
    title: "Sam Studio — Every moment, remembered",
    description: "A living archive of moments worth remembering.",
    type: "website"
  }
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
