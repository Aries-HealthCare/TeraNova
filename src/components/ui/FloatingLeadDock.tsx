"use client";

import React from "react";
import { usePathname } from "next/navigation";
import { Mail, MessageCircle, Phone } from "lucide-react";
import { getWhatsAppUrl, siteConfig } from "@/config/site";

export function FloatingLeadDock() {
  const pathname = usePathname();
  if (pathname?.endsWith("/live")) {
    return null;
  }

  const whatsappHref = getWhatsAppUrl(
    "Hi TeraNova Infotech, I would like to discuss a website, 3D experience, full-stack build or AI automation project."
  );

  return (
    <aside
      aria-label="Direct contact quick actions"
      className="fixed right-4 bottom-4 z-40 flex items-center gap-2 sm:right-5 sm:bottom-5"
    >
      <a
        href={siteConfig.contactPhoneHref}
        aria-label={`Call TeraNova Infotech at ${siteConfig.contactPhone}`}
        title={`Call ${siteConfig.contactPhone}`}
        className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#D4AF37]/45 bg-[#081326]/90 text-[#FFD36A] shadow-[0_10px_30px_-8px_rgba(0,0,0,0.85)] backdrop-blur-xl transition-all hover:scale-105 hover:border-[#FFD36A] hover:text-white"
      >
        <Phone className="h-4 w-4" />
      </a>

      <a
        href={`mailto:${siteConfig.contactEmail}?subject=${encodeURIComponent(
          "New Project Enquiry — TeraNova Infotech"
        )}`}
        aria-label={`Email TeraNova Infotech at ${siteConfig.contactEmail}`}
        title={`Email ${siteConfig.contactEmail}`}
        className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#00D9FF]/45 bg-[#081326]/90 text-[#00D9FF] shadow-[0_10px_30px_-8px_rgba(0,0,0,0.85)] backdrop-blur-xl transition-all hover:scale-105 hover:border-[#00D9FF] hover:text-white"
      >
        <Mail className="h-4 w-4" />
      </a>

      <a
        href={whatsappHref}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Chat on WhatsApp at ${siteConfig.whatsappNumber}`}
        className="inline-flex items-center gap-2 rounded-full border border-[#25D366]/65 bg-gradient-to-r from-[#128C7E] via-[#1CA954] to-[#25D366] px-4 py-2.5 text-xs font-semibold text-white shadow-[0_12px_32px_-8px_rgba(37,211,102,0.7)] transition-all hover:scale-105 hover:brightness-110"
      >
        <MessageCircle className="h-4 w-4 shrink-0" />
        <span className="hidden sm:inline">WhatsApp Us</span>
      </a>
    </aside>
  );
}
