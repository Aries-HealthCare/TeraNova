import { siteConfig } from "@/config/site";
import { globalMarkets } from "@/data/markets";
import type { CountryPricingRecord } from "@/config/pricing-engine";

/**
 * Genuine, deterministic last-modification dates for sitemap and structured data.
 * Updated only when meaningful content or architectural changes ship.
 */
export const CONTENT_DATES = {
  core: "2026-12-05",
  services: "2026-12-05",
  industries: "2026-12-05",
  markets: "2026-12-05",
  portfolio: "2026-12-05",
  insights: "2026-12-05",
  tools: "2026-12-05",
  legal: "2026-11-15",
} as const;

export const ENTITY_IDS = {
  organization: `${siteConfig.url}/#organization`,
  website: `${siteConfig.url}/#website`,
  founder: `${siteConfig.url}/about#founder`,
} as const;

/**
 * Returns true when running on a non-production Vercel preview or staging deployment.
 * Production deployments (VERCEL_ENV === "production") and local builds remain crawlable.
 */
export function isPreviewDeployment(): boolean {
  const vercelEnv = process.env.VERCEL_ENV?.trim().toLowerCase();
  return vercelEnv === "preview" || vercelEnv === "development";
}

export function absoluteUrl(pathname: string): string {
  if (/^https?:\/\//i.test(pathname)) return pathname;
  const clean = pathname.startsWith("/") ? pathname : `/${pathname}`;
  return clean === "/" ? siteConfig.url : `${siteConfig.url}${clean}`;
}

/**
 * Strict reciprocal hreflang map for the international `/markets` cluster ONLY.
 * - Uses valid BCP-47 `en-<REGION>` codes because all current market pages are in English.
 * - Points `x-default` consistently to `/markets` (the Global Markets Directory).
 * - Never applied on root layout so unrelated routes cannot inherit market hreflang links.
 */
export function buildMarketHreflangMap(): Record<string, string> {
  const languages: Record<string, string> = {};
  for (const market of globalMarkets) {
    languages[market.hreflang] = `${siteConfig.url}/markets/${market.slug}`;
  }
  languages["x-default"] = `${siteConfig.url}/markets`;
  return languages;
}

export function buildOrganizationGraphJsonLd() {
  const sameAs = siteConfig.socialLinks.map((s) => s.href);

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": ENTITY_IDS.organization,
        name: siteConfig.brandName,
        alternateName: siteConfig.shortName,
        url: siteConfig.url,
        logo: {
          "@type": "ImageObject",
          url: `${siteConfig.url}/images/brand/tn-shield-mark.png`,
        },
        slogan: siteConfig.tagline,
        description: siteConfig.positioning,
        telephone: siteConfig.contactPhone,
        email: siteConfig.contactEmail,
        founder: {
          "@id": ENTITY_IDS.founder,
        },
        areaServed: globalMarkets.map((m) => ({
          "@type": "Country",
          name: m.name,
        })),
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
      },
      {
        "@type": "Person",
        "@id": ENTITY_IDS.founder,
        name: "Akshay Patel",
        jobTitle: "Founder & Principal Engineer",
        worksFor: {
          "@id": ENTITY_IDS.organization,
        },
        url: `${siteConfig.url}/about#founder`,
      },
      {
        "@type": "WebSite",
        "@id": ENTITY_IDS.website,
        url: siteConfig.url,
        name: siteConfig.brandName,
        description: siteConfig.positioning,
        inLanguage: "en",
        publisher: {
          "@id": ENTITY_IDS.organization,
        },
      },
    ],
  };
}

export interface BreadcrumbItem {
  name: string;
  path: string;
}

export function buildBreadcrumbJsonLd(items: BreadcrumbItem[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

export function buildServiceJsonLd(opts: {
  name: string;
  description: string;
  path: string;
  serviceTypes?: string[];
  areaServedCountries?: string[];
  startingPriceUsd?: number;
  startingPrice?: number;
  priceCurrency?: string;
}) {
  const offerPrice = opts.startingPrice ?? opts.startingPriceUsd;
  const offerCurrency = opts.priceCurrency ?? "USD";
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name: opts.name,
    description: opts.description,
    url: absoluteUrl(opts.path),
    provider: {
      "@id": ENTITY_IDS.organization,
    },
    ...(opts.serviceTypes && opts.serviceTypes.length > 0
      ? { serviceType: opts.serviceTypes }
      : {}),
    areaServed: (opts.areaServedCountries ?? globalMarkets.map((m) => m.name)).map(
      (countryName) => ({
        "@type": "Country",
        name: countryName,
      })
    ),
    ...(offerPrice
      ? {
          offers: {
            "@type": "Offer",
            priceCurrency: offerCurrency,
            price: String(offerPrice),
            url: absoluteUrl("/pricing"),
          },
        }
      : {}),
  };
}

export function buildPricingOfferCatalogJsonLd(pricing: CountryPricingRecord) {
  return {
    "@context": "https://schema.org",
    "@type": "OfferCatalog",
    name: `${siteConfig.brandName} — ${pricing.countryName} Website Development Packages (${pricing.currencyCode})`,
    url: absoluteUrl("/pricing"),
    provider: {
      "@id": ENTITY_IDS.organization,
    },
    itemListElement: [
      {
        "@type": "Offer",
        name: "Business Launch",
        priceCurrency: pricing.currencyCode,
        price: String(pricing.packages.businessLaunch),
        url: absoluteUrl("/pricing"),
        availability: "https://schema.org/InStock",
      },
      {
        "@type": "Offer",
        name: "Business Accelerator",
        priceCurrency: pricing.currencyCode,
        price: String(pricing.packages.businessAccelerator),
        url: absoluteUrl("/pricing"),
        availability: "https://schema.org/InStock",
      },
      {
        "@type": "Offer",
        name: "Digital Transformation",
        priceCurrency: pricing.currencyCode,
        price: String(pricing.packages.digitalTransformation),
        url: absoluteUrl("/pricing"),
        availability: "https://schema.org/InStock",
      },
    ],
  };
}

export function buildFaqJsonLd(faqs: Array<{ question: string; answer: string }>) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };
}

export function buildArticleJsonLd(opts: {
  headline: string;
  description: string;
  path: string;
  datePublished: string;
  dateModified: string;
  image?: string;
  keywords?: string[];
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: opts.headline,
    description: opts.description,
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": absoluteUrl(opts.path),
    },
    url: absoluteUrl(opts.path),
    datePublished: opts.datePublished,
    dateModified: opts.dateModified,
    inLanguage: "en",
    image: absoluteUrl(opts.image ?? "/images/brand/teranova-og.jpg"),
    author: {
      "@id": ENTITY_IDS.founder,
    },
    publisher: {
      "@id": ENTITY_IDS.organization,
    },
    ...(opts.keywords && opts.keywords.length > 0 ? { keywords: opts.keywords } : {}),
  };
}

export function buildWebApplicationJsonLd(opts: {
  name: string;
  description: string;
  path: string;
  applicationCategory?: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: opts.name,
    description: opts.description,
    url: absoluteUrl(opts.path),
    applicationCategory: opts.applicationCategory ?? "BusinessApplication",
    operatingSystem: "Any",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
    provider: {
      "@id": ENTITY_IDS.organization,
    },
  };
}
