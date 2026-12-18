import type { Metadata } from "next";
import { FaqPage } from "@/components/public/static-pages";

export const metadata: Metadata = {
  title: "FAQ | Sam Studio",
  description: "Answers to common questions about exploring Sam Studio's photography archive and getting in touch."
};

export default function Page() {
  return <FaqPage />;
}
