import type { Metadata } from "next";
import { CalendarPage } from "@/components/public/calendar-page";

export const metadata: Metadata = {
  title: "Story Calendar | Sam Studio",
  description: "Browse published Sam Studio event stories by date, with photographs and event details."
};

export default function Page() {
  return <CalendarPage />;
}
