"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowUpRight,
  ChevronDown,
  Compass,
  Cpu,
  Menu,
  X,
} from "lucide-react";
import { TeraNovaLogo } from "@/components/brand/TeraNovaLogo";
import { servicesData } from "@/data/services";
import { industriesData } from "@/data/industries";
import { cn } from "@/lib/utils";

type OpenDropdown = "solutions" | "industries" | null;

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

  const isSolutionsActive =
    pathname.startsWith("/solutions") || pathname.startsWith("/services");

  return (
    <header
      ref={navRef}
      className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-5 sm:pt-4"
    >
      <div
        className={cn(
          "animated-border-wrap nav-glass mx-auto flex max-w-[1380px] items-center justify-between rounded-full px-4 py-2 transition-all duration-300 sm:px-5",
          scrolled
            ? "bg-[#040710]/92 shadow-[0_24px_64px_-18px_rgba(0,0,0,0.95)]"
            : ""
        )}
      >
        {/* Brand Mark */}
        <Link
          href="/"
          aria-label="TeraNova Infotech Home"
          className="relative z-10 flex shrink-0 items-center"
        >
          <TeraNovaLogo compact />
        </Link>

        {/* Desktop Primary Navigation */}
        <nav
          aria-label="Primary Navigation"
          className="hidden items-center gap-0.5 xl:flex"
        >
          {[
            { href: "/", label: "Home" },
            { href: "/founder", label: "Founder" },
            { href: "/about", label: "About" },
          ].map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "rounded-full px-3 py-1.5 text-[13px] font-medium transition-colors",
                pathname === item.href
                  ? "bg-[#F7F8FC]/10 text-[#F7F8FC]"
                  : "text-[#98A4BE] hover:text-[#F7F8FC]"
              )}
            >
              {item.label}
            </Link>
          ))}

          {/* Solutions Animated Mega Menu */}
          <div className="relative">
            <button
              type="button"
              aria-expanded={openDropdown === "solutions"}
              aria-controls="nav-solutions-menu"
              onClick={() =>
                setOpenDropdown((prev) =>
                  prev === "solutions" ? null : "solutions"
                )
              }
              className={cn(
                "inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-[13px] font-medium transition-colors",
                openDropdown === "solutions" || isSolutionsActive
                  ? "bg-[#F7F8FC]/10 text-[#F7F8FC]"
                  : "text-[#98A4BE] hover:text-[#F7F8FC]"
              )}
            >
              Solutions
              <ChevronDown
                className={cn(
                  "h-3.5 w-3.5 transition-transform duration-200",
                  openDropdown === "solutions" && "rotate-180 text-[#38D9FF]"
                )}
              />
            </button>

            <AnimatePresence>
              {openDropdown === "solutions" && (
                <motion.div
                  id="nav-solutions-menu"
                  initial={{ opacity: 0, y: 12, scale: 0.985 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 8, scale: 0.985 }}
                  transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                  className="glass-panel-elevated absolute left-1/2 top-full mt-3.5 w-[760px] -translate-x-1/2 overflow-hidden rounded-3xl p-5"
                >
                  <div className="grid grid-cols-12 gap-5">
                    {/* Left Feature Panel */}
                    <div className="col-span-4 flex flex-col justify-between rounded-2xl border border-[#F7F8FC]/10 bg-gradient-to-b from-[#0E1832]/90 to-[#050812]/95 p-5">
                      <div>
                        <div className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#38D9FF]/30 bg-[#38D9FF]/10 text-[#38D9FF]">
                          <Cpu className="h-4 w-4" />
                        </div>
                        <span className="mt-4 block font-mono text-[10px] tracking-[0.22em] text-[#98A4BE] uppercase">
                          Intelligent Ecosystem
                        </span>
                        <h3 className="mt-1.5 font-display text-lg font-semibold text-[#F7F8FC]">
                          Solutions &amp; Engineering
                        </h3>
                        <p className="mt-2 text-xs leading-relaxed text-[#98A4BE]">
                          Bespoke websites, interactive 3D architecture,
                          full-stack software and AI automation engineered for
                          commercial growth.
                        </p>
                      </div>

                      <div className="mt-5 flex flex-col gap-2">
                        <Link
                          href="/solutions"
                          onClick={() => setOpenDropdown(null)}
                          className="btn-ivory inline-flex items-center justify-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold"
                        >
                          Explore Solutions Hub
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </Link>
                        <Link
                          href="/services"
                          onClick={() => setOpenDropdown(null)}
                          className="text-center font-mono text-[10px] tracking-[0.16em] text-[#98A4BE] uppercase hover:text-[#38D9FF]"
                        >
                          All 10 Services Directory →
                        </Link>
                      </div>
                    </div>

                    {/* Right 10 Services Grid */}
                    <div className="col-span-8 grid grid-cols-2 gap-1.5">
                      {servicesData.map((service) => (
                        <Link
                          key={service.slug}
                          href={`/services/${service.slug}`}
                          onClick={() => setOpenDropdown(null)}
                          className="group flex items-start gap-2.5 rounded-xl p-2.5 transition-colors hover:bg-[#F7F8FC]/[0.06]"
                        >
                          <span className="mt-0.5 font-mono text-[10px] text-[#9B82FF]">
                            {service.number}
                          </span>
                          <div>
                            <div className="text-[13px] font-medium text-[#F7F8FC] transition-colors group-hover:text-[#38D9FF]">
                              {service.shortTitle}
                            </div>
                            <p className="mt-0.5 line-clamp-1 text-[11px] text-[#98A4BE]">
                              {service.summary}
                            </p>
                          </div>
                        </Link>
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Industries Animated Mega Menu */}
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
                "inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-[13px] font-medium transition-colors",
                openDropdown === "industries" ||
                  pathname.startsWith("/industries")
                  ? "bg-[#F7F8FC]/10 text-[#F7F8FC]"
                  : "text-[#98A4BE] hover:text-[#F7F8FC]"
              )}
            >
              Industries
              <ChevronDown
                className={cn(
                  "h-3.5 w-3.5 transition-transform duration-200",
                  openDropdown === "industries" && "rotate-180 text-[#38D9FF]"
                )}
              />
            </button>

            <AnimatePresence>
              {openDropdown === "industries" && (
                <motion.div
                  id="nav-industries-menu"
                  initial={{ opacity: 0, y: 12, scale: 0.985 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 8, scale: 0.985 }}
                  transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                  className="glass-panel-elevated absolute left-1/2 top-full mt-3.5 w-[740px] -translate-x-1/2 overflow-hidden rounded-3xl p-5"
                >
                  <div className="grid grid-cols-12 gap-5">
                    <div className="col-span-4 flex flex-col justify-between rounded-2xl border border-[#F7F8FC]/10 bg-gradient-to-b from-[#0E1832]/90 to-[#050812]/95 p-5">
                      <div>
                        <div className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#9B82FF]/35 bg-[#9B82FF]/12 text-[#C4B5FD]">
                          <Compass className="h-4 w-4" />
                        </div>
                        <span className="mt-4 block font-mono text-[10px] tracking-[0.22em] text-[#98A4BE] uppercase">
                          Sector Architecture
                        </span>
                        <h3 className="mt-1.5 font-display text-lg font-semibold text-[#F7F8FC]">
                          12 Business Sectors
                        </h3>
                        <p className="mt-2 text-xs leading-relaxed text-[#98A4BE]">
                          Every commercial environment demands its own buyer
                          journey, trust cues and enquiry orchestration.
                        </p>
                      </div>

                      <Link
                        href="/industries"
                        onClick={() => setOpenDropdown(null)}
                        className="btn-ivory mt-5 inline-flex items-center justify-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold"
                      >
                        Explore All 12 Sectors
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>

                    <div className="col-span-8 grid grid-cols-3 gap-1.5">
                      {industriesData.map((industry) => (
                        <Link
                          key={industry.slug}
                          href={`/industries/${industry.slug}`}
                          onClick={() => setOpenDropdown(null)}
                          className="group rounded-xl px-3 py-2.5 transition-colors hover:bg-[#F7F8FC]/[0.06]"
                        >
                          <div className="text-[13px] font-medium text-[#F7F8FC] group-hover:text-[#38D9FF]">
                            {industry.shortName}
                          </div>
                          <div className="mt-0.5 truncate text-[10px] text-[#98A4BE]/80">
                            {industry.category}
                          </div>
                        </Link>
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {[
            { href: "/portfolio", label: "Portfolio" },
            { href: "/pricing", label: "Pricing" },
            { href: "/partnerships", label: "Partnerships" },
            { href: "/contact", label: "Contact" },
          ].map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "rounded-full px-3 py-1.5 text-[13px] font-medium transition-colors",
                pathname === item.href ||
                  (item.href !== "/" && pathname.startsWith(item.href))
                  ? "bg-[#F7F8FC]/10 text-[#F7F8FC]"
                  : "text-[#98A4BE] hover:text-[#F7F8FC]"
              )}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        {/* Primary Ivory Pill CTA + Mobile Drawer Trigger */}
        <div className="flex items-center gap-2.5">
          <Link
            href="/audit"
            className="btn-ivory hidden items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold sm:inline-flex xl:px-4.5 xl:text-[13px]"
          >
            Get Free Website Audit
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>

          <button
            type="button"
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-drawer"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#F7F8FC]/14 bg-[#080D1C]/85 text-[#F7F8FC] transition-colors hover:border-[#38D9FF]/45 xl:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Tablet & Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            id="mobile-nav-drawer"
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.22 }}
            className="mx-auto mt-2.5 max-h-[calc(100dvh-5.5rem)] max-w-[1380px] overflow-y-auto rounded-3xl border border-[#F7F8FC]/14 bg-[#040710]/97 p-5 shadow-[0_32px_90px_rgba(0,0,0,0.96)] backdrop-blur-2xl xl:hidden"
          >
            <nav aria-label="Mobile Navigation" className="flex flex-col gap-1">
              {[
                { href: "/", label: "Home" },
                { href: "/founder", label: "Founder" },
                { href: "/about", label: "About" },
              ].map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-xl px-3.5 py-2.5 text-base font-medium text-[#F7F8FC] hover:bg-[#F7F8FC]/6"
                >
                  {link.label}
                </Link>
              ))}

              {/* Solutions Accordion */}
              <div>
                <button
                  type="button"
                  aria-expanded={mobileAccordion === "solutions"}
                  onClick={() =>
                    setMobileAccordion((prev) =>
                      prev === "solutions" ? null : "solutions"
                    )
                  }
                  className="flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-base font-medium text-[#F7F8FC] hover:bg-[#F7F8FC]/6"
                >
                  Solutions
                  <ChevronDown
                    className={cn(
                      "h-4 w-4 text-[#98A4BE] transition-transform",
                      mobileAccordion === "solutions" &&
                        "rotate-180 text-[#38D9FF]"
                    )}
                  />
                </button>
                {mobileAccordion === "solutions" && (
                  <div className="mt-1 ml-3 flex flex-col gap-1 border-l border-[#F7F8FC]/12 pl-3">
                    <Link
                      href="/solutions"
                      onClick={() => setMobileOpen(false)}
                      className="rounded-lg px-2.5 py-2 text-sm font-semibold text-[#38D9FF]"
                    >
                      Solutions Ecosystem →
                    </Link>
                    <Link
                      href="/services"
                      onClick={() => setMobileOpen(false)}
                      className="rounded-lg px-2.5 py-2 text-sm font-medium text-[#C5CEE0]"
                    >
                      All 10 Services →
                    </Link>
                    {servicesData.map((service) => (
                      <Link
                        key={service.slug}
                        href={`/services/${service.slug}`}
                        onClick={() => setMobileOpen(false)}
                        className="rounded-lg px-2.5 py-2 text-sm text-[#98A4BE] hover:text-[#F7F8FC]"
                      >
                        {service.title}
                      </Link>
                    ))}
                  </div>
                )}
              </div>

              {/* Industries Accordion */}
              <div>
                <button
                  type="button"
                  aria-expanded={mobileAccordion === "industries"}
                  onClick={() =>
                    setMobileAccordion((prev) =>
                      prev === "industries" ? null : "industries"
                    )
                  }
                  className="flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-base font-medium text-[#F7F8FC] hover:bg-[#F7F8FC]/6"
                >
                  Industries
                  <ChevronDown
                    className={cn(
                      "h-4 w-4 text-[#98A4BE] transition-transform",
                      mobileAccordion === "industries" &&
                        "rotate-180 text-[#38D9FF]"
                    )}
                  />
                </button>
                {mobileAccordion === "industries" && (
                  <div className="mt-1 ml-3 flex flex-col gap-1 border-l border-[#F7F8FC]/12 pl-3">
                    <Link
                      href="/industries"
                      onClick={() => setMobileOpen(false)}
                      className="rounded-lg px-2.5 py-2 text-sm font-semibold text-[#38D9FF]"
                    >
                      Explore All 12 Industries →
                    </Link>
                    {industriesData.map((industry) => (
                      <Link
                        key={industry.slug}
                        href={`/industries/${industry.slug}`}
                        onClick={() => setMobileOpen(false)}
                        className="rounded-lg px-2.5 py-2 text-sm text-[#98A4BE] hover:text-[#F7F8FC]"
                      >
                        {industry.name}
                      </Link>
                    ))}
                  </div>
                )}
              </div>

              {[
                { href: "/portfolio", label: "Portfolio" },
                { href: "/pricing", label: "Pricing" },
                { href: "/partnerships", label: "Partnerships" },
                { href: "/contact", label: "Contact" },
              ].map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-xl px-3.5 py-2.5 text-base font-medium text-[#F7F8FC] hover:bg-[#F7F8FC]/6"
                >
                  {link.label}
                </Link>
              ))}

              <div className="mt-3 border-t border-[#F7F8FC]/10 pt-4">
                <Link
                  href="/audit"
                  onClick={() => setMobileOpen(false)}
                  className="btn-ivory flex w-full items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-semibold"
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
