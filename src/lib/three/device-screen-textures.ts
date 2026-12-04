"use client";

import * as THREE from "three";

export type DeviceFormFactor = "desktop" | "tablet" | "mobile";

export interface DeviceScreenSpec {
  projectName: string;
  headline: string;
  subheadline: string;
  accentColor: string;
  imageUrl: string;
  industry: string;
}

/**
 * Generates authentic responsive CanvasTextures tailored to Desktop (16:10),
 * Tablet (4:3), or Mobile (9:19) proportions—rendering dedicated navigation,
 * mobile app chrome, hero card layout, CTA buttons and crisp preview art rather
 * than distorting or cropping a single static image across aspect ratios.
 */
export function createResponsiveDeviceTexture(
  spec: DeviceScreenSpec,
  formFactor: DeviceFormFactor
): THREE.CanvasTexture {
  const dims: Record<DeviceFormFactor, [number, number]> = {
    desktop: [1536, 960],
    tablet: [1024, 1280],
    mobile: [720, 1440],
  };

  const [w, h] = dims[formFactor];
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;

  const paint = (heroImg?: HTMLImageElement) => {
    if (!ctx) return;

    // Deep obsidian studio background
    const bgGrad = ctx.createLinearGradient(0, 0, w, h);
    bgGrad.addColorStop(0, "#05070D");
    bgGrad.addColorStop(0.55, "#081326");
    bgGrad.addColorStop(1, "#0B1633");
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    // Top OS / Browser Chrome Bar (scaled crisply for 2x Retina resolutions)
    const barH = formFactor === "mobile" ? 96 : formFactor === "tablet" ? 66 : 64;
    ctx.fillStyle = "rgba(7, 11, 24, 0.98)";
    ctx.fillRect(0, 0, w, barH);
    ctx.strokeStyle = "rgba(212, 175, 55, 0.42)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, barH);
    ctx.lineTo(w, barH);
    ctx.stroke();

    if (formFactor === "desktop") {
      ["#FB7185", "#FCD34D", "#34D399"].forEach((col, i) => {
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.arc(34 + i * 24, barH / 2, 7, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.fillStyle = "rgba(255, 255, 255, 0.08)";
      ctx.beginPath();
      ctx.roundRect(w * 0.24, 14, w * 0.52, 36, 10);
      ctx.fill();
      ctx.fillStyle = "#E2E8F8";
      ctx.font = "600 18px sans-serif";
      ctx.fillText(`https://${spec.projectName.toLowerCase().replace(/\s+/g, "-")}.concept`, w * 0.27, 38);
    } else if (formFactor === "tablet") {
      ctx.fillStyle = "#FFD36A";
      ctx.font = "bold 22px sans-serif";
      ctx.fillText(spec.projectName, 32, 41);
      ctx.fillStyle = "#00D9FF";
      ctx.font = "600 15px monospace";
      ctx.fillText("TABLET PRO VIEW", w - 188, 40);
    } else {
      // Dynamic Island pill + crisp mobile status header
      ctx.fillStyle = "#020409";
      ctx.beginPath();
      ctx.roundRect(w / 2 - 74, 16, 148, 28, 14);
      ctx.fill();
      ctx.fillStyle = "#FFD36A";
      ctx.font = "bold 26px sans-serif";
      ctx.fillText(spec.projectName.split(" ")[0], 32, 76);
      ctx.fillStyle = "#00D9FF";
      ctx.fillRect(w - 72, 58, 40, 4);
      ctx.fillRect(w - 60, 70, 28, 4);
    }

    // Hero Image Viewport (proportioned honestly to each form factor)
    const pad = formFactor === "mobile" ? 32 : 42;
    const imgY = barH + pad;
    const imgH =
      formFactor === "desktop"
        ? h * 0.52
        : formFactor === "tablet"
          ? h * 0.43
          : h * 0.37;
    const imgW = w - pad * 2;

    ctx.save();
    ctx.beginPath();
    ctx.roundRect(pad, imgY, imgW, imgH, 22);
    ctx.clip();

    if (heroImg && heroImg.naturalWidth > 0) {
      const scale = Math.max(imgW / heroImg.naturalWidth, imgH / heroImg.naturalHeight);
      const dw = heroImg.naturalWidth * scale;
      const dh = heroImg.naturalHeight * scale;
      const dx = pad + (imgW - dw) / 2;
      const dy = imgY + (imgH - dh) / 2;
      ctx.drawImage(heroImg, dx, dy, dw, dh);
    } else {
      const phGrad = ctx.createLinearGradient(pad, imgY, pad + imgW, imgY + imgH);
      phGrad.addColorStop(0, "#102B50");
      phGrad.addColorStop(1, "#1e1b4b");
      ctx.fillStyle = phGrad;
      ctx.fillRect(pad, imgY, imgW, imgH);
    }

    const fade = ctx.createLinearGradient(0, imgY + imgH * 0.45, 0, imgY + imgH);
    fade.addColorStop(0, "rgba(5,7,13,0)");
    fade.addColorStop(1, "rgba(5,7,13,0.92)");
    ctx.fillStyle = fade;
    ctx.fillRect(pad, imgY, imgW, imgH);
    ctx.restore();

    ctx.strokeStyle = "rgba(212, 175, 55, 0.58)";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(pad, imgY, imgW, imgH, 22);
    ctx.stroke();

    // Concept Badge + Editorial Headline below
    const textStartY = imgY + imgH + (formFactor === "mobile" ? 46 : 38);
    const badgeW = formFactor === "mobile" ? 360 : 320;
    ctx.fillStyle = "rgba(0, 217, 255, 0.16)";
    ctx.strokeStyle = "rgba(0, 217, 255, 0.7)";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(pad, textStartY, badgeW, 36, 18);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#00D9FF";
    ctx.font = "bold 15px monospace";
    ctx.fillText(`CONCEPT • ${spec.industry.toUpperCase().slice(0, 22)}`, pad + 18, textStartY + 23);

    // Wrap headline cleanly
    ctx.fillStyle = "#F5F7FF";
    ctx.font =
      formFactor === "desktop"
        ? "bold 46px sans-serif"
        : formFactor === "tablet"
          ? "bold 44px sans-serif"
          : "bold 42px sans-serif";

    const words = spec.headline.split(" ");
    let line = "";
    let lineY = textStartY + 88;
    const lineHeight = 52;
    const maxTextW = w - pad * 2;
    let linesDrawn = 0;
    for (const word of words) {
      const test = line ? `${line} ${word}` : word;
      if (ctx.measureText(test).width > maxTextW && linesDrawn < 2) {
        ctx.fillText(line, pad, lineY);
        line = word;
        lineY += lineHeight;
        linesDrawn++;
      } else {
        line = test;
      }
    }
    if (line) {
      ctx.fillText(line, pad, lineY);
      lineY += lineHeight;
    }

    // Subheadline
    ctx.fillStyle = "#D8DEE8";
    ctx.font = formFactor === "mobile" ? "24px sans-serif" : "22px sans-serif";
    ctx.fillText(spec.subheadline.slice(0, formFactor === "mobile" ? 40 : 72), pad, lineY + 10);

    // Responsive Metric / Navigation Cards Row at bottom
    const cardY = lineY + (formFactor === "mobile" ? 48 : 38);
    const cols = formFactor === "mobile" ? 1 : formFactor === "tablet" ? 2 : 3;
    const gap = 20;
    const cardW = (w - pad * 2 - gap * (cols - 1)) / cols;
    const cardH = Math.max(92, h - cardY - pad - (formFactor === "mobile" ? 105 : 22));

    const cards =
      formFactor === "mobile"
        ? [
            { tag: "01 · CONVERSION", title: "Instant Booking & Quote Flow" },
            { tag: "02 · SPEED", title: "Sub-Second Mobile Architecture" },
          ]
        : [
            { tag: "ARCHITECTURE", title: "Next.js & TypeScript" },
            { tag: "EXPERIENCE", title: "Interactive Luxury UI" },
            { tag: "CONVERSION", title: "Daily Lead Capture" },
          ];

    for (let i = 0; i < (formFactor === "mobile" ? 2 : cols); i++) {
      const cx = formFactor === "mobile" ? pad : pad + i * (cardW + gap);
      const cy = formFactor === "mobile" ? cardY + i * 112 : cardY;
      const ch = formFactor === "mobile" ? 96 : Math.min(116, cardH);
      if (cy + ch > h - 24) break;

      ctx.fillStyle = "rgba(12, 22, 48, 0.88)";
      ctx.strokeStyle = i === 0 ? "#FFD36A" : "rgba(212, 175, 55, 0.38)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(cx, cy, cardW, ch, 16);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#FFD36A";
      ctx.font = "bold 15px monospace";
      ctx.fillText(cards[i].tag, cx + 20, cy + 36);
      ctx.fillStyle = "#F5F7FF";
      ctx.font = "600 22px sans-serif";
      ctx.fillText(cards[i].title, cx + 20, cy + 72);
    }

    // Mobile persistent bottom CTA bar
    if (formFactor === "mobile") {
      const ctaGrad = ctx.createLinearGradient(pad, 0, w - pad, 0);
      ctaGrad.addColorStop(0, "#8758F5");
      ctaGrad.addColorStop(1, "#00D9FF");
      ctx.fillStyle = ctaGrad;
      ctx.beginPath();
      ctx.roundRect(pad, h - 102, w - pad * 2, 68, 34);
      ctx.fill();
      ctx.fillStyle = "#F5F7FF";
      ctx.font = "bold 24px sans-serif";
      ctx.fillText("Start Project Scope →", w / 2 - 122, h - 60);
    }

    tex.needsUpdate = true;
  };

  paint();

  if (typeof window !== "undefined") {
    const img = new window.Image();
    img.crossOrigin = "anonymous";
    img.onload = () => paint(img);
    img.src = spec.imageUrl;
  }

  return tex;
}
