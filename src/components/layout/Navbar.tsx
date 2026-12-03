"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowUpRight,
  ChevronDown,
  Menu,
  X,
} from "lucide-react";
import { TeraNovaLogo } from "@/components/brand/TeraNovaLogo";
import { servicesData } from "@/data/services";
import { industriesData } from "@/data/industries";
import { cn } from "@/lib/utils";

type OpenDropdown = "services" | "industries" | null;

export function Navbar() {
  const pathname = usePathname();
  const [openDropdown, setOpenDropdown] = useState<OpenDropdown>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileAccordion, setMobileAccordion] = useState<OpenDropdown>(null);
  const [scrolled, setScrolled] = useState(false);
  const navRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpenDropdown(null);
        setMobileOpen(false);
      }
    };
    const onClickOutside = (event: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(event.target as Node)) {
        setOpenDropdown(null);
      }
    };
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("mousedown", onClickOutside);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("mousedown", onClickOutside);
    };
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  return (
    <header
      ref={navRef}
      className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-6 sm:pt-4"
    >
      <div
        className={cn(
          "animated-border-wrap nav-glass mx-auto flex max-w-7xl items-center justify-between rounded-2xl px-4 py-2.5 transition-all duration-300 sm:px-6",
          scrolled ? "bg-[#060A15]/92 shadow-[0_24px_60px_-20px_rgba(0,0,0,0.95)]" : ""
        )}
      >
        {/* Brand */}
        <Link
          href="/"
          aria-label="TeraNova Infotech Home"
          className="relative z-10 flex items-center"
        >
          <TeraNovaLogo compact />
        </Link>

        {/* Desktop Nav */}
        <nav
          aria-label="Primary Navigation"
          className="hidden items-center gap-1 lg:flex"
        >
          <Link
            href="/"
            className={cn(
              "rounded-lg px-3 py-2 text-sm font-medium transition-colors",
              pathname === "/"
                ? "text-[#F5F7FF]"
                : "text-[#A4AEC4] hover:text-[#F5F7FF]"
            )}
          >
            Home
          </Link>

          <Link
            href="/#about"
            className="rounded-lg px-3 py-2 text-sm font-medium text-[#A4AEC4] transition-colors hover:text-[#F5F7FF]"
          >
            About
          </Link>

          {/* Services Dropdown */}
          <div className="relative">
            <button
              type="button"
              aria-expanded={openDropdown === "services"}
              aria-controls="nav-services-menu"
              onClick={() =>
                setOpenDropdown((prev) => (prev === "services" ? null : "services"))
              }
              className={cn(
                "inline-flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                openDropdown === "services" || pathname.startsWith("/services")
                  ? "text-[#F5F7FF]"
                  : "text-[#A4AEC4] hover:text-[#F5F7FF]"
              )}
            >
              Services
              <ChevronDown
                className={cn(
                  "h-3.5 w-3.5 transition-transform duration-200",
                  openDropdown === "services" && "rotate-180 text-[#00D9FF]"
                )}
              />
            </button>

            <AnimatePresence>
              {openDropdown === "services" && (
                <motion.div
                  id="nav-services-menu"
                  initial={{ opacity: 0, y: 10, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 8, scale: 0.98 }}
                  transition={{ duration: 0.18, ease: "easeOut" }}
                  className="glass-panel-elevated absolute left-1/2 top-full mt-3 w-[640px] -translate-x-1/2 rounded-2xl p-4"
                >
                  <div className="mb-3 flex items-center justify-between border-b border-[#F5F7FF]/10 px-2 pb-2.5">
                    <span className="font-mono text-[11px] tracking-[0.2em] text-[#A4AEC4] uppercase">
                      Studio Capabilities
                    </span>
                    <Link
                      href="/services"
                      onClick={() => setOpenDropdown(null)}
                      className="inline-flex items-center gap-1 text-xs font-medium text-[#00D9FF] hover:underline"
                    >
                      All Services
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>

                  <div className="grid grid-cols-2 gap-1.5">
                    {servicesData.map((service) => (
                      <Link
                        key={service.slug}
                        href={`/services/${service.slug}`}
                        onClick={() => setOpenDropdown(null)}
                        className="group flex items-start gap-2.5 rounded-xl p-2.5 transition-colors hover:bg-[#F5F7FF]/[0.05]"
                      >
                        <span className="mt-0.5 font-mono text-[10px] text-[#7957FF]">
                          {service.number}
                        </span>
                        <div>
                          <div className="text-sm font-medium text-[#F5F7FF] transition-colors group-hover:text-[#00D9FF]">
                            {service.shortTitle}
                          </div>
                          <p className="mt-0.5 line-clamp-1 text-xs text-[#A4AEC4]">
                            {service.summary}
                          </p>
                        </div>
                      </Link>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Industries Dropdown */}
          <div className="relative">
            <button
              type="button"
              aria-expanded={openDropdown === "industries"}
              aria-controls="nav-industries-menu"
              onClick={() =>
                setOpenDropdown((prev) =>
                  prev === "industries" ? null : "industries"
                )
              }
              className={cn(
                "inline-flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                openDropdown === "industries" || pathname.startsWith("/industries")
                  ? "text-[#F5F7FF]"
                  : "text-[#A4AEC4] hover:text-[#F5F7FF]"
              )}
            >
              Industries
              <ChevronDown
                className={cn(
                  "h-3.5 w-3.5 transition-transform duration-200",
                  openDropdown === "industries" && "rotate-180 text-[#00D9FF]"
                )}
              />
            </button>

            <AnimatePresence>
              {openDropdown === "industries" && (
                <motion.div
                  id="nav-industries-menu"
                  initial={{ opacity: 0, y: 10, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 8, scale: 0.98 }}
                  transition={{ duration: 0.18, ease: "easeOut" }}
                  className="glass-panel-elevated absolute left-1/2 top-full mt-3 w-[600px] -translate-x-1/2 rounded-2xl p-4"
                >
                  <div className="mb-3 flex items-center justify-between border-b border-[#F5F7FF]/10 px-2 pb-2.5">
                    <span className="font-mono text-[11px] tracking-[0.2em] text-[#A4AEC4] uppercase">
                      Industries We Serve
                    </span>
                    <Link
                      href="/industries"
                      onClick={() => setOpenDropdown(null)}
                      className="inline-flex items-center gap-1 text-xs font-medium text-[#00D9FF] hover:underline"
                    >
                      Explore All 12
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>

                  <div className="grid grid-cols-3 gap-1.5">
                    {industriesData.map((industry) => (
                      <Link
                        key={industry.slug}
                        href={`/industries/${industry.slug}`}
                        onClick={() => setOpenDropdown(null)}
                        className="group rounded-xl px-3 py-2 text-sm text-[#A4AEC4] transition-colors hover:bg-[#F5F7FF]/[0.05] hover:text-[#F5F7FF]"
                      >
                        <div className="font-medium text-[#F5F7FF] group-hover:text-[#00D9FF]">
                          {industry.shortName}
                        </div>
                        <div className="mt-0.5 truncate text-[11px] text-[#A4AEC4]/80">
                          {industry.category}
                        </div>
                      </Link>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <Link
            href="/portfolio"
            className={cn(
              "rounded-lg px-3 py-2 text-sm font-medium transition-colors",
              pathname.startsWith("/portfolio")
                ? "text-[#F5F7FF]"
                : "text-[#A4AEC4] hover:text-[#F5F7FF]"
            )}
          >
            Portfolio
          </Link>

          <Link
            href="/#pricing"
            className="rounded-lg px-3 py-2 text-sm font-medium text-[#A4AEC4] transition-colors hover:text-[#F5F7FF]"
          >
            Pricing
          </Link>

          <Link
            href="/contact"
            className={cn(
              "rounded-lg px-3 py-2 text-sm font-medium transition-colors",
              pathname === "/contact"
                ? "text-[#F5F7FF]"
                : "text-[#A4AEC4] hover:text-[#F5F7FF]"
            )}
          >
            Contact
          </Link>
        </nav>

        {/* Desktop CTA + Mobile Toggle */}
        <div className="flex items-center gap-2.5">
          <Link
            href="/#website-audit"
            className="hidden items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#3478F6] via-[#5E65FA] to-[#7957FF] px-4 py-2 text-sm font-medium text-[#F5F7FF] shadow-[0_0_24px_rgba(52,120,246,0.35)] transition-all duration-200 hover:brightness-110 hover:shadow-[0_0_32px_rgba(0,217,255,0.4)] lg:inline-flex"
          >
            Get Free Website Audit
            <ArrowUpRight className="h-4 w-4" />
          </Link>

          <button
            type="button"
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-drawer"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#F5F7FF]/12 bg-[#0B1224]/80 text-[#F5F7FF] transition-colors hover:border-[#00D9FF]/40 lg:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            id="mobile-nav-drawer"
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.2 }}
            className="mx-auto mt-2.5 max-h-[calc(100dvh-5.5rem)] max-w-7xl overflow-y-auto rounded-2xl border border-[#F5F7FF]/14 bg-[#060A16]/96 p-5 shadow-[0_30px_80px_rgba(0,0,0,0.95)] backdrop-blur-2xl lg:hidden"
          >
            <nav aria-label="Mobile Navigation" className="flex flex-col gap-1.5">
              <Link
                href="/"
                onClick={() => setMobileOpen(false)}
                className="rounded-xl px-3.5 py-2.5 text-base font-medium text-[#F5F7FF] hover:bg-[#F5F7FF]/5"
              >
                Home
              </Link>
              <Link
                href="/#about"
                onClick={() => setMobileOpen(false)}
                className="rounded-xl px-3.5 py-2.5 text-base font-medium text-[#F5F7FF] hover:bg-[#F5F7FF]/5"
              >
                About
              </Link>

              {/* Mobile Services Accordion */}
              <div>
                <button
                  type="button"
                  aria-expanded={mobileAccordion === "services"}
                  onClick={() =>
                    setMobileAccordion((prev) =>
                      prev === "services" ? null : "services"
                    )
                  }
                  className="flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-base font-medium text-[#F5F7FF] hover:bg-[#F5F7FF]/5"
                >
                  Services
                  <ChevronDown
                    className={cn(
                      "h-4 w-4 text-[#A4AEC4] transition-transform",
                      mobileAccordion === "services" && "rotate-180 text-[#00D9FF]"
                    )}
                  />
                </button>
                {mobileAccordion === "services" && (
                  <div className="mt-1 ml-3 flex flex-col gap-1 border-l border-[#F5F7FF]/12 pl-3">
                    <Link
                      href="/services"
                      onClick={() => setMobileOpen(false)}
                      className="rounded-lg px-2.5 py-2 text-sm font-medium text-[#00D9FF]"
                    >
                      View All Services →
                    </Link>
                    {servicesData.map((service) => (
                      <Link
                        key={service.slug}
                        href={`/services/${service.slug}`}
                        onClick={() => setMobileOpen(false)}
                        className="rounded-lg px-2.5 py-2 text-sm text-[#A4AEC4] hover:text-[#F5F7FF]"
                      >
                        {service.title}
                      </Link>
                    ))}
                  </div>
                )}
              </div>

              {/* Mobile Industries Accordion */}
              <div>
                <button
                  type="button"
                  aria-expanded={mobileAccordion === "industries"}
                  onClick={() =>
                    setMobileAccordion((prev) =>
                      prev === "industries" ? null : "industries"
                    )
                  }
                  className="flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-base font-medium text-[#F5F7FF] hover:bg-[#F5F7FF]/5"
                >
                  Industries
                  <ChevronDown
                    className={cn(
                      "h-4 w-4 text-[#A4AEC4] transition-transform",
                      mobileAccordion === "industries" && "rotate-180 text-[#00D9FF]"
                    )}
                  />
                </button>
                {mobileAccordion === "industries" && (
                  <div className="mt-1 ml-3 flex flex-col gap-1 border-l border-[#F5F7FF]/12 pl-3">
                    <Link
                      href="/industries"
                      onClick={() => setMobileOpen(false)}
                      className="rounded-lg px-2.5 py-2 text-sm font-medium text-[#00D9FF]"
                    >
                      Explore All Industries →
                    </Link>
                    {industriesData.map((industry) => (
                      <Link
                        key={industry.slug}
                        href={`/industries/${industry.slug}`}
                        onClick={() => setMobileOpen(false)}
                        className="rounded-lg px-2.5 py-2 text-sm text-[#A4AEC4] hover:text-[#F5F7FF]"
                      >
                        {industry.name}
                      </Link>
                    ))}
                  </div>
                )}
              </div>

              <Link
                href="/portfolio"
                onClick={() => setMobileOpen(false)}
                className="rounded-xl px-3.5 py-2.5 text-base font-medium text-[#F5F7FF] hover:bg-[#F5F7FF]/5"
              >
                Portfolio
              </Link>
              <Link
                href="/#pricing"
                onClick={() => setMobileOpen(false)}
                className="rounded-xl px-3.5 py-2.5 text-base font-medium text-[#F5F7FF] hover:bg-[#F5F7FF]/5"
              >
                Pricing
              </Link>
              <Link
                href="/partnerships"
                onClick={() => setMobileOpen(false)}
                className="rounded-xl px-3.5 py-2.5 text-base font-medium text-[#F5F7FF] hover:bg-[#F5F7FF]/5"
              >
                Agency Partnerships
              </Link>
              <Link
                href="/contact"
                onClick={() => setMobileOpen(false)}
                className="rounded-xl px-3.5 py-2.5 text-base font-medium text-[#F5F7FF] hover:bg-[#F5F7FF]/5"
              >
                Contact
              </Link>

              <div className="mt-3 border-t border-[#F5F7FF]/10 pt-4">
                <Link
                  href="/#website-audit"
                  onClick={() => setMobileOpen(false)}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#3478F6] via-[#5E65FA] to-[#7957FF] px-4 py-3 text-sm font-semibold text-[#F5F7FF]"
                >
                  Get Free Website Audit
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
