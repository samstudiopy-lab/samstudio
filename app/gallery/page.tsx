import type { Metadata } from "next";
import { GalleryPage } from "@/components/public/portfolio-page";

export const metadata: Metadata = {
  title: "Gallery | Sam Studio",
  description: "Browse the wedding photographs and event galleries captured by Sam Studio."
};

export default function Page() {
  return <GalleryPage />;
}
