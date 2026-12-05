export interface SocialLink {
  label: string;
  href: string;
  key: "linkedin" | "github" | "x" | "instagram";
}

function cleanUrl(value?: string): string | null {
  if (!value) return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "http:" || parsed.protocol === "https:") {
      return parsed.toString().replace(/\/$/, "");
    }
    return null;
  } catch {
    return null;
  }
}

export const siteConfig = {
  brandName: "TeraNova Infotech",
  shortName: "TeraNova",
  tagline: "Engineering the Future of Digital Experiences.",
  positioning:
    "Remote-first international digital technology studio delivering high-converting websites, cinematic 3D web experiences, full-stack software and AI automation for businesses across the USA, UK, Canada, Australia, UAE, Singapore, Europe and global markets.",
  url: cleanUrl(process.env.NEXT_PUBLIC_SITE_URL) ?? "https://tera-nova-alpha.vercel.app",
  contactEmail:
    process.env.NEXT_PUBLIC_CONTACT_EMAIL?.trim() || "teranova.digital@gmail.com",
  contactPhone: "+91-9372681410",
  contactPhoneHref: "tel:+919372681410",
  whatsappNumber: "+91-9372681410",
  whatsappDigits: "919372681410",
  deliveryModel: "Remote-first international delivery · USA · UK · Canada · Europe · APAC",
  priorityMarkets: [
    "United States",
    "United Kingdom",
    "Canada",
    "Australia",
    "United Arab Emirates",
    "Singapore",
    "New Zealand",
    "Ireland",
    "Switzerland",
    "Netherlands",
    "Germany",
    "Saudi Arabia",
  ],
  targetMarkets: [
    "United States",
    "United Kingdom",
    "Canada",
    "Australia",
    "United Arab Emirates",
    "Singapore",
    "New Zealand",
    "Ireland",
    "Switzerland",
    "Netherlands",
    "Germany",
    "Saudi Arabia",
    "India",
  ],
  verification: {
    google: process.env.NEXT_PUBLIC_GSC_VERIFICATION?.trim() || undefined,
    bing: process.env.NEXT_PUBLIC_BING_VERIFICATION?.trim() || undefined,
  },
  get socialLinks(): SocialLink[] {
    const candidates: Array<{
      label: string;
      key: SocialLink["key"];
      raw?: string;
    }> = [
      { label: "LinkedIn", key: "linkedin", raw: process.env.NEXT_PUBLIC_SOCIAL_LINKEDIN },
      { label: "GitHub", key: "github", raw: process.env.NEXT_PUBLIC_SOCIAL_GITHUB },
      { label: "X", key: "x", raw: process.env.NEXT_PUBLIC_SOCIAL_X },
      { label: "Instagram", key: "instagram", raw: process.env.NEXT_PUBLIC_SOCIAL_INSTAGRAM },
    ];

    return candidates
      .map((item) => {
        const href = cleanUrl(item.raw);
        return href ? { label: item.label, key: item.key, href } : null;
      })
      .filter((item): item is SocialLink => item !== null);
  },
} as const;

export function getWhatsAppUrl(
  message = "Hi TeraNova Infotech, I would like to discuss a website, 3D experience, software or AI automation project."
): string {
  return `https://wa.me/${siteConfig.whatsappDigits}?text=${encodeURIComponent(message)}`;
}
