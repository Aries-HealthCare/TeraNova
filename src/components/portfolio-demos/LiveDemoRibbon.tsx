"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight, MessageCircle, Sparkles } from "lucide-react";
import { portfolioProjects } from "@/data/portfolio";
import { getWhatsAppUrl, siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";

export function LiveDemoRibbon({
  activeSlug,
  projectName,
  startingPackage,
}: {
  activeSlug: string;
  projectName: string;
  startingPackage: string;
}) {
  const whatsappHref = getWhatsAppUrl(
    `Hi TeraNova Infotech, I am exploring your live ${projectName} demo website and would love to commission a similar custom website (${startingPackage}).`
  );

  return (
    <div className="sticky top-0 z-50 border-b border-[#D4AF37]/30 bg-[#050814]/95 px-3 py-2 text-white shadow-[0_10px_30px_-10px_rgba(0,0,0,0.85)] backdrop-blur-xl sm:px-5">
      <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <Link
            href={`/portfolio/${activeSlug}`}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#F5F7FF]/18 bg-white/5 px-3 py-1 text-[11px] font-medium text-[#E2E8F8] transition-colors hover:border-[#FFD36A]/65 hover:text-white"
          >
            <ArrowLeft className="h-3 w-3 text-[#FFD36A]" />
            <span>Back to Study</span>
          </Link>

          <div className="hidden items-center gap-1.5 rounded-full border border-[#D4AF37]/35 bg-[#D4AF37]/12 px-2.5 py-1 md:inline-flex">
            <Sparkles className="h-3 w-3 text-[#FFD36A]" />
            <span className="font-mono text-[10px] font-semibold tracking-[0.14em] text-[#FFF1C6] uppercase">
              TeraNova Live Concept Demo
            </span>
          </div>
        </div>

        {/* Quick Switcher Between All 5 Live Industry Websites */}
        <nav
          aria-label="Switch live portfolio website demo"
          className="hidden items-center gap-1 xl:flex"
        >
          {portfolioProjects.map((item) => {
            const active = item.slug === activeSlug;
            const short = item.name.split(" ")[0];
            return (
              <Link
                key={item.slug}
                href={`/portfolio/${item.slug}/live`}
                className={cn(
                  "rounded-full px-2.5 py-1 text-[11px] font-medium transition-all",
                  active
                    ? "bg-[#FFD36A] font-semibold text-[#05070D]"
                    : "text-[#A4AEC4] hover:bg-white/8 hover:text-white"
                )}
              >
                {short}
              </Link>
            );
          })}
        </nav>

        {/* Direct Lead Conversion Actions */}
        <div className="flex items-center gap-2">
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full border border-[#25D366]/55 bg-[#25D366]/18 px-3 py-1 text-[11px] font-semibold text-[#86EFAC] transition-colors hover:bg-[#25D366]/30 hover:text-white"
          >
            <MessageCircle className="h-3 w-3" />
            <span className="hidden sm:inline">WhatsApp</span>{" "}
            {siteConfig.whatsappNumber}
          </a>
          <Link
            href={`/contact?package=${encodeURIComponent(
              `Custom website like ${projectName} (${startingPackage})`
            )}`}
            className="btn-teranova-gradient inline-flex items-center gap-1 rounded-full px-3.5 py-1 text-[11px] font-semibold"
          >
            Build Like This
            <ArrowUpRight className="h-3 w-3" />
          </Link>
        </div>
      </div>
    </div>
  );
}
