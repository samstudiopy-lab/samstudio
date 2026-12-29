import type { Metadata } from "next";
import { PackageListingPage } from "@/components/sam/PackageListingPage";

export const metadata: Metadata = {
  title: "Wedding Packages | Sam Studio",
  description:
    "Explore all wedding photography and cinematography packages from Sam Studio."
};

export default function Page() {
  return <PackageListingPage />;
}
