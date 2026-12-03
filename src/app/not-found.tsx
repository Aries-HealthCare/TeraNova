import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <section className="bg-hero-cosmos flex min-h-[82vh] items-center justify-center px-4 pt-28 pb-20">
      <div className="glass-panel-elevated max-w-lg rounded-3xl p-8 text-center sm:p-10">
        <span className="font-mono text-xs tracking-[0.26em] text-[#00D9FF] uppercase">
          404 // Route Not Found
        </span>
        <h1 className="mt-4 font-display text-3xl font-semibold text-[#F5F7FF] sm:text-4xl">
          This page doesn&apos;t exist.
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[#A4AEC4]">
          The requested URL may have moved or been mistyped. Return to the
          TeraNova Infotech studio homepage or explore our capabilities.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#3478F6] to-[#7957FF] px-5 py-3 text-sm font-semibold text-[#F5F7FF]"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Home
          </Link>
          <Link
            href="/contact"
            className="inline-flex items-center rounded-xl border border-[#F5F7FF]/15 bg-[#0B1224] px-5 py-3 text-sm font-medium text-[#F5F7FF]"
          >
            Contact Studio
          </Link>
        </div>
      </div>
    </section>
  );
}
