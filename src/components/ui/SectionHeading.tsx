import React from "react";
import { cn } from "@/lib/utils";

interface SectionHeadingProps {
  eyebrow: string;
  title: React.ReactNode;
  description?: string;
  align?: "left" | "center";
  as?: "h1" | "h2";
  className?: string;
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "left",
  as = "h2",
  className,
}: SectionHeadingProps) {
  const HeadingTag = as;

  return (
    <div
      className={cn(
        "max-w-3xl",
        align === "center" && "mx-auto text-center",
        className
      )}
    >
      <div
        className={cn(
          "inline-flex items-center gap-2.5 rounded-full border border-[#F5F7FF]/12 bg-[#0B1224]/75 px-3.5 py-1.5 backdrop-blur-md",
          align === "center" && "justify-center"
        )}
      >
        <span className="h-1.5 w-1.5 rounded-full bg-[#00D9FF] shadow-[0_0_10px_#00D9FF]" />
        <span className="font-mono text-[11px] font-medium tracking-[0.22em] text-[#A4AEC4] uppercase">
          {eyebrow}
        </span>
      </div>

      <HeadingTag className="mt-5 font-display text-3xl font-semibold tracking-[-0.025em] text-[#F5F7FF] sm:text-4xl lg:text-[2.85rem] lg:leading-[1.12]">
        {title}
      </HeadingTag>

      {description && (
        <p className="mt-4 text-base leading-relaxed text-[#A4AEC4] sm:text-lg">
          {description}
        </p>
      )}
    </div>
  );
}
