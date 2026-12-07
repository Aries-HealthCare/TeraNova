"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowRight,
  ArrowUpRight,
  Briefcase,
  ChevronDown,
  Compass,
  Cpu,
  Layers,
  Menu,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import { TeraNovaLogo } from "@/components/brand/TeraNovaLogo";
import { CountrySelector } from "@/components/pricing/CountrySelector";
import { servicesData } from "@/data/services";
import { industriesData } from "@/data/industries";
import { portfolioProjects } from "@/data/portfolio";
import { cn } from "@/lib/utils";

type OpenDropdown = "services" | "solutions" | "industries" | null;

const businessSolutionsMenu = [
  {
    title: "Lead Generation Websites",
    summary: "Conversion-engineered landing architectures & audit funnels",
    href: "/solutions#business-outcomes",
  },
  {
    title: "CRM & Pipeline Systems",
    summary: "Structured enquiry capture, routing & client portals",
    href: "/solutions#business-outcomes",
  },
  {
    title: "Appointment & Booking Flows",
    summary: "Multi-step scheduling for clinics, real estate & hospitality",
    href: "/solutions#business-outcomes",
  },
  {
    title: "AI Customer Support & Triage",
    summary: "Intelligent assistants & knowledge-grounded workflows",
    href: "/solutions#business-outcomes",
  },
  {
    title: "Business Process Automation",
    summary: "Automated quoting, onboarding & internal notifications",
    href: "/solutions#business-outcomes",
  },
  {
    title: "E-commerce & Operations",
    summary: "Headless storefronts, checkout flows & order automation",
    href: "/solutions#business-outcomes",
  },
  {
    title: "Analytics & Internal Dashboards",
    summary: "Executive telemetry, KPI reporting & role-based tools",
    href: "/solutions#business-outcomes",
  },
  {
    title: "Digital Transformation",
    summary: "Legacy site modernization into Next.js & 3D platforms",
    href: "/solutions#business-outcomes",
  },
];

