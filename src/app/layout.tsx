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
import { siteConfig } from "@/config/site";
import { globalMarkets } from "@/data/site-content";

export const viewport: Viewport = {
  themeColor: "#05070D",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: `${siteConfig.brandName} — 3D Web, Next.js & AI Automation Studio (UK, USA, Canada & Global)`,
    template: `%s | ${siteConfig.brandName}`,
  },
  description: siteConfig.positioning,
  keywords: [
    "web development agency UK",
    "custom website design USA",
    "Next.js agency Canada",
    "3D interactive website development",
    "AI business automation studio",
    "white label web development UK USA Canada",
    "web development Australia UAE Singapore India",
    "TeraNova Infotech",
  ],
  applicationName: siteConfig.brandName,
  alternates: {
    canonical: "/",
    languages: {
      "en-GB": `${siteConfig.url}/markets/uk`,
      "en-US": `${siteConfig.url}/markets/usa`,
      "en-CA": `${siteConfig.url}/markets/canada`,
      "en-AU": `${siteConfig.url}/markets/australia`,
      "en-AE": `${siteConfig.url}/markets/uae`,
      "en-SG": `${siteConfig.url}/markets/singapore`,
      "en-IN": `${siteConfig.url}/markets/india`,
      "x-default": siteConfig.url,
    },
  },
  openGraph: {
    type: "website",
    locale: "en_GB",
    alternateLocale: ["en_US", "en_CA", "en_AU", "en_SG", "en_IN"],
    url: siteConfig.url,
    siteName: siteConfig.brandName,
    title: `${siteConfig.brandName} — ${siteConfig.tagline}`,
    description: siteConfig.positioning,
    images: [
      {
        url: "/images/brand/teranova-og.jpg",
        width: 1200,
        height: 630,
        alt: "TeraNova Infotech official metallic silver and gold TN shield brand mark",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${siteConfig.brandName} — ${siteConfig.tagline}`,
    description: siteConfig.positioning,
    images: ["/images/brand/teranova-og.jpg"],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const sameAs = siteConfig.socialLinks.map((s) => s.href);
  const organizationJsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: siteConfig.brandName,
    url: siteConfig.url,
    logo: `${siteConfig.url}/images/brand/tn-shield-mark.png`,
    slogan: siteConfig.tagline,
    description: siteConfig.positioning,
    telephone: siteConfig.contactPhone,
    email: siteConfig.contactEmail,
    founder: {
      "@type": "Person",
      name: "Akshay Patel",
      jobTitle: "Founder & CEO",
    },
    areaServed: siteConfig.targetMarkets,
    contactPoint: [
      {
        "@type": "ContactPoint",
        telephone: siteConfig.contactPhone,
        email: siteConfig.contactEmail,
        contactType: "sales",
        areaServed: globalMarkets.map((m) => m.countryCode),
        availableLanguage: ["English"],
      },
    ],
    ...(sameAs.length > 0 ? { sameAs } : {}),
  };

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
            __html: JSON.stringify(organizationJsonLd),
          }}
        />

        <GlobalAnimatedBackdrop />
        <Navbar />
        <ScrollProgressRail />
        <main id="main-content" className="relative z-10 min-h-screen">
          {children}
        </main>
        <FloatingLeadDock />
        <Footer />
      </body>
    </html>
  );
}
