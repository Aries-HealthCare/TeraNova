import type { Metadata } from "next";
import { DemoTrackingClient } from "@/components/free-demo/DemoTrackingClient";

export const metadata: Metadata = {
  title: "Track Your Demo Request | TeraNova Infotech",
  robots: { index: false, follow: false },
};

export default function DemoTrackPage() {
  return <DemoTrackingClient />;
}
