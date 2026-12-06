import React from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";

interface TeraNovaLogoProps {
  className?: string;
  showWordmark?: boolean;
  compact?: boolean;
}

/**
 * Official TeraNova Infotech brand mark using the exact supplied high-resolution
 * metallic silver & gold TN shield asset and official silver-to-gold wordmark.
 */
export function TeraNovaLogo({
  className,
  showWordmark = true,
  compact = false,
}: TeraNovaLogoProps) {
  const iconPx = compact ? 36 : 44;

  return (
    <span
      className={cn(
        "inline-flex min-w-0 items-center gap-2 select-none sm:gap-2.5",
        className
      )}
    >
      <Image
        src="/images/brand/tn-shield-mark.png"
        alt=""
        width={iconPx}
        height={iconPx}
        unoptimized
        priority
        aria-hidden="true"
        className={cn(
          "shrink-0 object-contain drop-shadow-[0_0_16px_rgba(212,175,55,0.48)]",
          compact
            ? "h-7 w-7 min-[360px]:h-8 min-[360px]:w-8 sm:h-9 sm:w-9"
            : "h-9 w-9 sm:h-11 sm:w-11"
        )}
      />

      {showWordmark && (
        <span className="flex min-w-0 flex-col leading-none">
          <Image
            src="/images/brand/teranova-wordmark.png"
            alt="TeraNova Infotech"
            width={compact ? 116 : 138}
            height={compact ? 22 : 26}
            unoptimized
            priority
            className="h-auto w-[88px] object-contain min-[360px]:w-[106px] sm:w-[132px]"
          />
        </span>
      )}
    </span>
  );
}
