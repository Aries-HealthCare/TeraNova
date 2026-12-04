"use client";

import React, { useState } from "react";
import Image from "next/image";
import {
  Activity,
  ArrowRight,
  Calendar,
  CheckCircle2,
  Clock,
  MapPin,
  ShieldCheck,
  Sparkles,
  UserCheck,
} from "lucide-react";

const CONDITIONS = [
  {
    id: "knee",
    label: "Knee & ACL Rehab",
    duration: "60 min Initial Assessment",
    protocol: "Isokinetic strength testing, gait video analysis & progressive load programming.",
    outcomes: ["Return-to-sport clearance testing", "Post-surgical ACL & meniscus pathways", "Zero guesswork exercise portal"],
  },
  {
    id: "spine",
    label: "Spine & Posture",
    duration: "50 min Clinical Consult",
    protocol: "Segmental spinal mobility diagnostics, manual therapy & ergonomic strength conditioning.",
    outcomes: ["Lower back & sciatica decompression", "Desk-posture cervical relief", "Long-term core resilience plan"],
  },
  {
    id: "shoulder",
    label: "Shoulder & Rotator",
    duration: "50 min Joint Evaluation",
    protocol: "Scapular kinematics review, tendon load mapping & pain-free overhead restoration.",
    outcomes: ["Rotator cuff tendinopathy care", "Frozen shoulder mobilization", "Tennis, golf & swimming rehab"],
  },
  {
    id: "running",
    label: "Running Biomechanics",
    duration: "75 min Lab Analysis",
    protocol: "High-speed treadmill cadence capture, foot-strike telemetry & injury-proofing strength.",
    outcomes: ["Marathon & triathlon prep", "Shin splints & Achilles recovery", "Custom footwear & cadence report"],
  },
];

const SLOTS = ["Mon · 09:30", "Tue · 14:00", "Wed · 11:15", "Thu · 16:30", "Fri · 10:00"];

const SPECIALISTS = [
  { name: "Dr. Claire Bennett, DPT", role: "Lead Sports Physiotherapist", focus: "ACL & Athletic Return-to-Play" },
  { name: "Marcus Lindholm, MSc", role: "Senior Spinal & Manual Specialist", focus: "Chronic Back & Postural Care" },
  { name: "Priya Nair, BPT", role: "Running & Biomechanics Clinician", focus: "Endurance & Tendon Rehab" },
];

