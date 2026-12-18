import type { Metadata } from "next";
import { AboutPage } from "@/components/public/static-pages";

export const metadata: Metadata = {
  title: "About | Sam Studio",
  description: "Learn about Sam Studio and the stories we love to photograph."
};

export default function Page() {
  return <AboutPage />;
}
