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
    "Independent international digital technology studio delivering conversion-focused websites, interactive 3D web experiences, full-stack software and AI-powered business solutions.",
  url: cleanUrl(process.env.NEXT_PUBLIC_SITE_URL) ?? "https://teranovainfotech.com",
  contactEmail: process.env.NEXT_PUBLIC_CONTACT_EMAIL?.trim() || "",
  deliveryModel: "Remote-first international delivery",
  targetMarkets: [
    "United States",
    "United Kingdom",
    "Canada",
    "Australia",
    "United Arab Emirates",
    "Singapore",
    "India",
  ],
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
