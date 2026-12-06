import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  Globe2,
  Layers,
  Mail,
  MessageCircle,
  Phone,
  ShieldCheck,
  Target,
  Zap,
} from "lucide-react";
import { ContactEnquiryForm } from "@/components/forms/ContactEnquiryForm";
import { Ambient3DParticles } from "@/components/three/SceneWrappers";
import { Interactive3DCard } from "@/components/ui/Interactive3DCard";
import { getWhatsAppUrl, siteConfig } from "@/config/site";
import { normalizeDemoPackageId } from "@/lib/demo-validation";

export const metadata: Metadata = {
  title: "Contact & Project Enquiry — Call, WhatsApp or Email TeraNova Infotech",
  description:
    "Contact TeraNova Infotech on WhatsApp or Phone (+91-9372681410) or Email (Teranova.infotech@gmail.com) for high-converting websites, 3D web experiences, full-stack software and AI automation across UK, USA, Canada and worldwide.",
  alternates: {
    canonical: "/contact",
  },
  openGraph: {
    title: `Let's Build Something Extraordinary | ${siteConfig.brandName}`,
    description:
      "Call or WhatsApp +91-9372681410, email Teranova.infotech@gmail.com, or submit your project brief for UK, USA, Canada and international delivery.",
    url: `${siteConfig.url}/contact`,
  },
};

interface ContactPageProps {
  searchParams: Promise<{
    package?: string;
    service?: string;
    country?: string;
    intent?: string;
  }>;
}

const contactBottomBar = [
  { icon: Zap, title: "Quick Response", subtitle: "Prompt Written Review" },
  {
    icon: Layers,
    title: "Clear Communication",
    subtitle: "Written & Transparent",
  },
  {
    icon: Target,
    title: "Solution Focused",
    subtitle: "Business-Driven Approach",
  },
  {
    icon: ShieldCheck,
    title: "Your Data is Safe",
    subtitle: "NDA & Confidential Handling",
  },
];

