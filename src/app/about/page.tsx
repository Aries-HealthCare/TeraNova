import type { Metadata } from "next";
import { AboutCinematicHero } from "@/components/sections/AboutCinematicHero";
import { AboutFounderStage } from "@/components/sections/AboutFounderStage";
import { ProcessTimelineSection } from "@/components/sections/ProcessTimelineSection";
import { WhyChooseSection } from "@/components/sections/WhyChooseSection";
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

      {/* CHAPTER 1: DUAL-VIDEO ARCHITECTURAL CLIFFSIDE STUDIO FLY-THROUGH */}
      <AboutCinematicHero founderName={founderProfile.name} />

      {/* Cinematic Golden Transition Seam into the Executive Founder Studio */}
      <div
        aria-hidden="true"
        className="relative h-px w-full bg-gradient-to-r from-transparent via-[#FFD36A]/80 to-transparent shadow-[0_0_24px_rgba(255,211,106,0.7)]"
      />

      {/* CHAPTER 2: INTEGRATED FOUNDER EXPERIENCE (/about#founder) */}
      <AboutFounderStage />

      {/* CHAPTER 3: BRAND PHILOSOPHY & FOUNDER VALUES */}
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
