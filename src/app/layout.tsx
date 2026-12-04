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
import { siteConfig } from "@/config/site";

export const viewport: Viewport = {
  themeColor: "#05070D",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: `${siteConfig.brandName} — ${siteConfig.tagline}`,
    template: `%s | ${siteConfig.brandName}`,
  },
  description: siteConfig.positioning,
  applicationName: siteConfig.brandName,
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "en_US",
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
    founder: {
      "@type": "Person",
      name: "Akshay Patel",
      jobTitle: "Founder & CEO",
    },
    areaServed: siteConfig.targetMarkets,
    ...(siteConfig.contactEmail ? { email: siteConfig.contactEmail } : {}),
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
        <Footer />
      </body>
    </html>
  );
}