export function Navbar() {
  const pathname = usePathname();
  const [openDropdown, setOpenDropdown] = useState<OpenDropdown>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileAccordion, setMobileAccordion] = useState<OpenDropdown>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [scrolled, setScrolled] = useState(false);
  const navRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpenDropdown(null);
        setMobileOpen(false);
        setSearchOpen(false);
      }
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setSearchOpen((prev) => !prev);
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
    document.body.style.overflow = mobileOpen || searchOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen, searchOpen]);

  const searchItems = useMemo(() => {
    const base = [
      { label: "Home — The Digital Frontier", href: "/", group: "Pages" },
      { label: "About Us & Founder (Akshay Patel)", href: "/about", group: "Pages" },
      { label: "Founder Story — Akshay Patel", href: "/about#founder", group: "About Us" },
      { label: "Services — What We Develop", href: "/services", group: "Pages" },
      { label: "Solutions — Business Problems We Solve", href: "/solutions", group: "Pages" },
      { label: "Industries — 12 Sectors Served", href: "/industries", group: "Pages" },
      { label: "Portfolio — Digital Exhibition", href: "/portfolio", group: "Pages" },
      { label: "International Markets Directory", href: "/markets", group: "Markets" },
      { label: "Insights — Pricing & Engineering Guides", href: "/insights", group: "Resources" },
      { label: "Free Tools — Cost Estimator & SEO Checklist", href: "/tools", group: "Resources" },
      { label: "Pricing & Packages", href: "/pricing", group: "Pages" },
      { label: "Partnership — White-Label Collaboration", href: "/partnership", group: "Pages" },
      { label: "Free Website Audit", href: "/audit", group: "Pages" },
      { label: "Contact & Project Enquiry", href: "/contact", group: "Pages" },
      ...servicesData.map((s) => ({
        label: s.title,
        href: `/services/${s.slug}`,
        group: "Services",
      })),
      ...industriesData.map((i) => ({
        label: i.name,
        href: `/industries/${i.slug}`,
        group: "Industries",
      })),
      ...portfolioProjects.map((p) => ({
        label: `${p.name} (Original Concept)`,
        href: `/portfolio/${p.slug}`,
        group: "Portfolio",
      })),
    ];
    const q = searchQuery.trim().toLowerCase();
    if (!q) return base.slice(0, 10);
    return base
      .filter(
        (item) =>
          item.label.toLowerCase().includes(q) ||
          item.group.toLowerCase().includes(q)
      )
      .slice(0, 10);
  }, [searchQuery]);

  const isServicesActive = pathname.startsWith("/services");
  const isSolutionsActive = pathname.startsWith("/solutions");
  const isPartnershipActive =
    pathname === "/partnership" || pathname === "/partnerships";

  const navLinkClass = (active: boolean) =>
    cn(
      "relative whitespace-nowrap px-2.5 py-2 text-[13px] font-medium transition-colors",
      active ? "text-[#FFD36A]" : "text-[#D8DEE8]/90 hover:text-[#F5F7FF]"
    );

  const activeUnderline = (
    <span
      aria-hidden="true"
      className="absolute inset-x-2 -bottom-0.5 h-[2px] rounded-full bg-gradient-to-r from-[#D4AF37] via-[#FFD36A] to-[#00D9FF] shadow-[0_0_14px_rgba(255,211,106,0.92)]"
    />
  );

  if (pathname?.endsWith("/live") || pathname?.startsWith("/admin")) {
    return null;
  }

  return (
    <>
      <header ref={navRef} className="fixed inset-x-0 top-0 z-50">
        <div
          className={cn(
            "nav-glass transition-all duration-300",
            scrolled
              ? "bg-[#05070D]/92 py-2 shadow-[0_20px_50px_-18px_rgba(0,0,0,0.96)]"
              : "bg-[#05070D]/68 py-3"
          )}
        >
          <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-1.5 px-3 sm:gap-3 sm:px-6 lg:px-8">
            {/* Official Metallic Silver & Gold TN Shield Logo */}
            <Link
              href="/"
              aria-label="TeraNova Infotech Home"
              className="relative z-10 flex min-w-0 shrink items-center"
            >
              <TeraNovaLogo compact />
            </Link>

            {/* Primary Navigation (Section 10 exact structure) */}
            <nav
              aria-label="Primary"
              className="hidden items-center gap-0.5 xl:flex"
            >
              <Link
                href="/"
                aria-current={pathname === "/" ? "page" : undefined}
                className={navLinkClass(pathname === "/")}
              >
                Home
                {pathname === "/" && activeUnderline}
              </Link>

              <Link
                href="/about"
                aria-current={pathname === "/about" ? "page" : undefined}
                className={navLinkClass(pathname === "/about")}
              >
                About Us
                {pathname === "/about" && activeUnderline}
              </Link>

              {/* Services Mega Menu (What We Develop) */}
              <div className="relative">
                <button
                  type="button"
                  aria-expanded={openDropdown === "services"}
                  aria-controls="nav-services-menu"
                  onClick={() =>
                    setOpenDropdown((prev) =>
                      prev === "services" ? null : "services"
                    )
                  }
                  className={cn(
                    navLinkClass(openDropdown === "services" || isServicesActive),
                    "inline-flex items-center gap-1"
                  )}
                >
                  Services
                  <ChevronDown
                    aria-hidden="true"
                    className={cn(
                      "h-3.5 w-3.5 transition-transform duration-200",
                      openDropdown === "services" && "rotate-180 text-[#FFD36A]"
                    )}
                  />
                  {isServicesActive && activeUnderline}
                </button>

                <AnimatePresence>
                  {openDropdown === "services" && (
                    <div className="absolute left-1/2 top-full z-[60] pt-3.5 -translate-x-1/2">
                      <motion.div
                        id="nav-services-menu"
                        initial={{ opacity: 0, y: 12, scale: 0.985 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 8, scale: 0.985 }}
                        transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                        className="gold-hero-panel w-[760px] max-w-[calc(100vw-2rem)] overflow-hidden rounded-3xl bg-[#060A18]/96 p-5"
                      >
                      <div className="grid grid-cols-12 gap-5">
                        <div className="col-span-4 flex flex-col justify-between rounded-2xl border border-[#D4AF37]/30 bg-[#05070D]/92 p-5">
                          <div>
                            <div className="gold-icon-tile inline-flex h-9 w-9 items-center justify-center rounded-xl text-[#FFD36A]">
                              <Cpu className="h-4 w-4" />
                            </div>
                            <span className="mt-4 block font-mono text-[10px] tracking-[0.22em] text-[#F5D58A] uppercase">
                              What We Develop
                            </span>
                            <h3 className="mt-1.5 font-display text-lg font-semibold text-[#F5F7FF]">
                              Engineering Services
                            </h3>
                            <p className="mt-2 text-xs leading-relaxed text-[#D8DEE8]/80">
                              Ten specialized engineering capabilities across
                              websites, 3D WebGL, full-stack software, mobile
                              apps and AI systems.
                            </p>
                          </div>

                          <Link
                            href="/services"
                            onClick={() => setOpenDropdown(null)}
                            className="btn-teranova-gradient mt-5 inline-flex items-center justify-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold"
                          >
                            All 10 Services
                            <ArrowUpRight className="h-3.5 w-3.5" />
                          </Link>
                        </div>

                        <div className="col-span-8 grid grid-cols-2 gap-1.5">
                          {servicesData.map((service) => (
                            <Link
                              key={service.slug}
                              href={`/services/${service.slug}`}
                              onClick={() => setOpenDropdown(null)}
                              className="group flex items-start gap-2.5 rounded-xl p-2.5 transition-colors hover:bg-[#D4AF37]/12"
                            >
                              <span className="mt-0.5 font-mono text-[10px] text-[#FFD36A]">
                                {service.number}
                              </span>
                              <div>
                                <div className="text-[13px] font-medium text-[#F5F7FF] transition-colors group-hover:text-[#00D9FF]">
                                  {service.shortTitle}
                                </div>
                                <p className="mt-0.5 line-clamp-1 text-[11px] text-[#D8DEE8]/70">
                                  {service.summary}
                                </p>
                              </div>
                            </Link>
                          ))}
                        </div>
                      </div>
                      </motion.div>
                    </div>
                  )}
                </AnimatePresence>
              </div>

              {/* Solutions Mega Menu (Business Problems We Solve) */}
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
                    navLinkClass(openDropdown === "solutions" || isSolutionsActive),
                    "inline-flex items-center gap-1"
                  )}
                >
                  Solutions
                  <ChevronDown
                    aria-hidden="true"
                    className={cn(
                      "h-3.5 w-3.5 transition-transform duration-200",
                      openDropdown === "solutions" && "rotate-180 text-[#FFD36A]"
                    )}
                  />
                  {isSolutionsActive && activeUnderline}
                </button>

                <AnimatePresence>
                  {openDropdown === "solutions" && (
                    <div className="absolute left-1/2 top-full z-[60] pt-3.5 -translate-x-1/2">
                      <motion.div
                        id="nav-solutions-menu"
                        initial={{ opacity: 0, y: 12, scale: 0.985 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 8, scale: 0.985 }}
                        transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                        className="gold-hero-panel w-[740px] max-w-[calc(100vw-2rem)] overflow-hidden rounded-3xl bg-[#060A18]/96 p-5"
                      >
                      <div className="grid grid-cols-12 gap-5">
                        <div className="col-span-4 flex flex-col justify-between rounded-2xl border border-[#D4AF37]/30 bg-[#05070D]/92 p-5">
                          <div>
                            <div className="gold-icon-tile inline-flex h-9 w-9 items-center justify-center rounded-xl text-[#00D9FF]">
                              <Sparkles className="h-4 w-4" />
                            </div>
                            <span className="mt-4 block font-mono text-[10px] tracking-[0.22em] text-[#F5D58A] uppercase">
                              Business Outcomes
                            </span>
                            <h3 className="mt-1.5 font-display text-lg font-semibold text-[#F5F7FF]">
                              Intelligent Solutions
                            </h3>
                            <p className="mt-2 text-xs leading-relaxed text-[#D8DEE8]/80">
                              Connected digital ecosystems engineered to solve
                              lead capture, booking, automation and operational
                              scale challenges.
                            </p>
                          </div>

                          <Link
                            href="/solutions"
                            onClick={() => setOpenDropdown(null)}
                            className="btn-teranova-gradient mt-5 inline-flex items-center justify-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold"
                          >
                            Explore Solutions
                            <ArrowUpRight className="h-3.5 w-3.5" />
                          </Link>
                        </div>

                        <div className="col-span-8 grid grid-cols-2 gap-1.5">
                          {businessSolutionsMenu.map((item) => (
                            <Link
                              key={item.title}
                              href={item.href}
                              onClick={() => setOpenDropdown(null)}
                              className="group flex items-start gap-2.5 rounded-xl p-2.5 transition-colors hover:bg-[#D4AF37]/12"
                            >
                              <Layers className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#FFD36A]" />
                              <div>
                                <div className="text-[13px] font-medium text-[#F5F7FF] transition-colors group-hover:text-[#00D9FF]">
                                  {item.title}
                                </div>
                                <p className="mt-0.5 line-clamp-1 text-[11px] text-[#D8DEE8]/70">
                                  {item.summary}
                                </p>
                              </div>
                            </Link>
                          ))}
                        </div>
                      </div>
                      </motion.div>
                    </div>
                  )}
                </AnimatePresence>
              </div>

              {/* Industries Mega Menu */}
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
                    navLinkClass(
                      openDropdown === "industries" ||
                        pathname.startsWith("/industries")
                    ),
                    "inline-flex items-center gap-1"
                  )}
                >
                  Industries
                  <ChevronDown
                    aria-hidden="true"
                    className={cn(
                      "h-3.5 w-3.5 transition-transform duration-200",
                      openDropdown === "industries" && "rotate-180 text-[#FFD36A]"
                    )}
                  />
                  {pathname.startsWith("/industries") && activeUnderline}
                </button>

                <AnimatePresence>
                  {openDropdown === "industries" && (
                    <div className="absolute left-1/2 top-full z-[60] pt-3.5 -translate-x-1/2">
                      <motion.div
                        id="nav-industries-menu"
                        initial={{ opacity: 0, y: 12, scale: 0.985 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 8, scale: 0.985 }}
                        transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                        className="gold-hero-panel w-[740px] max-w-[calc(100vw-2rem)] overflow-hidden rounded-3xl bg-[#060A18]/96 p-5"
                      >
                      <div className="grid grid-cols-12 gap-5">
                        <div className="col-span-4 flex flex-col justify-between rounded-2xl border border-[#D4AF37]/30 bg-[#05070D]/92 p-5">
                          <div>
                            <div className="gold-icon-tile inline-flex h-9 w-9 items-center justify-center rounded-xl text-[#FFD36A]">
                              <Compass className="h-4 w-4" />
                            </div>
                            <span className="mt-4 block font-mono text-[10px] tracking-[0.22em] text-[#F5D58A] uppercase">
                              Global Sectors
                            </span>
                            <h3 className="mt-1.5 font-display text-lg font-semibold text-[#F5F7FF]">
                              12 Industries Served
                            </h3>
                            <p className="mt-2 text-xs leading-relaxed text-[#D8DEE8]/80">
                              Tailored conversion flows, visual trust systems
                              and automation blueprints for twelve commercial
                              sectors.
                            </p>
                          </div>

                          <Link
                            href="/industries"
                            onClick={() => setOpenDropdown(null)}
                            className="btn-teranova-gradient mt-5 inline-flex items-center justify-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold"
                          >
                            All 12 Industries
                            <ArrowUpRight className="h-3.5 w-3.5" />
                          </Link>
                        </div>

                        <div className="col-span-8 grid grid-cols-3 gap-1.5">
                          {industriesData.map((industry) => (
                            <Link
                              key={industry.slug}
                              href={`/industries/${industry.slug}`}
                              onClick={() => setOpenDropdown(null)}
                              className="group rounded-xl px-3 py-2.5 transition-colors hover:bg-[#D4AF37]/12"
                            >
                              <div className="text-[13px] font-medium text-[#F5F7FF] group-hover:text-[#00D9FF]">
                                {industry.shortName}
                              </div>
                              <div className="mt-0.5 truncate text-[10px] text-[#D8DEE8]/70">
                                {industry.category}
                              </div>
                            </Link>
                          ))}
                        </div>
                      </div>
                      </motion.div>
                    </div>
                  )}
                </AnimatePresence>
              </div>

              <Link
                href="/portfolio"
                aria-current={pathname.startsWith("/portfolio") ? "page" : undefined}
                className={navLinkClass(pathname.startsWith("/portfolio"))}
              >
                Portfolio
                {pathname.startsWith("/portfolio") && activeUnderline}
              </Link>
              <Link
                href="/pricing"
                aria-current={pathname === "/pricing" ? "page" : undefined}
                className={navLinkClass(pathname === "/pricing")}
              >
                Pricing
                {pathname === "/pricing" && activeUnderline}
              </Link>
              <Link
                href="/partnership"
                aria-current={isPartnershipActive ? "page" : undefined}
                className={navLinkClass(isPartnershipActive)}
              >
                Partnership
                {isPartnershipActive && activeUnderline}
              </Link>
              <Link
                href="/insights"
                aria-current={pathname.startsWith("/insights") ? "page" : undefined}
                className={navLinkClass(pathname.startsWith("/insights"))}
              >
                Insights
                {pathname.startsWith("/insights") && activeUnderline}
              </Link>
              <Link
                href="/tools"
                aria-current={pathname.startsWith("/tools") ? "page" : undefined}
                className={navLinkClass(pathname.startsWith("/tools"))}
              >
                Tools
                {pathname.startsWith("/tools") && activeUnderline}
              </Link>
              <Link
                href="/contact"
                aria-current={pathname === "/contact" ? "page" : undefined}
                className={navLinkClass(pathname === "/contact")}
              >
                Contact
                {pathname === "/contact" && activeUnderline}
              </Link>
            </nav>

            {/* Right Country Selector + Search Circle + High-Visibility Get Free Audit Pill CTA */}
            <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
              <CountrySelector variant="navbar" />

              <button
                type="button"
                aria-label="Quick search across services, solutions, industries and portfolio"
                onClick={() => setSearchOpen(true)}
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#D4AF37]/55 bg-[#081326]/90 text-[#FFD36A] shadow-[0_0_18px_-4px_rgba(212,175,55,0.5)] transition-all hover:border-[#F5D58A] hover:text-white sm:h-9 sm:w-9"
              >
                <Search aria-hidden="true" className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              </button>

              <Link
                href="/free-demo"
                aria-current={pathname === "/free-demo" ? "page" : undefined}
                className="btn-teranova-gradient hidden items-center gap-1.5 whitespace-nowrap rounded-full px-4 py-2 text-[13px] font-semibold sm:inline-flex"
              >
                Get Free Demo
                <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
              </Link>

              <button
                type="button"
                aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
                aria-expanded={mobileOpen}
                aria-controls="mobile-nav-drawer"
                onClick={() => setMobileOpen((prev) => !prev)}
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#D4AF37]/50 bg-[#081326]/92 text-[#F5F7FF] sm:h-10 sm:w-10 xl:hidden"
              >
                {mobileOpen ? (
                  <X aria-hidden="true" className="h-5 w-5" />
                ) : (
                  <Menu aria-hidden="true" className="h-5 w-5" />
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Premium Mobile Navigation Drawer */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              id="mobile-nav-drawer"
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.22 }}
              className="mx-3 mt-2.5 max-h-[calc(100dvh-5.5rem)] overflow-y-auto rounded-3xl border border-[#D4AF37]/45 bg-[#05070D]/97 p-5 shadow-[0_32px_90px_rgba(0,0,0,0.96)] backdrop-blur-2xl xl:hidden"
            >
              <nav aria-label="Mobile" className="flex flex-col gap-1">
                <Link
                  href="/"
                  aria-current={pathname === "/" ? "page" : undefined}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-xl px-3.5 py-2.5 text-base font-medium text-[#F5F7FF] hover:bg-[#D4AF37]/12"
                >
                  Home
                </Link>
                <Link
                  href="/about"
                  aria-current={pathname === "/about" ? "page" : undefined}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-xl px-3.5 py-2.5 text-base font-medium text-[#F5F7FF] hover:bg-[#D4AF37]/12"
                >
                  About Us &amp; Founder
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
                    className="flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-base font-medium text-[#F5F7FF] hover:bg-[#D4AF37]/12"
                  >
                    Services
                    <ChevronDown
                      aria-hidden="true"
                      className={cn(
                        "h-4 w-4 text-[#FFD36A] transition-transform",
                        mobileAccordion === "services" && "rotate-180"
                      )}
                    />
                  </button>
                  {mobileAccordion === "services" && (
                    <div className="mt-1 ml-3 flex flex-col gap-1 border-l border-[#D4AF37]/30 pl-3">
                      <Link
                        href="/services"
                        onClick={() => setMobileOpen(false)}
                        className="rounded-lg px-2.5 py-2 text-sm font-semibold text-[#FFD36A]"
                      >
                        All 10 Engineering Services →
                      </Link>
                      {servicesData.map((s) => (
                        <Link
                          key={s.slug}
                          href={`/services/${s.slug}`}
                          onClick={() => setMobileOpen(false)}
                          className="rounded-lg px-2.5 py-2 text-sm text-[#D8DEE8]/85 hover:text-white"
                        >
                          {s.title}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>

                {/* Mobile Solutions Accordion */}
                <div>
                  <button
                    type="button"
                    aria-expanded={mobileAccordion === "solutions"}
                    onClick={() =>
                      setMobileAccordion((prev) =>
                        prev === "solutions" ? null : "solutions"
                      )
                    }
                    className="flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-base font-medium text-[#F5F7FF] hover:bg-[#D4AF37]/12"
                  >
                    Solutions
                    <ChevronDown
                      aria-hidden="true"
                      className={cn(
                        "h-4 w-4 text-[#FFD36A] transition-transform",
                        mobileAccordion === "solutions" && "rotate-180"
                      )}
                    />
                  </button>
                  {mobileAccordion === "solutions" && (
                    <div className="mt-1 ml-3 flex flex-col gap-1 border-l border-[#D4AF37]/30 pl-3">
                      <Link
                        href="/solutions"
                        onClick={() => setMobileOpen(false)}
                        className="rounded-lg px-2.5 py-2 text-sm font-semibold text-[#FFD36A]"
                      >
                        Business Solutions Ecosystem →
                      </Link>
                      {businessSolutionsMenu.map((item) => (
                        <Link
                          key={item.title}
                          href={item.href}
                          onClick={() => setMobileOpen(false)}
                          className="rounded-lg px-2.5 py-2 text-sm text-[#D8DEE8]/85 hover:text-white"
                        >
                          {item.title}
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
                    className="flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-base font-medium text-[#F5F7FF] hover:bg-[#D4AF37]/12"
                  >
                    Industries
                    <ChevronDown
                      aria-hidden="true"
                      className={cn(
                        "h-4 w-4 text-[#FFD36A] transition-transform",
                        mobileAccordion === "industries" && "rotate-180"
                      )}
                    />
                  </button>
                  {mobileAccordion === "industries" && (
                    <div className="mt-1 ml-3 flex flex-col gap-1 border-l border-[#D4AF37]/30 pl-3">
                      <Link
                        href="/industries"
                        onClick={() => setMobileOpen(false)}
                        className="rounded-lg px-2.5 py-2 text-sm font-semibold text-[#FFD36A]"
                      >
                        All 12 Industries →
                      </Link>
                      {industriesData.map((i) => (
                        <Link
                          key={i.slug}
                          href={`/industries/${i.slug}`}
                          onClick={() => setMobileOpen(false)}
                          className="rounded-lg px-2.5 py-2 text-sm text-[#D8DEE8]/85 hover:text-white"
                        >
                          {i.name}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>

                {[
                  { href: "/portfolio", label: "Portfolio" },
                  { href: "/markets", label: "Global Markets" },
                  { href: "/insights", label: "Insights & Guides" },
                  { href: "/tools", label: "Free Cost & SEO Tools" },
                  { href: "/pricing", label: "Pricing" },
                  { href: "/partnership", label: "Partnership" },
                  { href: "/contact", label: "Contact" },
                ].map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    aria-current={pathname === link.href ? "page" : undefined}
                    onClick={() => setMobileOpen(false)}
                    className="rounded-xl px-3.5 py-2.5 text-base font-medium text-[#F5F7FF] hover:bg-[#D4AF37]/12"
                  >
                    {link.label}
                  </Link>
                ))}

                <div className="mt-3 space-y-3 border-t border-[#D4AF37]/25 pt-4">
                  <CountrySelector variant="mobile" />
                  <Link
                    href="/free-demo"
                    onClick={() => setMobileOpen(false)}
                    className="btn-teranova-gradient flex w-full items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-semibold"
                  >
                    Get My Free Personalised Demo
                    <ArrowRight aria-hidden="true" className="h-4 w-4" />
                  </Link>
                </div>
              </nav>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Semantic <search> Quick-Jump Dialog */}
      <AnimatePresence>
        {searchOpen && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Quick site search"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[70] flex items-start justify-center bg-[#05070D]/88 px-4 pt-24 backdrop-blur-md"
            onClick={() => setSearchOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, y: -12, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.97 }}
              onClick={(e) => e.stopPropagation()}
              className="gold-hero-panel w-full max-w-xl overflow-hidden rounded-3xl p-5"
            >
              <search>
                <div className="flex items-center gap-3 border-b border-[#D4AF37]/25 pb-3.5">
                  <Search aria-hidden="true" className="h-4 w-4 text-[#FFD36A]" />
                  <label htmlFor="teranova-quick-search" className="sr-only">
                    Search TeraNova pages, services, solutions and industries
                  </label>
                  <input
                    id="teranova-quick-search"
                    name="q"
                    type="search"
                    autoFocus
                    autoCorrect="off"
                    autoCapitalize="none"
                    spellCheck={false}
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Jump to a service, solution, industry, portfolio concept, or page..."
                    className="w-full bg-transparent text-base text-[#F5F7FF] placeholder-[#D8DEE8]/55 focus:outline-none sm:text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => setSearchOpen(false)}
                    aria-label="Close quick search"
                    className="rounded-lg p-1.5 text-[#D8DEE8] hover:text-white"
                  >
                    <X aria-hidden="true" className="h-4 w-4" />
                  </button>
                </div>
              </search>

              <div className="mt-3 max-h-[56vh] space-y-1 overflow-y-auto">
                {searchItems.length === 0 ? (
                  <p className="py-6 text-center text-xs text-[#D8DEE8]/70">
                    No matching routes found.
                  </p>
                ) : (
                  searchItems.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => {
                        setSearchOpen(false);
                        setSearchQuery("");
                      }}
                      className="flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm text-[#F5F7FF] transition-colors hover:bg-[#D4AF37]/15"
                    >
                      <span className="flex items-center gap-2">
                        <Briefcase aria-hidden="true" className="h-3.5 w-3.5 text-[#F5D58A]/70" />
                        {item.label}
                      </span>
                      <span className="font-mono text-[10px] tracking-[0.16em] text-[#FFD36A] uppercase">
                        {item.group}
                      </span>
                    </Link>
                  ))
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