export default async function ContactPage({ searchParams }: ContactPageProps) {
  const params = await searchParams;
  const initialPackage =
    typeof params.package === "string" ? params.package : "";
  const initialService =
    typeof params.service === "string" ? params.service : "";
  const initialCountry =
    typeof params.country === "string" ? params.country : undefined;
  const initialIntent =
    typeof params.intent === "string" ? params.intent : "";

  if (initialIntent === "free-homepage-demo") {
    const normalizedPkg = initialPackage
      ? normalizeDemoPackageId(initialPackage)
      : null;
    redirect(
      normalizedPkg
        ? `/free-demo?package=${encodeURIComponent(normalizedPkg)}`
        : "/free-demo"
    );
  }

  const whatsappHref = getWhatsAppUrl(
    `Hi TeraNova Infotech, I would like to discuss a digital project${
      initialCountry ? ` (${initialCountry})` : ""
    }.`
  );

  return (
    <div className="relative flex min-h-[100svh] flex-col justify-between overflow-hidden bg-[#04060E] pt-24 pb-7 lg:pt-28">
      {/* Ultra-HD Executive Twilight Office Backdrop — exposing glowing globe, halo ceiling lamp & TeraNova desk laptop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0"
      >
        <Image
          src="/images/uploaded/contact-office-backdrop.webp"
          alt="Executive twilight glass studio overlooking luminous city skyline, holographic world globe and TeraNova laptop desk"
          fill
          priority
          sizes="100vw"
          className="object-cover object-center contrast-[1.08] saturate-[1.15]"
        />
        {/* Surgical left-edge veil ONLY so the center glowing globe & desk shine at 100% HDR */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#04060E]/86 via-[#04060E]/12 to-[#04060E]/38" />
        <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#04060E]/92 via-[#04060E]/28 to-transparent" />
      </div>

      {/* Live 3D Orbital Arcs & Stardust over the Center Office Globe */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[1]"
      >
        <Ambient3DParticles variant="contact" />
      </div>

      <div className="relative z-10 mx-auto my-auto w-full max-w-[1400px] px-4 sm:px-6 lg:px-8">
        {/* 3-Zone Composition matching uploaded Contact image: Left Info | Open Center Globe & Laptop | Right Glowing Form */}
        <div className="grid items-center gap-6 lg:grid-cols-12">
          {/* Left Column */}
          <div className="lg:col-span-4">
            <div className="flex items-center gap-3">
              <span className="font-mono text-xs font-semibold tracking-[0.26em] text-[#FFF1C6] uppercase">
                Get in Touch
              </span>
              <span className="h-[1.5px] w-16 bg-gradient-to-r from-[#F5C76B] via-[#FFF1C6] to-transparent" />
            </div>

            <h1 className="mt-3 font-display text-4xl font-bold tracking-[-0.03em] text-white sm:text-5xl lg:text-[3.15rem] lg:leading-[1.06]">
              Let&apos;s Build Something{" "}
              <span className="text-gradient-signature block">
                Extraordinary
              </span>
            </h1>

            <p className="mt-3 max-w-sm text-sm leading-relaxed text-[#E2E8F8]/92">
              Have a project idea, a business goal or a website to upgrade?
              Connect directly via WhatsApp, phone, email or our instant scope
              form — dedicated daily focus across UK, USA, Canada &amp; global markets.
            </p>

            {/* Luminous Gold-Rimmed Direct Contact Cards */}
            <div className="mt-5 max-w-sm space-y-2.5">
              <Interactive3DCard maxTilt={7} className="rounded-2xl">
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="gold-glass-card gold-star-flare flex items-center gap-3.5 rounded-2xl p-3"
                >
                  <div className="gold-icon-tile inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl">
                    <MessageCircle className="h-5 w-5 text-[#25D366]" />
                  </div>
                  <div>
                    <div className="font-display text-sm font-bold text-white">
                      WhatsApp Direct (Fastest Reply)
                    </div>
                    <div className="text-xs font-medium text-[#86EFAC]">
                      {siteConfig.whatsappNumber}
                    </div>
                  </div>
                </a>
              </Interactive3DCard>

              <Interactive3DCard maxTilt={7} className="rounded-2xl">
                <a
                  href={siteConfig.contactPhoneHref}
                  className="gold-glass-card gold-star-flare flex items-center gap-3.5 rounded-2xl p-3"
                >
                  <div className="gold-icon-tile inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl">
                    <Phone className="h-5 w-5 text-[#00F0FF]" />
                  </div>
                  <div>
                    <div className="font-display text-sm font-bold text-white">
                      Phone / Direct Contact
                    </div>
                    <div className="text-xs text-[#E2E8F8]">
                      {siteConfig.contactPhone}
                    </div>
                  </div>
                </a>
              </Interactive3DCard>

              <Interactive3DCard maxTilt={7} className="rounded-2xl">
                <a
                  href={`mailto:${siteConfig.contactEmail}`}
                  className="gold-glass-card gold-star-flare flex items-center gap-3.5 rounded-2xl p-3"
                >
                  <div className="gold-icon-tile inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl">
                    <Mail className="h-5 w-5 text-[#E879F9]" />
                  </div>
                  <div>
                    <div className="font-display text-sm font-bold text-white">
                      Email Us
                    </div>
                    <div className="text-xs text-[#E2E8F8]">
                      {siteConfig.contactEmail}
                    </div>
                  </div>
                </a>
              </Interactive3DCard>

              <Interactive3DCard maxTilt={7} className="rounded-2xl">
                <div className="gold-glass-card gold-star-flare flex items-start gap-3.5 rounded-2xl p-3">
                  <div className="gold-icon-tile inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl">
                    <Globe2 className="h-5 w-5 text-[#F5C76B]" />
                  </div>
                  <div>
                    <div className="font-display text-sm font-bold text-white">
                      Priority Global Markets
                    </div>
                    <div className="text-xs text-[#E2E8F8]">
                      UK · USA · Canada · Australia · UAE · Singapore · India
                    </div>
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      <Link
                        href="/markets/uk"
                        className="rounded-md border border-[#FFD36A]/35 bg-[#D4AF37]/15 px-2 py-0.5 text-[10px] font-medium text-[#FFF1C6] hover:border-[#FFD36A]"
                      >
                        UK Desk
                      </Link>
                      <Link
                        href="/markets/usa"
                        className="rounded-md border border-[#FFD36A]/35 bg-[#D4AF37]/15 px-2 py-0.5 text-[10px] font-medium text-[#FFF1C6] hover:border-[#FFD36A]"
                      >
                        USA Desk
                      </Link>
                      <Link
                        href="/markets/canada"
                        className="rounded-md border border-[#FFD36A]/35 bg-[#D4AF37]/15 px-2 py-0.5 text-[10px] font-medium text-[#FFF1C6] hover:border-[#FFD36A]"
                      >
                        Canada Desk
                      </Link>
                    </div>
                  </div>
                </div>
              </Interactive3DCard>
            </div>
          </div>

          {/* Open Center Window letting the Glowing Earth Globe, Skyscrapers & TeraNova Desk Laptop Shine! */}
          <div className="hidden lg:col-span-3 lg:flex lg:flex-col lg:items-center lg:justify-end lg:self-end lg:pb-2">
            <div className="gold-glass-card rounded-full px-4 py-2 text-center">
              <span className="font-mono text-[10px] font-semibold tracking-[0.16em] text-[#FFF1C6] uppercase">
                Global Remote Studio · 7 Markets
              </span>
            </div>
          </div>

          {/* Right Column: Blazing Gold-Rimmed "Start Your Project" Form Card */}
          <div className="lg:col-span-5">
            <div className="gold-hero-panel gold-star-flare rounded-3xl p-1">
              <div className="px-5 pt-5 pb-1 sm:px-6">
                <h2 className="font-display text-2xl font-bold text-white sm:text-[1.75rem]">
                  Start Your{" "}
                  <span className="text-gradient-signature">Project</span>
                </h2>
                <p className="mt-1 text-xs text-[#C5CEE0]">
                  Tell us about your requirements and our team will reply in
                  writing with clear scope and next steps.
                </p>
              </div>
              <ContactEnquiryForm
                initialPackage={initialPackage}
                initialService={initialService}
                initialCountry={initialCountry}
                initialIntent={initialIntent}
                compact
              />
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Luminous Gold-Rimmed 4-Pillar Trust Bar (anchored cleanly in viewport!) */}
      <div className="relative z-10 mx-auto mt-5 w-full max-w-[1400px] px-4 sm:px-6 lg:px-8">
        <div className="gold-glass-bar grid grid-cols-2 gap-4 rounded-2xl px-6 py-3.5 lg:grid-cols-4 lg:divide-x lg:divide-[#F5C76B]/28">
          {contactBottomBar.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="flex items-center justify-center gap-3 lg:px-4"
              >
                <Icon className="h-6 w-6 shrink-0 text-[#F5C76B] drop-shadow-[0_0_12px_rgba(245,199,107,0.78)]" />
                <div>
                  <div className="font-display text-sm font-semibold text-white">
                    {item.title}
                  </div>
                  <div className="text-xs text-[#C5CEE0]">{item.subtitle}</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
