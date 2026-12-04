import React from "react";
import Link from "next/link";
import { ArrowUpRight, Globe2, Mail } from "lucide-react";
import { TeraNovaLogo } from "@/components/brand/TeraNovaLogo";
import { siteConfig } from "@/config/site";
import { servicesData } from "@/data/services";
import { industriesData } from "@/data/industries";

export function Footer() {
  const currentYear = new Date().getFullYear();
  const socialLinks = siteConfig.socialLinks;

  return (
    <footer className="relative z-10 border-t border-[#D4AF37]/25 bg-[#05070D]/76 backdrop-blur-md">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#FFD36A]/70 to-transparent"
      />

      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="grid gap-12 lg:grid-cols-12">
          {/* Brand Column */}
          <div className="lg:col-span-4">
            <Link href="/" aria-label="TeraNova Infotech Home">
              <TeraNovaLogo />
            </Link>
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-[#A4AEC4]">
              {siteConfig.tagline} An independent digital technology studio
              delivering bespoke websites, interactive 3D web experiences,
              full-stack software and AI-assisted business solutions for
              international businesses.
            </p>

            <div className="mt-6 space-y-2.5 text-sm text-[#A4AEC4]">
              <div className="flex items-center gap-2.5">
                <Globe2 className="h-4 w-4 text-[#00D9FF]" />
                <span>{siteConfig.deliveryModel}</span>
              </div>
              {siteConfig.contactEmail && (
                <div className="flex items-center gap-2.5">
                  <Mail className="h-4 w-4 text-[#7957FF]" />
                  <a
                    href={`mailto:${siteConfig.contactEmail}`}
                    className="transition-colors hover:text-[#F5F7FF]"
                  >
                    {siteConfig.contactEmail}
                  </a>
                </div>
              )}
            </div>

            {socialLinks.length > 0 && (
              <div className="mt-6 flex flex-wrap gap-2">
                {socialLinks.map((social) => (
                  <a
                    key={social.key}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-lg border border-[#F5F7FF]/12 bg-[#0B1224]/70 px-3 py-1.5 text-xs font-medium text-[#A4AEC4] transition-colors hover:border-[#00D9FF]/40 hover:text-[#F5F7FF]"
                  >
                    {social.label}
                    <ArrowUpRight className="h-3 w-3" />
                  </a>
                ))}
              </div>
            )}
          </div>

          {/* Services Column */}
          <div className="lg:col-span-3">
            <h3 className="font-mono text-xs font-semibold tracking-[0.22em] text-[#F5F7FF] uppercase">
              Services
            </h3>
            <ul className="mt-4 space-y-2.5">
              {servicesData.map((service) => (
                <li key={service.slug}>
                  <Link
                    href={`/services/${service.slug}`}
                    className="text-sm text-[#A4AEC4] transition-colors hover:text-[#00D9FF]"
                  >
                    {service.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Industries Column */}
          <div className="lg:col-span-3">
            <h3 className="font-mono text-xs font-semibold tracking-[0.22em] text-[#F5F7FF] uppercase">
              Industries
            </h3>
            <ul className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-1">
              {industriesData.slice(0, 8).map((industry) => (
                <li key={industry.slug}>
                  <Link
                    href={`/industries/${industry.slug}`}
                    className="text-sm text-[#A4AEC4] transition-colors hover:text-[#00D9FF]"
                  >
                    {industry.name}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  href="/industries"
                  className="inline-flex items-center gap-1 text-sm font-medium text-[#00D9FF] hover:underline"
                >
                  All 12 Industries
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </li>
            </ul>
          </div>

          {/* Studio & Legal Column */}
          <div className="lg:col-span-2">
            <h3 className="font-mono text-xs font-semibold tracking-[0.22em] text-[#F5F7FF] uppercase">
              Studio
            </h3>
            <ul className="mt-4 space-y-2.5">
              <li>
                <Link
                  href="/about"
                  className="text-sm text-[#A4AEC4] transition-colors hover:text-[#F5F7FF]"
                >
                  About Us
                </Link>
              </li>
              <li>
                <Link
                  href="/about#founder"
                  className="text-sm text-[#A4AEC4] transition-colors hover:text-[#F5F7FF]"
                >
                  Founder (Akshay Patel)
                </Link>
              </li>
              <li>
                <Link
                  href="/solutions"
                  className="text-sm text-[#A4AEC4] transition-colors hover:text-[#F5F7FF]"
                >
                  Solutions Ecosystem
                </Link>
              </li>
              <li>
                <Link
                  href="/portfolio"
                  className="text-sm text-[#A4AEC4] transition-colors hover:text-[#F5F7FF]"
                >
                  Concept Portfolio
                </Link>
              </li>
              <li>
                <Link
                  href="/pricing"
                  className="text-sm text-[#A4AEC4] transition-colors hover:text-[#F5F7FF]"
                >
                  Pricing Packages
                </Link>
              </li>
              <li>
                <Link
                  href="/partnership"
                  className="text-sm text-[#A4AEC4] transition-colors hover:text-[#F5F7FF]"
                >
                  Partnership Programme
                </Link>
              </li>
              <li>
                <Link
                  href="/audit"
                  className="text-sm text-[#A4AEC4] transition-colors hover:text-[#F5F7FF]"
                >
                  Free Website Audit
                </Link>
              </li>
              <li>
                <Link
                  href="/contact"
                  className="text-sm text-[#A4AEC4] transition-colors hover:text-[#F5F7FF]"
                >
                  Contact &amp; Enquiry
                </Link>
              </li>
            </ul>

            <h3 className="mt-8 font-mono text-xs font-semibold tracking-[0.22em] text-[#F5F7FF] uppercase">
              Legal
            </h3>
            <ul className="mt-3 space-y-2">
              <li>
                <Link
                  href="/privacy-policy"
                  className="text-sm text-[#A4AEC4] transition-colors hover:text-[#F5F7FF]"
                >
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link
                  href="/terms-and-conditions"
                  className="text-sm text-[#A4AEC4] transition-colors hover:text-[#F5F7FF]"
                >
                  Terms &amp; Conditions
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-14 flex flex-col items-start justify-between gap-4 border-t border-[#F5F7FF]/10 pt-8 text-xs text-[#A4AEC4] sm:flex-row sm:items-center">
          <p>
            &copy; {currentYear} {siteConfig.brandName}. All rights reserved.
          </p>
          <p className="font-mono text-[11px] tracking-[0.14em] text-[#A4AEC4]/80">
            REMOTE INTERNATIONAL DELIVERY • USA • UK • CANADA • AUSTRALIA • UAE • SINGAPORE
          </p>
        </div>
      </div>
    </footer>
  );
}
