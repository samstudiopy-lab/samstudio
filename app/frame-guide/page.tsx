import type { Metadata } from "next";
import FrameGuidePage from "@/components/frame-guide/FrameGuidePage";

export const metadata: Metadata = {
  title: "3D Photo Frame Studio & Price Guide",
  description:
    "Interactive Three.js 3D photo frame preview paired with the complete 5-style corner sample & 15-size INR price guide.",
};

export default function Page() {
  return <FrameGuidePage />;
}
