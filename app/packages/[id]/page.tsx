import type { Metadata } from "next";
import { PackageDetailPage } from "@/components/sam/PackageDetailPage";

export const metadata: Metadata = {
  title: "Wedding Package | Sam Studio",
  description: "Explore a wedding photography and cinematography package from Sam Studio."
};

export default async function Page({
  params
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <PackageDetailPage packageId={id} />;
}
