import type { Metadata } from "next";
import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { RazorpayCheckoutPortal } from "@/components/payments/RazorpayCheckoutPortal";
import { siteConfig } from "@/config/site";
import { buildBreadcrumbJsonLd } from "@/lib/seo";
import type { PaymentCurrency } from "@/lib/razorpay";

export const metadata: Metadata = {
  title: "Secure Payment Portal — Pay Deposit or Invoice via Razorpay",
  description:
    "Pay your TeraNova Infotech project kickoff deposit, monthly care plan or written milestone invoice securely in USD or INR via Razorpay.",
  alternates: {
    canonical: "/pay",
  },
  openGraph: {
    title: `Secure Payment Portal | ${siteConfig.brandName}`,
    description:
      "Encrypted USD & INR payment collection powered by Razorpay with server-side signature verification.",
    url: `${siteConfig.url}/pay`,
  },
};

export default async function PaymentPortalPage({
  searchParams,
}: {
  searchParams: Promise<{
    plan?: string;
    currency?: string;
    amount?: string;
    ref?: string;
  }>;
}) {
  const params = await searchParams;
  const initialCurrency: PaymentCurrency =
    params.currency?.toUpperCase() === "INR" ? "INR" : "USD";

  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Pricing", path: "/pricing" },
    { name: "Secure Payment Portal", path: "/pay" },
  ]);

  return (
    <div className="relative overflow-hidden bg-[#05070D] pt-28 pb-24 lg:pt-32">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[500px] bg-[radial-gradient(ellipse_65%_45%_at_30%_0%,rgba(212,175,55,0.14),rgba(0,217,255,0.08)_50%,transparent_75%)]"
      />

      <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <nav aria-label="Breadcrumb" className="mb-6 flex items-center gap-2 text-xs text-[#A4AEC4]">
          <Link href="/" className="hover:text-[#FFD36A]">
            Home
          </Link>
          <span>/</span>
          <Link href="/pricing" className="hover:text-[#FFD36A]">
            Pricing
          </Link>
          <span>/</span>
          <span className="text-[#FFF1C6]">Secure Payment</span>
        </nav>

        <header className="max-w-3xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#D4AF37]/50 bg-[#081326]/85 px-4 py-1.5">
            <ShieldCheck className="h-3.5 w-3.5 text-[#FFD36A]" />
            <span className="font-mono text-[11px] font-semibold tracking-[0.2em] text-[#FFF1C6] uppercase">
              Encrypted Razorpay Payment Collection
            </span>
          </div>
          <h1 className="mt-4 font-display text-3xl font-bold tracking-[-0.03em] text-white sm:text-5xl">
            Pay Your Kickoff Deposit or{" "}
            <span className="text-gradient-signature">Milestone Invoice.</span>
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[#D8DEE8]/90 sm:text-base">
            Secure international card checkout in USD and UPI / Card / NetBanking
            checkout in INR — backed by server-side cryptographic verification and
            instant digital receipts.
          </p>
        </header>

        <section className="mt-10">
          <RazorpayCheckoutPortal
            initialPlanId={params.plan}
            initialCurrency={initialCurrency}
            initialAmount={params.amount}
            initialRef={params.ref}
          />
        </section>
      </div>
    </div>
  );
}
