import React from "react";
import { ShieldCheck } from "lucide-react";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/MotionPrimitives";
import { whyChooseItems } from "@/data/site-content";

export function WhyChooseSection() {
  return (
    <section
      id="why-teranova"
      className="relative overflow-hidden border-t border-[#F5F7FF]/8 bg-[#05070D] py-24 sm:py-28 lg:py-32"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_50%_45%_at_85%_18%,rgba(0,217,255,0.09),transparent_70%)]"
      />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <Reveal>
              <SectionHeading
                eyebrow="Why Choose TeraNova"
                title={
                  <>
                    Senior Craft, Straightforward Terms &amp;{" "}
                    <span className="text-gradient-brand">Zero Hype.</span>
                  </>
                }
                description="We focus on what engineering teams can honestly guarantee: custom design rigor, clean architecture, responsive execution, transparent pricing and documented handover."
              />
            </Reveal>
          </div>
          <div className="lg:col-span-4">
            <Reveal delay={0.08}>
              <div className="glass-panel rounded-2xl p-4 text-xs leading-relaxed text-[#A4AEC4]">
                <div className="flex items-center gap-2 font-mono text-[10px] tracking-[0.2em] text-[#00D9FF] uppercase">
                  <ShieldCheck className="h-4 w-4" />
                  Integrity Standard
                </div>
                <p className="mt-2">
                  We never promise guaranteed sales volumes or guaranteed search
                  engine rankings. We build high-calibre digital foundations
                  designed to earn trust and convert qualified traffic cleanly.
                </p>
              </div>
            </Reveal>
          </div>
        </div>

        <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {whyChooseItems.map((item, idx) => (
            <Reveal key={item.code} delay={(idx % 3) * 0.05}>
              <div className="group flex h-full flex-col justify-between rounded-2xl border border-[#F5F7FF]/10 bg-gradient-to-b from-[#0B1224]/75 to-[#060912]/90 p-6 transition-all duration-300 hover:border-[#00D9FF]/35">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs tracking-[0.22em] text-[#7957FF]">
                      {item.code}
                    </span>
                    <span className="h-1.5 w-1.5 rounded-full bg-[#3478F6]/60 transition-colors group-hover:bg-[#00D9FF]" />
                  </div>
                  <h3 className="mt-4 font-display text-lg font-semibold text-[#F5F7FF]">
                    {item.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#A4AEC4]">
                    {item.description}
                  </p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
