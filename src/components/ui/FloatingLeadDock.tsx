"use client";

import React from "react";
import { usePathname } from "next/navigation";
import { Mail, MessageCircle, Phone } from "lucide-react";
import { getWhatsAppUrl, siteConfig } from "@/config/site";

export function FloatingLeadDock() {
  const pathname = usePathname();
  if (pathname?.endsWith("/live") || pathname?.startsWith("/admin")) {
    return null;
  }

  const whatsappHref = getWhatsAppUrl(
    "Hi TeraNova Infotech, I would like to discuss a website, 3D experience, full-stack build or AI automation project."
  );

  return (
    <aside
      aria-label="Direct contact quick actions"
      className="fixed right-3 bottom-3 z-40 flex items-center gap-1.5 sm:right-5 sm:bottom-5 sm:gap-2"
    >
      <a
        href={siteConfig.contactPhoneHref}
        aria-label={`Call TeraNova Infotech at ${siteConfig.contactPhone}`}
        title={`Call ${siteConfig.contactPhone}`}
        className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#D4AF37]/45 bg-[#081326]/90 text-[#FFD36A] shadow-[0_10px_30px_-8px_rgba(0,0,0,0.85)] backdrop-blur-xl transition-all hover:scale-105 hover:border-[#FFD36A] hover:text-white sm:h-11 sm:w-11"
      >
        <Phone className="h-4 w-4" />
      </a>

      <a
        href={`mailto:${siteConfig.contactEmail}?subject=${encodeURIComponent(
          "New Project Enquiry — TeraNova Infotech"
        )}`}
        aria-label={`Email TeraNova Infotech at ${siteConfig.contactEmail}`}
        title={`Email ${siteConfig.contactEmail}`}
        className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#00D9FF]/45 bg-[#081326]/90 text-[#00D9FF] shadow-[0_10px_30px_-8px_rgba(0,0,0,0.85)] backdrop-blur-xl transition-all hover:scale-105 hover:border-[#00D9FF] hover:text-white sm:h-11 sm:w-11"
      >
        <Mail className="h-4 w-4" />
      </a>

      <a
        href={whatsappHref}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Chat on WhatsApp at ${siteConfig.whatsappNumber}`}
        className="inline-flex h-10 items-center gap-2 rounded-full border border-[#25D366]/65 bg-gradient-to-r from-[#128C7E] via-[#1CA954] to-[#25D366] px-3.5 py-2 text-xs font-semibold text-white shadow-[0_12px_32px_-8px_rgba(37,211,102,0.7)] transition-all hover:scale-105 hover:brightness-110 sm:h-11 sm:px-4 sm:py-2.5"
      >
        <MessageCircle className="h-4 w-4 shrink-0" />
        <span className="hidden sm:inline">WhatsApp Us</span>
      </a>
    </aside>
  );
}
