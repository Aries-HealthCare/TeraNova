import type { Metadata } from "next";
import { AdminDemoDashboardClient } from "@/components/admin/AdminDemoDashboardClient";

export const metadata: Metadata = {
  title: "TeraNova Admin CRM — Pipeline, Leads, Quotes & Demo Ops",
  robots: { index: false, follow: false },
};

export default function AdminCrmPage() {
  return <AdminDemoDashboardClient />;
}
