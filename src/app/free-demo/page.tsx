import type { Metadata } from "next";
import { absoluteUrl } from "@/lib/seo";
import { resolveServerPricingContext } from "@/lib/geo-pricing.server";
import { normalizeDemoPackageId } from "@/lib/demo-validation";
import { getDemoCommercialPolicy } from "@/lib/demo-types";
import { FreeDemoExperience } from "@/components/free-demo/FreeDemoExperience";

const TITLE = "Free Personalised Homepage Demo — See Your New Website Before You Pay";
const DESCRIPTION =
  "Request a 100% free personalised homepage concept tailored to your brand, industry, and regional market. No credit card required and zero obligation to purchase.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: {
    canonical: absoluteUrl("/free-demo"),
  },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: absoluteUrl("/free-demo"),
    type: "website",
  },
};

interface FreeDemoPageProps {
  searchParams: Promise<{ package?: string; pkg?: string }>;
}

export default async function FreeDemoPage({ searchParams }: FreeDemoPageProps) {
  const [params, pricingContext] = await Promise.all([
    searchParams,
    resolveServerPricingContext(),
  ]);

  const initialPackageId = normalizeDemoPackageId(params.package || params.pkg);
  const policy = getDemoCommercialPolicy();

  return (
    <FreeDemoExperience
      initialPackageId={initialPackageId}
      initialCountryCode={pricingContext.activeIso}
      turnaroundNotice={policy.turnaroundNotice}
    />
  );
}
