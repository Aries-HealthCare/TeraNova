"use client";

import React from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";

interface CinematicStageProps {
  desktopImage: string;
  mobileImage?: string;
  imageAlt: string;
  priority?: boolean;
  overlayClassName?: string;
  imageClassName?: string;
  className?: string;
  children: React.ReactNode;
  sceneSlot?: React.ReactNode;
  id?: string;
}

/**
 * Separates photorealistic cinematic background artwork (with dedicated desktop & mobile plates)
 * cleanly from accessible HTML/React typography, buttons, cards and interactive controls.
 */
export function CinematicStage({
  desktopImage,
  mobileImage,
  imageAlt,
  priority = false,
  overlayClassName,
  imageClassName,
  className,
  children,
  sceneSlot,
  id,
}: CinematicStageProps) {
  return (
    <section
      id={id}
      className={cn(
        "relative overflow-hidden bg-[#03050A]",
        className
      )}
    >
      {/* Background Art Layer — completely separated from interactive DOM */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0">
        {mobileImage ? (
          <>
            <Image
              src={desktopImage}
              alt={imageAlt}
              fill
              priority={priority}
              sizes="100vw"
              className={cn(
                "hidden object-cover object-center md:block",
                imageClassName
              )}
            />
            <Image
              src={mobileImage}
              alt={imageAlt}
              fill
              priority={priority}
              sizes="100vw"
              className={cn(
                "block object-cover object-center md:hidden",
                imageClassName
              )}
            />
          </>
        ) : (
          <Image
            src={desktopImage}
            alt={imageAlt}
            fill
            priority={priority}
            sizes="100vw"
            className={cn("object-cover object-center", imageClassName)}
          />
        )}

        {/* Atmospheric cinematic readability veil */}
        <div
          className={cn(
            "absolute inset-0 bg-gradient-to-b from-[#03050A]/78 via-[#03050A]/52 to-[#03050A]",
            overlayClassName
          )}
        />
      </div>

      {/* Optional Interactive Real-Time 3D WebGL Layer */}
      {sceneSlot && (
        <div className="pointer-events-none absolute inset-0 z-[1]">
          {sceneSlot}
        </div>
      )}

      {/* Accessible Foreground HTML & React Layer */}
      <div className="relative z-10">{children}</div>
    </section>
  );
}
