import React from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  FileCode2,
  Handshake,
  Lock,
  MessageSquare,
  Repeat,
} from "lucide-react";
import { Reveal } from "@/components/ui/MotionPrimitives";

const partnerBenefits = [
  {
    icon: Lock,
    title: "Strict Confidential White-Label",
    description:
      "We operate cleanly behind your brand, NDA and client-facing repositories so your agency retains full account ownership.",
  },
  {
    icon: FileCode2,
    title: "Fixed-Scope Delivery",
    description:
      "Clear written technical estimates and milestone schedules before development starts, protecting your agency margins.",
  },
  {
    icon: MessageSquare,
    title: "Structured Written Communication",
    description:
      "Direct async developer updates, staging preview URLs and concise handoff documentation across international time zones.",
  },
  {
    icon: Repeat,
    title: "Long-Term Engineering Capacity",
    description:
      "Reliable custom Next.js, 3D WebGL, full-stack and automation builds for agencies scaling without full-time hiring overhead.",
  },
];

export function WhiteLabelSection() {
  return (
    <section
      id="white-label"
      className="relative overflow-hidden border-t border-[#F5F7FF]/8 bg-[#05070D] py-24 sm:py-28"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_50%_at_50%_50%,rgba(121,87,255,0.13),transparent_70%)]"
      />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="animated-border-wrap glass-panel-elevated overflow-hidden rounded-3xl p-8 sm:p-10 lg:p-12">
            <div className="grid items-center gap-10 lg:grid-cols-12">
              <div className="lg:col-span-6">
                <div className="inline-flex items-center gap-2 rounded-full border border-[#7957FF]/35 bg-[#7957FF]/12 px-3.5 py-1.5 font-mono text-[11px] tracking-[0.2em] text-[#C4B5FD] uppercase">
                  <Handshake className="h-3.5 w-3.5" />
                  White-Label Agency Partnership
                </div>

                <h2 className="mt-5 font-display text-3xl font-semibold tracking-[-0.025em] text-[#F5F7FF] sm:text-4xl lg:text-[2.6rem] lg:leading-[1.12]">
                  Your Clients. Your Brand.{" "}
                  <span className="text-gradient-brand">Our Engineering.</span>
                </h2>

                <p className="mt-4 text-base leading-relaxed text-[#A4AEC4]">
                  We partner discreetly with marketing agencies, branding
                  studios and digital consultancies across the US, UK, Canada,
                  Australia, UAE and Singapore to deliver custom websites, 3D
                  web builds and full-stack software on time and on spec.
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-4">
                  <Link
                    href="/partnerships"
                    className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#3478F6] via-[#5B63FB] to-[#7957FF] px-6 py-3.5 text-sm font-semibold text-[#F5F7FF] shadow-[0_12px_32px_-8px_rgba(121,87,255,0.55)] transition-all hover:brightness-110"
                  >
                    Become a Development Partner
                    <ArrowUpRight className="h-4 w-4" />
                  </Link>
                  <span className="font-mono text-[11px] tracking-[0.14em] text-[#A4AEC4] uppercase">
                    NDA-Ready • Written Collaboration
                  </span>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 lg:col-span-6">
                {partnerBenefits.map((item) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.title}
                      className="rounded-2xl border border-[#F5F7FF]/10 bg-[#05070D]/75 p-5"
                    >
                      <Icon className="h-5 w-5 text-[#00D9FF]" />
                      <h3 className="mt-3.5 font-display text-base font-semibold text-[#F5F7FF]">
                        {item.title}
                      </h3>
                      <p className="mt-2 text-xs leading-relaxed text-[#A4AEC4]">
                        {item.description}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
