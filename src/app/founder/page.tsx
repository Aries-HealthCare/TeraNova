import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, CheckCircle2, Compass, Quote } from "lucide-react";
import { founderProfile } from "@/config/founder";
import { siteConfig } from "@/config/site";
import { Reveal } from "@/components/ui/MotionPrimitives";

export const metadata: Metadata = {
  title: `${founderProfile.name} — Founder of ${siteConfig.brandName}`,
  description: `Meet ${founderProfile.name}, Founder & Principal Digital Architect at ${siteConfig.brandName}. Explore the studio's entrepreneurial vision, architectural philosophy and engineering values.`,
  alternates: {
    canonical: "/founder",
  },
  openGraph: {
    title: `${founderProfile.name} — Founder | ${siteConfig.brandName}`,
    description: founderProfile.headlineQuote,
    url: `${siteConfig.url}/founder`,
    images: [
      {
        url: founderProfile.portraitSrc,
        alt: founderProfile.portraitAlt,
      },
    ],
  },
};

export default function FounderPage() {
  const personJsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: founderProfile.name,
    jobTitle: founderProfile.role,
    worksFor: {
      "@type": "Organization",
      name: siteConfig.brandName,
      url: siteConfig.url,
    },
    image: `${siteConfig.url}${founderProfile.portraitSrc}`,
    url: `${siteConfig.url}/founder`,
  };

  return (
    <div className="bg-founder-warm min-h-screen">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }}
      />

      {/* Executive Studio Hero */}
      <section className="relative overflow-hidden pt-32 pb-20 lg:pt-36 lg:pb-28">
        {/* Warm cinematic rim glow harmonized with the founder portrait's golden ring */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 right-0 h-[560px] w-[560px] rounded-full bg-[radial-gradient(circle,rgba(212,175,122,0.16),transparent_68%)] blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 left-0 h-[420px] w-[480px] rounded-full bg-[radial-gradient(circle,rgba(46,116,255,0.09),transparent_70%)] blur-3xl"
        />

        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-16">
            {/* Left Executive Narrative */}
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2.5 rounded-full border border-[#D4AF7A]/30 bg-[#14100C]/80 px-4 py-1.5 backdrop-blur-md">
                <span className="h-1.5 w-1.5 rounded-full bg-[#D4AF7A] shadow-[0_0_10px_#D4AF7A]" />
                <span className="font-mono text-[11px] tracking-[0.24em] text-[#E7CFA3] uppercase">
                  Founder &amp; Leadership Studio
                </span>
              </div>

              <h1 className="mt-6 font-display text-4xl font-semibold tracking-[-0.03em] text-[#F7F8FC] sm:text-5xl lg:text-[4rem] lg:leading-[1.04]">
                {founderProfile.name}{" "}
                <span className="block font-editorial italic font-normal text-gradient-amber">
                  Principal Digital Architect.
                </span>
              </h1>

              <p className="mt-3 font-mono text-xs tracking-[0.2em] text-[#98A4BE] uppercase">
                {founderProfile.role} • {founderProfile.studio}
              </p>

              <blockquote className="mt-8 border-l-2 border-[#D4AF7A]/65 pl-5">
                <Quote className="h-5 w-5 text-[#D4AF7A]/80" />
                <p className="mt-2 font-editorial text-2xl italic leading-snug text-[#F7F8FC]/95 sm:text-3xl">
                  &ldquo;{founderProfile.headlineQuote}&rdquo;
                </p>
              </blockquote>

              <div className="mt-8 space-y-4 text-base leading-relaxed text-[#C5CEE0]/88">
                {founderProfile.leadStory.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>

              <div className="mt-10 flex flex-wrap items-center gap-4">
                <Link
                  href="/contact"
                  className="btn-ivory inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-sm font-semibold"
                >
                  Start a Written Conversation
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/about"
                  className="btn-optical inline-flex items-center gap-2 rounded-full px-6 py-3.5 text-sm font-medium"
                >
                  Explore Studio Architecture
                </Link>
              </div>
            </div>

            {/* Right Approved Executive Portrait Plinth */}
            <div className="lg:col-span-5">
              <div className="relative mx-auto max-w-[440px]">
                {/* Warm architectural halo behind portrait */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -inset-4 rounded-[2.2rem] bg-[radial-gradient(circle_at_30%_30%,rgba(212,175,122,0.28),rgba(46,116,255,0.12)_55%,transparent_75%)] blur-2xl"
                />

                <div className="relative overflow-hidden rounded-[2rem] border border-[#D4AF7A]/28 bg-[#0C0B10] p-2.5 shadow-[0_32px_90px_-24px_rgba(0,0,0,0.95)]">
                  <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[1.5rem]">
                    <Image
                      src={founderProfile.portraitSrc}
                      alt={founderProfile.portraitAlt}
                      fill
                      priority
                      sizes="(max-width: 1024px) 92vw, 440px"
                      className="object-cover object-top"
                    />
                    <div className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#07060A]/90 via-[#07060A]/25 to-transparent" />
                    <div className="absolute inset-x-5 bottom-4 flex items-end justify-between">
                      <div>
                        <div className="font-display text-lg font-semibold text-[#F7F8FC]">
                          {founderProfile.name}
                        </div>
                        <div className="font-mono text-[10px] tracking-[0.2em] text-[#E7CFA3] uppercase">
                          Founder • {siteConfig.brandName}
                        </div>
                      </div>
                      <span className="rounded-full border border-[#D4AF7A]/35 bg-[#07060A]/75 px-3 py-1 font-mono text-[9px] tracking-[0.18em] text-[#E7CFA3] uppercase backdrop-blur-md">
                        Executive Studio
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Vision & Studio Ethos */}
      <section className="relative border-t border-[#F7F8FC]/10 bg-[#05070E] py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-12">
            <Reveal className="lg:col-span-5">
              <div className="inline-flex items-center gap-2 font-mono text-[11px] tracking-[0.24em] text-[#D4AF7A] uppercase">
                <Compass className="h-4 w-4" />
                {founderProfile.vision.eyebrow}
              </div>
              <h2 className="mt-4 font-display text-3xl font-semibold tracking-[-0.025em] text-[#F7F8FC] sm:text-4xl">
                {founderProfile.vision.title}
              </h2>
              <div className="mt-6 space-y-4 text-sm leading-relaxed text-[#98A4BE] sm:text-base">
                {founderProfile.vision.paragraphs.map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </div>

              <div className="mt-8 rounded-2xl border border-[#D4AF7A]/20 bg-[#0B0D16] p-6">
                <div className="font-mono text-[10px] tracking-[0.22em] text-[#E7CFA3] uppercase">
                  How Every Engagement Operates
                </div>
                <ul className="mt-4 space-y-3">
                  {founderProfile.operatingPrinciples.map((principle) => (
                    <li
                      key={principle}
                      className="flex items-start gap-2.5 text-sm text-[#C5CEE0]"
                    >
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#D4AF7A]" />
                      <span>{principle}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>

            {/* Four Founder Values */}
            <div className="grid gap-5 sm:grid-cols-2 lg:col-span-7">
              {founderProfile.values.map((val, idx) => (
                <Reveal key={val.index} delay={idx * 0.06}>
                  <article className="glass-panel flex h-full flex-col justify-between rounded-3xl p-7 transition-colors hover:border-[#D4AF7A]/35">
                    <div>
                      <span className="font-mono text-xs tracking-[0.22em] text-[#D4AF7A]">
                        VALUE {val.index}
                      </span>
                      <h3 className="mt-4 font-display text-xl font-semibold text-[#F7F8FC]">
                        {val.title}
                      </h3>
                      <p className="mt-3 text-sm leading-relaxed text-[#98A4BE]">
                        {val.description}
                      </p>
                    </div>
                    <div className="mt-6 h-px w-full bg-gradient-to-r from-[#D4AF7A]/40 via-[#2E74FF]/25 to-transparent" />
                  </article>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
