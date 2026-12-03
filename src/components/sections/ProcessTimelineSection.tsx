"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { processSteps } from "@/data/site-content";

export function ProcessTimelineSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReducedMotion || !sectionRef.current) return;

    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      if (progressBarRef.current) {
        gsap.fromTo(
          progressBarRef.current,
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: "none",
            scrollTrigger: {
              trigger: sectionRef.current,
              start: "top 65%",
              end: "bottom 75%",
              scrub: 0.6,
            },
          }
        );
      }

      const cards = gsap.utils.toArray<HTMLElement>(".process-step-card");
      cards.forEach((card) => {
        gsap.fromTo(
          card,
          { opacity: 0.25, y: 26 },
          {
            opacity: 1,
            y: 0,
            duration: 0.65,
            ease: "power2.out",
            scrollTrigger: {
              trigger: card,
              start: "top 84%",
              once: true,
            },
          }
        );
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="process"
      ref={sectionRef}
      className="relative overflow-hidden border-t border-[#F5F7FF]/8 bg-[#080E1F] py-24 sm:py-28 lg:py-32"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_50%_at_50%_100%,rgba(52,120,246,0.12),transparent_72%)]"
      />

      <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Development Process"
          title={
            <>
              Seven Structured Stages From{" "}
              <span className="text-gradient-brand">
                Discovery to Ongoing Growth.
              </span>
            </>
          }
          description="Clear milestones, written approvals and predictable engineering cadence so you always know what is being delivered next."
          align="center"
        />

        <div className="relative mt-16">
          {/* Vertical Spine */}
          <div
            aria-hidden="true"
            className="absolute top-2 bottom-2 left-5 w-px bg-[#F5F7FF]/12 md:left-1/2 md:-translate-x-1/2"
          />
          <div
            ref={progressBarRef}
            aria-hidden="true"
            className="absolute top-2 bottom-2 left-5 w-0.5 origin-top bg-gradient-to-b from-[#00D9FF] via-[#3478F6] to-[#7957FF] md:left-1/2 md:-translate-x-1/2"
          />

          <ol className="space-y-8 md:space-y-10">
            {processSteps.map((step, index) => {
              const isLeft = index % 2 === 0;
              return (
                <li
                  key={step.number}
                  className="process-step-card relative grid items-center md:grid-cols-2 md:gap-12"
                >
                  {/* Node Marker */}
                  <div
                    aria-hidden="true"
                    className="absolute top-6 left-5 z-10 flex h-8 w-8 -translate-x-1/2 items-center justify-center rounded-full border border-[#00D9FF]/55 bg-[#05070D] font-mono text-[10px] font-semibold text-[#00D9FF] shadow-[0_0_20px_rgba(0,217,255,0.45)] md:left-1/2"
                  >
                    {step.number}
                  </div>

                  {/* Card positioned alternating left/right on desktop */}
                  <div
                    className={
                      isLeft
                        ? "pl-14 md:col-start-1 md:pr-6 md:pl-0 md:text-right"
                        : "pl-14 md:col-start-2 md:pl-6"
                    }
                  >
                    <div className="glass-panel rounded-2xl p-6 transition-colors duration-300 hover:border-[#3478F6]/40">
                      <div
                        className={`flex items-center gap-2.5 ${
                          isLeft ? "md:justify-end" : ""
                        }`}
                      >
                        <span className="font-mono text-[11px] tracking-[0.2em] text-[#7957FF] uppercase">
                          {step.number} — {step.phase}
                        </span>
                      </div>
                      <h3 className="mt-2 font-display text-xl font-semibold text-[#F5F7FF]">
                        {step.title}
                      </h3>
                      <p className="mt-2.5 text-sm leading-relaxed text-[#A4AEC4]">
                        {step.description}
                      </p>
                      <div
                        className={`mt-4 inline-flex items-center gap-2 rounded-lg border border-[#F5F7FF]/10 bg-[#05070D]/70 px-3 py-1.5 font-mono text-[11px] text-[#00D9FF] ${
                          isLeft ? "md:ml-auto" : ""
                        }`}
                      >
                        Deliverable: {step.deliverable}
                      </div>
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
