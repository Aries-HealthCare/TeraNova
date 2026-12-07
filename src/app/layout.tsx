import type { Metadata, Viewport } from "next";
import "@fontsource-variable/space-grotesk";
import "@fontsource-variable/inter";
import "@fontsource-variable/jetbrains-mono";
import "@fontsource/instrument-serif/400.css";
import "@fontsource/instrument-serif/400-italic.css";
import "./globals.css";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { GlobalAnimatedBackdrop } from "@/components/ui/GlobalAnimatedBackdrop";
import { ScrollProgressRail } from "@/components/ui/ScrollProgressRail";
import { FloatingLeadDock } from "@/components/ui/FloatingLeadDock";
import { AnalyticsConsentManager } from "@/components/analytics/AnalyticsConsentManager";
import { PricingProvider } from "@/components/pricing/PricingProvider";
import { resolveServerPricingContext } from "@/lib/geo-pricing.server";
import { siteConfig } from "@/config/site";
import { buildOrganizationGraphJsonLd, isPreviewDeployment } from "@/lib/seo";

export const viewport: Viewport = {
  themeColor: "#05070D",
  width: "device-width",
  initialScale: 1,
};

const previewNoIndex = isPreviewDeployment();

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: `${siteConfig.brandName} — Custom Websites, 3D Web & AI`,
    template: `%s | ${siteConfig.shortName}`,
  },
  description:
    "International Next.js, 3D WebGL & AI automation studio. Explore fixed regional packages and request a free personalised homepage demo before you pay.",
  applicationName: siteConfig.brandName,
  // NOTE: Do NOT set alternates.canonical or alternates.languages at the root layout level.
  // Each indexable page declares its own exact canonical, and only the `/markets` cluster
  // declares reciprocal international `en-<REGION>` hreflang alternates.
  openGraph: {
    type: "website",
    locale: "en_US",
    alternateLocale: ["en_GB", "en_CA", "en_AU", "en_SG", "en_NZ", "en_IE"],
    url: siteConfig.url,
    siteName: siteConfig.brandName,
    title: `${siteConfig.brandName} — ${siteConfig.tagline}`,
    description: siteConfig.positioning,
    images: [
      {
        url: "/images/brand/teranova-og.jpg",
        width: 1200,
        height: 630,
        alt: "TeraNova Infotech metallic silver and gold TN shield brand emblem",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${siteConfig.brandName} — ${siteConfig.tagline}`,
    description: siteConfig.positioning,
    images: ["/images/brand/teranova-og.jpg"],
  },
  ...(siteConfig.verification.google || siteConfig.verification.bing
    ? {
        verification: {
          ...(siteConfig.verification.google
            ? { google: siteConfig.verification.google }
            : {}),
          ...(siteConfig.verification.bing
            ? { other: { "msvalidate.01": siteConfig.verification.bing } }
            : {}),
        },
      }
    : {}),
  robots: previewNoIndex
    ? {
        index: false,
        follow: false,
      }
    : {
        index: true,
        follow: true,
        googleBot: {
          index: true,
          follow: true,
          "max-image-preview": "large",
          "max-snippet": -1,
          "max-video-preview": -1,
        },
      },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [organizationGraph, serverPricing] = await Promise.all([
    Promise.resolve(buildOrganizationGraphJsonLd()),
    resolveServerPricingContext(),
  ]);

  return (
    <html lang="en">
      <body className="min-h-screen bg-[#05070D] font-sans text-[#F5F7FF] antialiased">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100] focus:rounded-full focus:bg-[#F7F8FC] focus:px-5 py-2.5 focus:text-sm focus:font-semibold focus:text-[#05070D]"
        >
          Skip to main content
        </a>

        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(organizationGraph),
          }}
        />

        <PricingProvider
          initialState={{
            activeIso: serverPricing.activeIso,
            detectedIso: serverPricing.detectedIso,
            detectedRawIso: serverPricing.detectedRawIso,
            source: serverPricing.source,
            isManualOverride: serverPricing.isManualOverride,
            isRestricted: serverPricing.isRestricted,
            enabledRazorpayCurrencies: serverPricing.enabledRazorpayCurrencies,
          }}
        >
          <GlobalAnimatedBackdrop />
          <Navbar />
          <ScrollProgressRail />
          <main id="main-content" className="relative z-10 min-h-screen">
            {children}
          </main>
          <FloatingLeadDock />
          <AnalyticsConsentManager detectedCountryIso={serverPricing.detectedRawIso} />
          <Footer />
        </PricingProvider>
      </body>
    </html>
  );
}
