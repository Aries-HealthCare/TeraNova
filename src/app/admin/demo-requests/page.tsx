import type { Metadata } from "next";
import { AdminDemoDashboardClient } from "@/components/admin/AdminDemoDashboardClient";

export const metadata: Metadata = {
  title: "Admin — Demo Requests & Conversion Ops",
  robots: { index: false, follow: false },
};

export default function AdminDemoRequestsPage() {
  return <AdminDemoDashboardClient />;
}
