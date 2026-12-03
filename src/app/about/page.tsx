import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Cpu,
  Eye,
  Globe2,
  Layers,
  Monitor,
  Rocket,
  Target,
  Users,
  Zap,
} from "lucide-react";
import { ProcessTimelineSection } from "@/components/sections/ProcessTimelineSection";
import { WhyChooseSection } from "@/components/sections/WhyChooseSection";
import { Ambient3DParticles } from "@/components/three/SceneWrappers";
import { Interactive3DCard } from "@/components/ui/Interactive3DCard";
import { Reveal } from "@/components/ui/MotionPrimitives";
import { founderProfile } from "@/config/founder";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: "About Us & Founder — A Digital Partner for Global Growth",
  description:
    "Discover TeraNova Infotech — our purpose, vision, mission, engineering philosophy, and Founder Akshay Patel's commitment to world-class digital architecture.",
  alternates: {
    canonical: "/about",
  },
  openGraph: {
    title: `About Us & Founder | ${siteConfig.brandName}`,
    description:
      "A Digital Partner for Global Growth — meet TeraNova Infotech and Founder Akshay Patel.",
    url: `${siteConfig.url}/about`,
    images: [
      {
        url: founderProfile.portraitSrc,
        alt: founderProfile.portraitAlt,
      },
    ],
  },
};

const purposeVisionMission = [
  {
    icon: Rocket,
    iconColor: "text-[#E879F9]",
    title: "Our Purpose",
    description: "To build digital solutions that create real business impact.",
  },
  {
    icon: Eye,
    iconColor: "text-[#00D9FF]",
    title: "Our Vision",
    description:
      "To be a trusted global technology partner for businesses across industries.",
  },
  {
    icon: Target,
    iconColor: "text-[#FFD36A]",
    title: "Our Mission",
    description:
      "To make advanced technology simple, accessible and growth-driven for every business.",
  },
];

const aboutBottomBar = [
  {
    icon: Monitor,
    color: "text-[#8758F5]",
    title: "Web Excellence",
    subtitle: "Modern, Scalable & Secure",
  },
  {
    icon: Layers,
    color: "text-[#00D9FF]",
    title: "End-to-End Solutions",
    subtitle: "Design · Develop · Deploy",
  },
  {
    icon: Cpu,
    color: "text-[#FFD36A]",
    title: "AI-Powered Delivery",
    subtitle: "Faster & Smarter Builds",
  },
  {
    icon: Globe2,
    color: "text-[#168CFF]",
    title: "Global Service",
    subtitle: "Businesses Worldwide",
  },
];

const founderPillars = [
  { icon: Rocket, title: "Innovation", subtitle: "First", color: "text-[#E879F9]" },
  { icon: Users, title: "Business", subtitle: "Focused", color: "text-[#8758F5]" },
  { icon: Zap, title: "Fast &", subtitle: "Efficient", color: "text-[#00D9FF]" },
  { icon: Globe2, title: "Global", subtitle: "Mindset", color: "text-[#FFD36A]" },
];

