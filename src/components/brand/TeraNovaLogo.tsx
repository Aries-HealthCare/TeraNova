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
    <span className={cn("inline-flex items-center gap-2.5 select-none", className)}>
      <Image
        src="/images/brand/tn-shield-mark.png"
        alt=""
        width={iconPx}
        height={iconPx}
        unoptimized
        priority
        aria-hidden="true"
        className="shrink-0 object-contain drop-shadow-[0_0_16px_rgba(212,175,55,0.48)]"
      />

      {showWordmark && (
        <span className="flex flex-col leading-none">
          <Image
            src="/images/brand/teranova-wordmark.png"
            alt="TeraNova Infotech"
            width={compact ? 116 : 138}
            height={compact ? 22 : 26}
            unoptimized
            priority
            className="h-auto w-[114px] object-contain sm:w-[132px]"
          />
        </span>
      )}
    </span>
  );
}
