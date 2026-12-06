import type { Metadata } from "next";
import { DemoReviewPortalClient } from "@/components/free-demo/DemoReviewPortalClient";

export const metadata: Metadata = {
  title: "Private Homepage Demo Review | TeraNova Infotech",
  robots: { index: false, follow: false },
};

export default async function DemoReviewPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  return <DemoReviewPortalClient reviewToken={token} />;
}
