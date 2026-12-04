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
    desktop: [1024, 640],
    tablet: [768, 960],
    mobile: [512, 1024],
  };

  const [w, h] = dims[formFactor];
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;

  const paint = (heroImg?: HTMLImageElement) => {
    if (!ctx) return;

    // Deep obsidian studio background
    const bgGrad = ctx.createLinearGradient(0, 0, w, h);
    bgGrad.addColorStop(0, "#05070D");
    bgGrad.addColorStop(0.55, "#081326");
    bgGrad.addColorStop(1, "#0B1633");
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    // Top OS / Browser Chrome Bar
    const barH = formFactor === "mobile" ? 64 : 46;
    ctx.fillStyle = "rgba(8, 12, 24, 0.96)";
    ctx.fillRect(0, 0, w, barH);
    ctx.strokeStyle = "rgba(212, 175, 55, 0.35)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, barH);
    ctx.lineTo(w, barH);
    ctx.stroke();

    if (formFactor === "desktop") {
      // macOS window controls & URL bar
      ["#FFD36A", "#00D9FF", "#8758F5"].forEach((col, i) => {
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.arc(24 + i * 18, barH / 2, 5, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.fillStyle = "rgba(255, 255, 255, 0.08)";
      ctx.fillRect(w * 0.24, 10, w * 0.52, 26);
      ctx.fillStyle = "#D8DEE8";
      ctx.font = "600 13px sans-serif";
      ctx.fillText(spec.projectName, w * 0.27, 28);
    } else if (formFactor === "tablet") {
      ctx.fillStyle = "#FFD36A";
      ctx.font = "bold 16px sans-serif";
      ctx.fillText(spec.projectName, 24, 29);
      ctx.fillStyle = "#00D9FF";
      ctx.font = "600 12px monospace";
      ctx.fillText("RESPONSIVE TABLET UI", w - 185, 28);
    } else {
      // Mobile notch + compact header
      ctx.fillStyle = "#FFD36A";
      ctx.font = "bold 19px sans-serif";
      ctx.fillText(spec.projectName, 24, 41);
      ctx.fillStyle = "#00D9FF";
      ctx.fillRect(w - 58, 28, 30, 3);
      ctx.fillRect(w - 58, 36, 22, 3);
    }

    // Hero Image Viewport (proportioned honestly to each form factor)
    const pad = formFactor === "mobile" ? 22 : 30;
    const imgY = barH + pad;
    const imgH =
      formFactor === "desktop"
        ? h * 0.52
        : formFactor === "tablet"
          ? h * 0.42
          : h * 0.36;
    const imgW = w - pad * 2;

    ctx.save();
    ctx.beginPath();
    ctx.roundRect(pad, imgY, imgW, imgH, 16);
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

    // Bottom readability gradient inside image card
    const fade = ctx.createLinearGradient(0, imgY + imgH * 0.45, 0, imgY + imgH);
    fade.addColorStop(0, "rgba(5,7,13,0)");
    fade.addColorStop(1, "rgba(5,7,13,0.92)");
    ctx.fillStyle = fade;
    ctx.fillRect(pad, imgY, imgW, imgH);
    ctx.restore();

    // Gold bezel border around hero preview
    ctx.strokeStyle = "rgba(212, 175, 55, 0.55)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(pad, imgY, imgW, imgH, 16);
    ctx.stroke();

    // Concept Badge + Editorial Headline below
    const textStartY = imgY + imgH + (formFactor === "mobile" ? 36 : 30);
    ctx.fillStyle = "rgba(0, 217, 255, 0.16)";
    ctx.strokeStyle = "rgba(0, 217, 255, 0.65)";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(pad, textStartY, 210, 26, 13);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#00D9FF";
    ctx.font = "bold 11px monospace";
    ctx.fillText(`CONCEPT • ${spec.industry.toUpperCase()}`, pad + 14, textStartY + 17);

    // Wrap headline cleanly
    ctx.fillStyle = "#F5F7FF";
    ctx.font =
      formFactor === "desktop"
        ? "bold 30px sans-serif"
        : formFactor === "tablet"
          ? "bold 32px sans-serif"
          : "bold 30px sans-serif";

    const words = spec.headline.split(" ");
    let line = "";
    let lineY = textStartY + 62;
    const lineHeight = formFactor === "mobile" ? 36 : 36;
    const maxTextW = w - pad * 2;
    for (const word of words) {
      const test = line ? `${line} ${word}` : word;
      if (ctx.measureText(test).width > maxTextW) {
        ctx.fillText(line, pad, lineY);
        line = word;
        lineY += lineHeight;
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
    ctx.font = formFactor === "mobile" ? "18px sans-serif" : "16px sans-serif";
    ctx.fillText(spec.subheadline.slice(0, formFactor === "mobile" ? 38 : 68), pad, lineY + 6);

    // Responsive Metric / Navigation Cards Row at bottom
    const cardY = lineY + (formFactor === "mobile" ? 34 : 26);
    const cols = formFactor === "mobile" ? 1 : formFactor === "tablet" ? 2 : 3;
    const gap = 14;
    const cardW = (w - pad * 2 - gap * (cols - 1)) / cols;
    const cardH = Math.max(66, h - cardY - pad - (formFactor === "mobile" ? 68 : 16));

    const cards =
      formFactor === "mobile"
        ? [
            { tag: "01", title: "Book Consultation" },
            { tag: "02", title: "Service Architecture" },
          ]
        : [
            { tag: "ARCHITECTURE", title: "Next.js & TypeScript" },
            { tag: "EXPERIENCE", title: "Interactive UI System" },
            { tag: "CONVERSION", title: "Structured Enquiry" },
          ];

    for (let i = 0; i < (formFactor === "mobile" ? 2 : cols); i++) {
      const cx = formFactor === "mobile" ? pad : pad + i * (cardW + gap);
      const cy = formFactor === "mobile" ? cardY + i * 74 : cardY;
      const ch = formFactor === "mobile" ? 62 : Math.min(82, cardH);
      if (cy + ch > h - 18) break;

      ctx.fillStyle = "rgba(12, 22, 48, 0.85)";
      ctx.strokeStyle = i === 0 ? "#FFD36A" : "rgba(212, 175, 55, 0.35)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(cx, cy, cardW, ch, 12);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#FFD36A";
      ctx.font = "bold 11px monospace";
      ctx.fillText(cards[i].tag, cx + 14, cy + 24);
      ctx.fillStyle = "#F5F7FF";
      ctx.font = "600 14px sans-serif";
      ctx.fillText(cards[i].title, cx + 14, cy + 46);
    }

    // Mobile persistent bottom CTA bar
    if (formFactor === "mobile") {
      const ctaGrad = ctx.createLinearGradient(pad, 0, w - pad, 0);
      ctaGrad.addColorStop(0, "#8758F5");
      ctaGrad.addColorStop(1, "#00D9FF");
      ctx.fillStyle = ctaGrad;
      ctx.beginPath();
      ctx.roundRect(pad, h - 68, w - pad * 2, 46, 23);
      ctx.fill();
      ctx.fillStyle = "#F5F7FF";
      ctx.font = "bold 16px sans-serif";
      ctx.fillText("Start Project Scope →", w / 2 - 84, h - 39);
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