export function MotionPeakDemoSite() {
  const [activeCondition, setActiveCondition] = useState(CONDITIONS[0]);
  const [selectedSlot, setSelectedSlot] = useState(SLOTS[0]);
  const [patientName, setPatientName] = useState("");
  const [patientEmail, setPatientEmail] = useState("");
  const [booked, setBooked] = useState(false);

  function handleBook(e: React.FormEvent) {
    e.preventDefault();
    setBooked(true);
  }

  return (
    <div className="min-h-screen bg-[#F7F5F0] font-sans text-[#0F172A]">
      {/* Clinic Navbar */}
      <header className="sticky top-[49px] z-30 border-b border-[#E2DDD5] bg-[#F7F5F0]/92 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#0F172A] text-[#38BDF8]">
              <Activity className="h-5 w-5" />
            </span>
            <div>
              <div className="font-display text-base font-bold tracking-tight text-[#0F172A]">
                MotionPeak
              </div>
              <div className="font-mono text-[9px] tracking-[0.2em] text-[#64748B] uppercase">
                Physiotherapy &amp; Biomechanics
              </div>
            </div>
          </div>

          <nav className="hidden items-center gap-7 text-xs font-medium text-[#334155] md:flex">
            <a href="#mp-conditions" className="hover:text-[#0284C7]">Conditions</a>
            <a href="#mp-specialists" className="hover:text-[#0284C7]">Specialists</a>
            <a href="#mp-booking" className="hover:text-[#0284C7]">Appointments</a>
            <a
              href="#mp-booking"
              className="rounded-full bg-[#0F172A] px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#0284C7]"
            >
              Book Assessment
            </a>
          </nav>
        </div>
      </header>

      {/* Architectural Daylight Clinic Hero */}
      <section className="mx-auto max-w-6xl px-4 pt-12 pb-16 sm:px-6 lg:pt-16">
        <div className="grid items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#CBD5E1] bg-white px-3.5 py-1 text-[11px] font-semibold text-[#0284C7]">
              <Sparkles className="h-3.5 w-3.5" />
              Evidence-Based Sports &amp; Orthopaedic Care
            </span>
            <h1 className="mt-5 font-display text-4xl font-bold tracking-[-0.03em] text-[#0F172A] sm:text-5xl lg:leading-[1.06]">
              Precision Recovery.{" "}
              <span className="font-editorial font-normal italic text-[#0284C7]">
                Engineered Around Your Movement.
              </span>
            </h1>
            <p className="mt-4 max-w-lg text-base leading-relaxed text-[#475569]">
              Calm, architectural private physiotherapy combining clinical
              biomechanics, hands-on manual therapy and structured digital rehab
              tracking — with same-week initial assessments.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <a
                href="#mp-booking"
                className="inline-flex items-center gap-2 rounded-full bg-[#0F172A] px-7 py-3.5 text-sm font-semibold text-white shadow-lg transition-all hover:bg-[#0284C7]"
              >
                Book 60-Min Assessment
                <ArrowRight className="h-4 w-4" />
              </a>
              <a
                href="#mp-conditions"
                className="inline-flex items-center rounded-full border border-[#CBD5E1] bg-white px-6 py-3.5 text-sm font-semibold text-[#0F172A] hover:border-[#0284C7]"
              >
                Find Your Condition
              </a>
            </div>
            <div className="mt-8 grid grid-cols-3 gap-4 border-t border-[#E2DDD5] pt-6">
              <div>
                <div className="font-display text-xl font-bold text-[#0F172A]">Same Week</div>
                <div className="text-xs text-[#64748B]">Initial Consult Slots</div>
              </div>
              <div>
                <div className="font-display text-xl font-bold text-[#0F172A]">1-on-1</div>
                <div className="text-xs text-[#64748B]">Full 60-Min Sessions</div>
              </div>
              <div>
                <div className="font-display text-xl font-bold text-[#0F172A]">All Insurers</div>
                <div className="text-xs text-[#64748B]">Direct Receipt Ready</div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative overflow-hidden rounded-3xl border border-[#E2DDD5] bg-white p-2 shadow-2xl">
              <div className="relative aspect-[16/11] w-full overflow-hidden rounded-2xl">
                <Image
                  src="/images/portfolio/motionpeak-physiotherapy.jpg"
                  alt="MotionPeak Physiotherapy studio interior"
                  fill
                  priority
                  sizes="(max-width: 1024px) 96vw, 560px"
                  className="object-cover"
                />
              </div>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 px-3 pb-2 text-xs text-[#475569]">
                <span className="inline-flex items-center gap-1.5 font-medium text-[#0F172A]">
                  <MapPin className="h-3.5 w-3.5 text-[#0284C7]" />
                  Flagship Clinic Concept · Marylebone / Midtown UX
                </span>
                <span className="inline-flex items-center gap-1 text-[#0284C7] font-semibold">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  WCAG 2.1 AA Accessible
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Condition & Treatment Navigator */}
      <section id="mp-conditions" className="border-t border-[#E2DDD5] bg-white py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="max-w-2xl">
            <span className="font-mono text-xs font-semibold tracking-[0.2em] text-[#0284C7] uppercase">
              Interactive Symptom Navigator
            </span>
            <h2 className="mt-2 font-display text-3xl font-bold text-[#0F172A]">
              Select Where It Hurts to Preview Your Pathway
            </h2>
          </div>

          <div className="mt-7 flex flex-wrap gap-2">
            {CONDITIONS.map((cond) => {
              const active = cond.id === activeCondition.id;
              return (
                <button
                  key={cond.id}
                  type="button"
                  onClick={() => setActiveCondition(cond)}
                  className={`rounded-full px-5 py-2.5 text-xs font-semibold transition-all ${
                    active
                      ? "bg-[#0F172A] text-white shadow-md"
                      : "border border-[#CBD5E1] bg-[#F7F5F0] text-[#334155] hover:border-[#0284C7]"
                  }`}
                >
                  {cond.label}
                </button>
              );
            })}
          </div>

          <div className="mt-6 grid gap-6 rounded-3xl border border-[#E2DDD5] bg-[#F7F5F0] p-6 sm:p-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-[#0284C7]/12 px-3 py-1 font-mono text-[11px] font-semibold text-[#0284C7]">
                <Clock className="h-3.5 w-3.5" />
                {activeCondition.duration}
              </div>
              <h3 className="mt-3 font-display text-2xl font-bold text-[#0F172A]">
                {activeCondition.label} Pathway
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-[#475569]">
                {activeCondition.protocol}
              </p>
              <a
                href="#mp-booking"
                className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-[#0284C7] hover:underline"
              >
                Book {activeCondition.label} Assessment →
              </a>
            </div>
            <div className="rounded-2xl border border-[#E2DDD5] bg-white p-5 lg:col-span-5">
              <div className="font-mono text-[10px] font-semibold tracking-[0.18em] text-[#64748B] uppercase">
                Included in Your Recovery Plan
              </div>
              <ul className="mt-3 space-y-2.5">
                {activeCondition.outcomes.map((o) => (
                  <li key={o} className="flex items-start gap-2 text-xs text-[#1E293B]">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#0284C7]" />
                    <span>{o}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Clinical Specialists */}
      <section id="mp-specialists" className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="font-mono text-xs font-semibold tracking-[0.2em] text-[#0284C7] uppercase">
              Clinical Team Concept
            </span>
            <h2 className="mt-2 font-display text-3xl font-bold text-[#0F172A]">
              Senior Physiotherapists — Zero Junior Hand-Offs
            </h2>
          </div>
        </div>
        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {SPECIALISTS.map((doc) => (
            <div key={doc.name} className="rounded-2xl border border-[#E2DDD5] bg-white p-6 shadow-sm">
              <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#0F172A] text-[#38BDF8]">
                <UserCheck className="h-5 w-5" />
              </div>
              <h3 className="mt-4 font-display text-lg font-bold text-[#0F172A]">{doc.name}</h3>
              <div className="text-xs font-semibold text-[#0284C7]">{doc.role}</div>
              <p className="mt-2 text-xs text-[#64748B]">Focus: {doc.focus}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Interactive Online Appointment Booking Demo */}
      <section id="mp-booking" className="border-t border-[#E2DDD5] bg-[#0F172A] py-16 text-white">
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          <div className="text-center">
            <span className="font-mono text-xs font-semibold tracking-[0.22em] text-[#38BDF8] uppercase">
              Interactive Booking Demo
            </span>
            <h2 className="mt-2 font-display text-3xl font-bold">
              Reserve Your Initial Assessment in 30 Seconds
            </h2>
            <p className="mt-2 text-sm text-[#94A3B8]">
              Interactive showcase demonstrating instant slot selection and structured patient intake.
            </p>
          </div>

          <div className="mt-8 rounded-3xl border border-white/15 bg-white/5 p-6 backdrop-blur-md sm:p-8">
            {booked ? (
              <div className="py-6 text-center">
                <CheckCircle2 className="mx-auto h-12 w-12 text-[#38BDF8]" />
                <h3 className="mt-3 font-display text-2xl font-bold">
                  Demo Booking Confirmed!
                </h3>
                <p className="mt-2 text-sm text-[#CBD5E1]">
                  {patientName || "Patient"} — {activeCondition.label} reserved for{" "}
                  <strong className="text-white">{selectedSlot}</strong>. (Interactive showcase simulation.)
                </p>
                <button
                  type="button"
                  onClick={() => setBooked(false)}
                  className="mt-5 rounded-full border border-white/25 px-5 py-2 text-xs font-semibold text-white hover:bg-white/10"
                >
                  Try Another Slot
                </button>
              </div>
            ) : (
              <form onSubmit={handleBook} className="space-y-5">
                <div>
                  <label className="block font-mono text-[11px] uppercase tracking-[0.16em] text-[#38BDF8]">
                    1. Choose Available Time Slot ({activeCondition.label})
                  </label>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {SLOTS.map((slot) => (
                      <button
                        key={slot}
                        type="button"
                        onClick={() => setSelectedSlot(slot)}
                        className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition-all ${
                          selectedSlot === slot
                            ? "bg-[#38BDF8] text-[#0F172A]"
                            : "border border-white/15 bg-white/5 text-white hover:border-[#38BDF8]"
                        }`}
                      >
                        <Calendar className="h-3.5 w-3.5" />
                        {slot}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <input
                    type="text"
                    required
                    placeholder="Your Full Name"
                    value={patientName}
                    onChange={(e) => setPatientName(e.target.value)}
                    className="rounded-xl border border-white/15 bg-[#0B1120] px-4 py-3 text-sm text-white placeholder-[#94A3B8] focus:border-[#38BDF8] focus:outline-none"
                  />
                  <input
                    type="email"
                    required
                    placeholder="Email Address"
                    value={patientEmail}
                    onChange={(e) => setPatientEmail(e.target.value)}
                    className="rounded-xl border border-white/15 bg-[#0B1120] px-4 py-3 text-sm text-white placeholder-[#94A3B8] focus:border-[#38BDF8] focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  className="flex w-full items-center justify-center gap-2 rounded-full bg-[#38BDF8] px-6 py-3.5 text-sm font-bold text-[#0F172A] transition-all hover:brightness-110"
                >
                  Confirm Demo Appointment ({selectedSlot})
                  <ArrowRight className="h-4 w-4" />
                </button>
              </form>
            )}
          </div>
        </div>
      </section>

      <footer className="bg-[#090E1A] py-8 text-center text-xs text-[#94A3B8]">
        MotionPeak Physiotherapy — Original Interactive Website Concept Designed &amp; Engineered by TeraNova Infotech.
      </footer>
    </div>
  );
}
