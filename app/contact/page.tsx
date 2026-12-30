import type { Metadata } from "next";
import { ContactPage } from "@/components/public/static-pages";

export const metadata: Metadata = {
  title: "Contact | Sam Studio",
  description: "Contact Sam Studio about photography for your event."
};

export default function Page() {
  return <ContactPage />;
}