export default function AboutPage() {
  const personJsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: founderProfile.name,
    jobTitle: "Founder & CEO",
    worksFor: {
      "@type": "Organization",
      name: siteConfig.brandName,
      url: siteConfig.url,
    },
    image: `${siteConfig.url}${founderProfile.portraitSrc}`,
    url: `${siteConfig.url}/about#founder`,
  };

  return (
    <div className="bg-[#05070D]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }}
      />

      {/* =====================================================================
          CHAPTER 1: THE DIGITAL VISION — Futuristic Cliffside Architectural World
         ===================================================================== */}
      <section className="relative flex min-h-[100svh] flex-col justify-between overflow-hidden pt-24 pb-7 lg:pt-28">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0"
        >
          <Image
            src="/images/uploaded/about-cliff-studio.jpg"
            alt="Aspirational futuristic cliffside architectural glass pavilion with golden illumination, waterfalls and luminous global connectivity sphere"
            fill
            priority
            fetchPriority="high"
            unoptimized
            sizes="100vw"
            className="object-cover object-right contrast-[1.06] saturate-[1.14]"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#05070D]/88 via-[#05070D]/32 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#05070D]/94 via-[#05070D]/30 to-transparent" />
        </div>

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[1]"
        >
          <Ambient3DParticles variant="about" />
        </div>

        <div className="relative z-10 mx-auto my-auto grid w-full max-w-[1400px] items-center gap-8 px-4 py-3 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-5">
            <div className="flex items-center gap-3">
              <span className="font-mono text-xs font-semibold tracking-[0.26em] text-[#F5D58A] uppercase">
                About TeraNova Infotech
              </span>
              <span className="h-[1.5px] w-16 bg-gradient-to-r from-[#D4AF37] via-[#FFD36A] to-transparent" />
            </div>

            <h1 className="mt-4 font-display text-4xl font-bold tracking-[-0.03em] text-[#F5F7FF] sm:text-5xl lg:text-[3.35rem] lg:leading-[1.05]">
              A Digital Partner{" "}
              <span className="block">
                for{" "}
                <span className="text-gradient-signature">Global Growth</span>
              </span>
            </h1>

            <p className="mt-4 max-w-md text-sm leading-relaxed text-[#D8DEE8]/92 sm:text-base">
              TeraNova Infotech is a global digital technology studio that helps
              international businesses turn ideas into powerful, scalable and
              future-ready digital experiences.
            </p>

            {/* Purpose / Vision / Mission Triad */}
            <div className="mt-6 space-y-4">
              {purposeVisionMission.map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.title} className="group flex items-start gap-4">
                    <div className="gold-icon-tile inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl transition-transform duration-300 group-hover:scale-105">
                      <Icon className={`h-6 w-6 ${item.iconColor}`} />
                    </div>
                    <div>
                      <h2 className="font-display text-base font-bold text-[#F5F7FF]">
                        {item.title}
                      </h2>
                      <p className="mt-0.5 max-w-sm text-xs leading-relaxed text-[#D8DEE8]/90 sm:text-sm">
                        {item.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href="#founder"
                className="btn-teranova-gradient inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-sm font-semibold"
              >
                Meet Founder {founderProfile.name}
                <ArrowRight className="h-4 w-4" />
              </a>
              <Link
                href="/solutions"
                className="btn-gold-glass inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-sm font-medium"
              >
                Explore Solutions
              </Link>
            </div>

            <p className="mt-4 font-mono text-[10px] tracking-[0.12em] text-[#D8DEE8]/55">
              Conceptual architectural visualization — remote-first studio serving
              USA, UK, Canada, Australia, UAE &amp; Singapore.
            </p>
          </div>
        </div>

        {/* Bottom Luminous Gold-Rimmed 4-Pillar Bar */}
        <div className="relative z-10 mx-auto mt-4 w-full max-w-[1400px] px-4 sm:px-6 lg:px-8">
          <div className="gold-glass-bar grid gap-4 rounded-2xl px-6 py-4 sm:grid-cols-2 lg:grid-cols-4 lg:divide-x lg:divide-[#D4AF37]/30">
            {aboutBottomBar.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="flex items-center gap-3.5 lg:px-4 first:lg:pl-1"
                >
                  <Icon className={`h-7 w-7 shrink-0 ${item.color}`} />
                  <div>
                    <div className="font-display text-sm font-semibold text-[#F5F7FF]">
                      {item.title}
                    </div>
                    <div className="text-xs text-[#D8DEE8]/80">
                      {item.subtitle}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Cinematic Golden Transition Seam into the Executive Founder Studio */}
      <div
        aria-hidden="true"
        className="relative h-px w-full bg-gradient-to-r from-transparent via-[#FFD36A]/80 to-transparent shadow-[0_0_24px_rgba(255,211,106,0.7)]"
      />

      {/* =====================================================================
          CHAPTER 2: INTEGRATED FOUNDER EXPERIENCE (/about#founder)
         ===================================================================== */}
      <section
        id="founder"
        className="relative flex min-h-[100svh] flex-col justify-between overflow-hidden bg-[#05070D] py-20 lg:py-24"
      >
        {/* Executive Penthouse Studio Backdrop (bookshelf, holographic pyramid, glowing globe, twilight skyline & TeraNova TN-crested laptop) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0"
        >
          <Image
            src="/images/uploaded/founder-office-backdrop.jpg"
            alt="Executive penthouse studio with backlit bookshelf, glowing crystal pyramid, illuminated earth globe and twilight skyline"
            fill
            unoptimized
            sizes="100vw"
            className="object-cover object-center contrast-[1.06] saturate-[1.12]"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#05070D]/88 via-[#05070D]/24 to-[#05070D]/32" />
          <div className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-[#05070D] to-transparent" />
          <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#05070D] to-transparent" />
        </div>

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[1]"
        >
          <Ambient3DParticles variant="founder" />
        </div>

        <div className="relative z-10 mx-auto my-auto grid w-full max-w-[1400px] items-center gap-8 px-4 py-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          {/* Left Vision & Editorial Founder Credit */}
          <div className="lg:col-span-5">
            <div className="flex items-center gap-3">
              <span className="font-mono text-xs font-semibold tracking-[0.28em] text-[#F5D58A] uppercase">
                Meet the Founder
              </span>
              <span className="h-[1.5px] w-16 bg-gradient-to-r from-[#D4AF37] via-[#FFD36A] to-transparent" />
            </div>

            <h2 className="mt-4 font-display text-4xl font-bold tracking-[-0.03em] text-[#F5F7FF] sm:text-5xl lg:text-[3.3rem] lg:leading-[1.06]">
              The Vision Behind{" "}
              <span className="text-gradient-signature block">
                TeraNova Infotech
              </span>
            </h2>

            <p className="mt-4 max-w-md text-sm leading-relaxed text-[#D8DEE8]/92 sm:text-base">
              Driven by a passion for technology and a belief in its power to
              transform businesses, I founded TeraNova Infotech to help global
              brands build extraordinary digital experiences.
            </p>

            {/* Editorial Founder Nameplate (clean typography — no fabricated handwritten signature) */}
            <div className="mt-6">
              <div className="font-editorial text-4xl italic tracking-wide text-[#F5D58A] sm:text-5xl">
                {founderProfile.name}
              </div>
              <div className="mt-1.5 h-[2px] w-48 rounded-full bg-gradient-to-r from-[#D4AF37] via-[#FFD36A] to-[#00D9FF] shadow-[0_0_14px_rgba(255,211,106,0.7)]" />
              <div className="mt-2.5 font-mono text-xs font-semibold tracking-[0.24em] text-[#F5D58A] uppercase">
                Founder &amp; CEO
              </div>
              <div className="mt-0.5 text-xs text-[#D8DEE8]/80">
                TeraNova Infotech
              </div>
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/contact"
                className="btn-teranova-gradient inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold"
              >
                Start a Project With Us
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/portfolio"
                className="btn-gold-glass inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-medium"
              >
                Explore Our Work
              </Link>
            </div>
          </div>

          {/* Center Approved Executive Portrait of Akshay Patel with Warm Golden Rim Lighting */}
          <div className="lg:col-span-4">
            <Interactive3DCard
              maxTilt={6}
              className="mx-auto max-w-[365px] rounded-[2rem]"
            >
              <div className="relative">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -inset-4 rounded-[2.4rem] bg-[radial-gradient(circle_at_40%_30%,rgba(255,211,106,0.48),rgba(135,88,245,0.32)_52%,rgba(0,217,255,0.18)_75%,transparent_88%)] blur-2xl"
                />
                <div className="gold-hero-panel gold-star-flare relative overflow-hidden rounded-[2rem] p-2">
                  <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[1.5rem]">
                    <Image
                      src={founderProfile.portraitSrc}
                      alt={founderProfile.portraitAlt}
                      fill
                      unoptimized
                      sizes="(max-width: 1024px) 90vw, 365px"
                      className="object-cover object-top contrast-[1.05] saturate-[1.08]"
                    />
                    <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#05070D]/92 via-[#05070D]/35 to-transparent" />
                    <div className="absolute inset-x-5 bottom-4 flex items-end justify-between">
                      <div>
                        <div className="font-display text-lg font-semibold text-[#F5F7FF]">
                          {founderProfile.name}
                        </div>
                        <div className="font-mono text-[10px] tracking-[0.22em] text-[#FFD36A] uppercase">
                          Founder &amp; CEO
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </Interactive3DCard>
          </div>

          {/* Right Floating "My Mission" Luminous Gold-Violet Glass Panel */}
          <div className="lg:col-span-3">
            <Interactive3DCard maxTilt={8} className="rounded-3xl">
              <div className="gold-hero-panel gold-star-flare rounded-3xl p-6">
                <div className="flex items-center gap-3.5">
                  <div className="gold-icon-tile inline-flex h-12 w-12 items-center justify-center rounded-2xl">
                    <Target className="h-5 w-5 text-[#FFD36A]" />
                  </div>
                  <h3 className="font-display text-xl font-bold text-[#F5F7FF]">
                    My Mission
                  </h3>
                </div>
                <p className="mt-4 text-sm leading-relaxed text-[#F5F7FF]/92">
                  To make world-class digital technology accessible, practical
                  and growth-driven for businesses across the globe.
                </p>
                <div className="mt-4 h-px bg-gradient-to-r from-[#D4AF37]/75 via-[#8758F5]/50 to-transparent" />
                <p className="mt-3.5 text-xs leading-relaxed text-[#D8DEE8]/85">
                  Every engagement combines architectural craft, clean TypeScript
                  engineering and transparent written collaboration.
                </p>
              </div>
            </Interactive3DCard>
          </div>
        </div>

        {/* Bottom Luminous Gold-Rimmed 4-Pillar Bar */}
        <div className="relative z-10 mx-auto mt-6 w-full max-w-[1400px] px-4 sm:px-6 lg:px-8">
          <div className="gold-glass-bar grid grid-cols-2 gap-4 rounded-2xl px-6 py-4 lg:grid-cols-4 lg:divide-x lg:divide-[#D4AF37]/30">
            {founderPillars.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="flex items-center justify-center gap-3.5 lg:px-4"
                >
                  <Icon className={`h-7 w-7 shrink-0 ${item.color}`} />
                  <div className="leading-tight">
                    <div className="font-display text-sm font-semibold text-[#F5F7FF]">
                      {item.title}
                    </div>
                    <div className="text-sm font-medium text-[#D8DEE8]">
                      {item.subtitle}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* =====================================================================
          CHAPTER 3: BRAND PHILOSOPHY & FOUNDER VALUES
         ===================================================================== */}
      <section className="cv-auto relative border-t border-[#D4AF37]/20 bg-[#05070D] py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-12">
            <Reveal className="lg:col-span-5">
              <span className="font-mono text-xs tracking-[0.24em] text-[#F5D58A] uppercase">
                {founderProfile.vision.eyebrow}
              </span>
              <h2 className="mt-4 font-display text-3xl font-bold text-[#F5F7FF] sm:text-4xl">
                {founderProfile.vision.title}
              </h2>
              <div className="mt-5 space-y-4 text-sm leading-relaxed text-[#D8DEE8]/85 sm:text-base">
                {founderProfile.vision.paragraphs.map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </div>
            </Reveal>

            <div className="grid gap-5 sm:grid-cols-2 lg:col-span-7">
              {founderProfile.values.map((val, idx) => (
                <Reveal key={val.index} delay={idx * 0.05}>
                  <Interactive3DCard maxTilt={6} className="h-full rounded-3xl">
                    <article className="gold-glass-card flex h-full flex-col justify-between rounded-3xl p-6">
                      <div>
                        <span className="font-mono text-xs tracking-[0.22em] text-[#FFD36A]">
                          VALUE {val.index}
                        </span>
                        <h3 className="mt-3 font-display text-xl font-semibold text-[#F5F7FF]">
                          {val.title}
                        </h3>
                        <p className="mt-2.5 text-sm leading-relaxed text-[#D8DEE8]/85">
                          {val.description}
                        </p>
                      </div>
                    </article>
                  </Interactive3DCard>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      <ProcessTimelineSection />
      <WhyChooseSection />
    </div>
  );
}
