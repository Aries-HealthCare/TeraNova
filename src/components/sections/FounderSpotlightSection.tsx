import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Quote } from "lucide-react";
import { founderProfile } from "@/config/founder";
import { Reveal } from "@/components/ui/MotionPrimitives";

export function FounderSpotlightSection() {
  return (
    <section
      id="founder-spotlight"
      className="bg-founder-warm relative overflow-x-clip border-t border-[#F7F8FC]/10 py-20 sm:py-28"
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute top-1/2 left-1/2 h-[420px] w-[min(420px,95vw)] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(212,175,122,0.12),transparent_70%)] blur-3xl sm:left-1/4 sm:translate-x-0" />
      </div>

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          <Reveal className="lg:col-span-5">
            <div className="relative mx-auto max-w-[380px] overflow-hidden rounded-[2rem] border border-[#D4AF7A]/26 bg-[#0B0A0F] p-2 shadow-[0_28px_80px_-24px_rgba(0,0,0,0.92)]">
              <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[1.5rem]">
                <Image
                  src={founderProfile.portraitSrc}
                  alt={founderProfile.portraitAlt}
                  fill
                  sizes="(max-width: 1024px) 90vw, 380px"
                  className="object-cover object-top"
                />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#07060A]/90 to-transparent" />
                <div className="absolute inset-x-5 bottom-4">
                  <div className="font-display text-lg font-semibold text-[#F7F8FC]">
                    {founderProfile.name}
                  </div>
                  <div className="font-mono text-[10px] tracking-[0.2em] text-[#E7CFA3] uppercase">
                    {founderProfile.role}
                  </div>
                </div>
              </div>
            </div>
          </Reveal>

          <Reveal delay={0.08} className="lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#D4AF7A]/30 bg-[#14100C]/80 px-4 py-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-[#D4AF7A]" />
              <span className="font-mono text-[11px] tracking-[0.22em] text-[#E7CFA3] uppercase">
                Founder&apos;s Note
              </span>
            </div>

            <h2 className="mt-5 font-display text-3xl font-semibold tracking-[-0.025em] text-[#F7F8FC] sm:text-4xl lg:text-[2.85rem] lg:leading-[1.1]">
              Led Directly by{" "}
              <span className="font-editorial italic font-normal text-gradient-amber">
                {founderProfile.name}.
              </span>
            </h2>

            <blockquote className="mt-6 border-l-2 border-[#D4AF7A]/55 pl-5">
              <Quote className="h-4 w-4 text-[#D4AF7A]/75" />
              <p className="mt-2 font-editorial text-2xl italic leading-snug text-[#F7F8FC]/95">
                &ldquo;{founderProfile.headlineQuote}&rdquo;
              </p>
            </blockquote>

            <p className="mt-5 text-base leading-relaxed text-[#C5CEE0]/85">
              {founderProfile.leadStory[0]}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                href="/founder"
                className="btn-ivory inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-sm font-semibold"
              >
                Enter the Founder Studio
                <ArrowUpRight className="h-4 w-4" />
              </Link>
              <Link
                href="/about"
                className="btn-optical inline-flex items-center gap-2 rounded-full px-6 py-3.5 text-sm font-medium"
              >
                About TeraNova
              </Link>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
