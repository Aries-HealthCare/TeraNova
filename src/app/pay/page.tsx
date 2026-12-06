import type { Metadata } from "next";
import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { RazorpayCheckoutPortal } from "@/components/payments/RazorpayCheckoutPortal";
import { siteConfig } from "@/config/site";
import { buildBreadcrumbJsonLd } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Client Payment Portal — Verified Quotations & Milestone Deposits",
  description:
    "Verify your TeraNova Infotech written quotation, explicitly accept commercial terms, and settle your server-verified 50% kickoff advance or remaining balance.",
  alternates: {
    canonical: "/pay",
  },
  referrer: "no-referrer",
  openGraph: {
    title: `Client Payment Portal | ${siteConfig.brandName}`,
    description:
      "Server-authoritative quotation verification, exact 50% deposit calculation, and cryptographic payment verification.",
    url: `${siteConfig.url}/pay`,
  },
};

export default function PaymentPortalPage() {
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Pricing", path: "/pricing" },
    { name: "Client Payment Portal", path: "/pay" },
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
        <nav
          aria-label="Breadcrumb"
          className="mb-6 flex items-center gap-2 text-xs text-[#A4AEC4]"
        >
          <Link href="/" className="hover:text-[#FFD36A]">
            Home
          </Link>
          <span>/</span>
          <Link href="/pricing" className="hover:text-[#FFD36A]">
            Pricing
          </Link>
          <span>/</span>
          <span className="text-[#FFF1C6]">Client Payment Portal</span>
        </nav>

        <header className="max-w-3xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#D4AF37]/50 bg-[#081326]/85 px-4 py-1.5">
            <ShieldCheck className="h-3.5 w-3.5 text-[#FFD36A]" />
            <span className="font-mono text-[11px] font-semibold tracking-[0.2em] text-[#FFF1C6] uppercase">
              Authorised Written Quotations · Server-Verified Totals
            </span>
          </div>
          <h1 className="mt-4 font-display text-3xl font-bold tracking-[-0.03em] text-white sm:text-5xl">
            Verify Your Quotation &amp; Settle{" "}
            <span className="text-gradient-signature">
              Your Milestone Advance.
            </span>
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[#D8DEE8]/90 sm:text-base">
            Enter your private quotation access code and email address to review
            and accept your written TeraNova quotation. All payable amounts,
            currencies, and 50% deposit splits are strictly enforced on our
            server — never editable on the client and never silently converted.
          </p>
        </header>

        <section className="mt-10">
          <RazorpayCheckoutPortal />
        </section>
      </div>
    </div>
  );
}
