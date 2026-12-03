import React from "react";
import { cn } from "@/lib/utils";

interface TeraNovaLogoProps {
  className?: string;
  showWordmark?: boolean;
  compact?: boolean;
}

/**
 * Adapted platinum-and-cool-accent vector rendition of the uploaded TeraNova Infotech
 * shield crest (TN monogram + orbital swoosh + metallic bevel), harmonized with
 * the electric-violet (#7957FF), cyber-blue (#3478F6) and luminous-cyan (#00D9FF) system.
 */
export function TeraNovaLogo({
  className,
  showWordmark = true,
  compact = false,
}: TeraNovaLogoProps) {
  const uid = React.useId().replace(/:/g, "");

  return (
    <span className={cn("inline-flex items-center gap-3 select-none", className)}>
      <svg
        width={compact ? 36 : 42}
        height={compact ? 38 : 44}
        viewBox="0 0 64 68"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0 drop-shadow-[0_0_14px_rgba(52,120,246,0.32)]"
      >
        <defs>
          <linearGradient
            id={`shieldRim-${uid}`}
            x1="6"
            y1="4"
            x2="58"
            y2="62"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#F5F7FF" />
            <stop offset="35%" stopColor="#A4AEC4" />
            <stop offset="68%" stopColor="#3478F6" />
            <stop offset="100%" stopColor="#00D9FF" />
          </linearGradient>
          <linearGradient
            id={`shieldFill-${uid}`}
            x1="32"
            y1="6"
            x2="32"
            y2="64"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#141E38" />
            <stop offset="55%" stopColor="#080E1E" />
            <stop offset="100%" stopColor="#05070D" />
          </linearGradient>
          <linearGradient
            id={`platinumLetter-${uid}`}
            x1="14"
            y1="20"
            x2="48"
            y2="48"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="48%" stopColor="#DCE4F8" />
            <stop offset="100%" stopColor="#8E9BB8" />
          </linearGradient>
          <linearGradient
            id={`orbitGlow-${uid}`}
            x1="10"
            y1="46"
            x2="54"
            y2="16"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#7957FF" />
            <stop offset="52%" stopColor="#3478F6" />
            <stop offset="100%" stopColor="#00D9FF" />
          </linearGradient>
          <radialGradient
            id={`starFlare-${uid}`}
            cx="0"
            cy="0"
            r="1"
            gradientUnits="userSpaceOnUse"
            gradientTransform="translate(45 19) rotate(45) scale(8)"
          >
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="45%" stopColor="#00D9FF" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#7957FF" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Outer metallic shield */}
        <path
          d="M32 3.5L56.5 13.5V31.5C56.5 47.6 45.8 59.5 32 64.5C18.2 59.5 7.5 47.6 7.5 31.5V13.5L32 3.5Z"
          fill={`url(#shieldFill-${uid})`}
          stroke={`url(#shieldRim-${uid})`}
          strokeWidth="2.4"
        />
        {/* Inner beveled hairline */}
        <path
          d="M32 7.2L52.8 15.8V31.4C52.8 45.2 43.7 55.6 32 60.2C20.3 55.6 11.2 45.2 11.2 31.4V15.8L32 7.2Z"
          stroke="rgba(245,247,255,0.16)"
          strokeWidth="1"
        />

        {/* Subtle luminous central accent pillar */}
        <path
          d="M30 33.5L34.5 38V51.5L30 55V33.5Z"
          fill={`url(#orbitGlow-${uid})`}
          fillOpacity="0.88"
        />

        {/* Stylized metallic T + N monogram */}
        <path
          d="M14.5 23H35.5L31.5 28H26.5V48.5L21 43.2V28H14.5V23Z"
          fill={`url(#platinumLetter-${uid})`}
        />
        <path
          d="M30.5 28.5H35.8L44.2 39.2V25H49.4V48.5L44.1 48.5L35.7 37.6V48.5H30.5V28.5Z"
          fill={`url(#platinumLetter-${uid})`}
        />

        {/* Orbital swoosh matching the original shield crest */}
        <path
          d="M16 44.5C11.8 40.2 19.8 31.4 33.8 25.1C44.8 20.1 52.8 18.4 51.6 23.6C50.7 27.6 45.2 32.5 38.8 36.2"
          stroke={`url(#orbitGlow-${uid})`}
          strokeWidth="2.2"
          strokeLinecap="round"
        />

        {/* Luminous orbital star flare */}
        <circle cx="45" cy="19" r="6.5" fill={`url(#starFlare-${uid})`} />
        <circle cx="45" cy="19" r="1.8" fill="#FFFFFF" />
      </svg>

      {showWordmark && (
        <span className="flex flex-col leading-none">
          <span className="font-display text-[15px] sm:text-[17px] font-semibold tracking-[0.18em] text-[#F5F7FF]">
            TERA<span className="text-gradient-brand">NOVA</span>
          </span>
          <span className="mt-1 font-mono text-[9px] sm:text-[10px] tracking-[0.34em] text-[#A4AEC4] uppercase">
            Infotech
          </span>
        </span>
      )}
    </span>
  );
}
