import type { Metadata } from "next";
import { PortfolioPage } from "@/components/public/portfolio-page";

export const metadata: Metadata = {
  title: "Portfolio | Sam Studio",
  description: "Explore selected wedding photography stories by Sam Studio in Puducherry and beyond."
};

export default function Page() {
  return <PortfolioPage />;
}
