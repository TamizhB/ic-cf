import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { UPLOAD_DIR } from "./db";
import type { CardImage } from "./types";

export interface SamplePalette {
  bg: string;
  primary: string;
  accent: string;
  text: string;
}

function escapeXml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

/** Build an elegant, print-like SVG placeholder for a card. */
export function cardSvg(title: string, palette: SamplePalette, subtitle: string): string {
  const t = escapeXml(title);
  const s = escapeXml(subtitle);
  const initial = escapeXml((title.trim()[0] || "E").toUpperCase());
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="1600" viewBox="0 0 1200 1600">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${palette.bg}"/>
      <stop offset="1" stop-color="${palette.primary}" stop-opacity="0.18"/>
    </linearGradient>
    <pattern id="flourish" width="80" height="80" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
      <circle cx="40" cy="40" r="2.5" fill="${palette.accent}" opacity="0.22"/>
    </pattern>
  </defs>
  <rect width="1200" height="1600" fill="url(#bg)"/>
  <rect width="1200" height="1600" fill="url(#flourish)"/>
  <rect x="48" y="48" width="1104" height="1504" fill="none" stroke="${palette.accent}" stroke-width="4" opacity="0.85"/>
  <rect x="72" y="72" width="1056" height="1456" fill="none" stroke="${palette.accent}" stroke-width="1.5" opacity="0.55"/>
  <g fill="none" stroke="${palette.accent}" stroke-width="3" opacity="0.9">
    <path d="M120 150 q40 -70 100 -60 q-60 20 -40 60 q30 -30 60 -10"/>
    <path d="M1080 150 q-40 -70 -100 -60 q60 20 40 60 q-30 -30 -60 -10"/>
    <path d="M120 1450 q40 70 100 60 q-60 -20 -40 -60 q30 30 60 10"/>
    <path d="M1080 1450 q-40 70 -100 60 q60 -20 40 -60 q-30 30 -60 10"/>
  </g>
  <circle cx="600" cy="620" r="120" fill="${palette.primary}" opacity="0.92"/>
  <circle cx="600" cy="620" r="138" fill="none" stroke="${palette.accent}" stroke-width="3"/>
  <text x="600" y="668" font-family="Georgia, 'Times New Roman', serif" font-size="130" fill="${palette.accent}" text-anchor="middle">${initial}</text>
  <line x1="380" y1="800" x2="820" y2="800" stroke="${palette.accent}" stroke-width="2"/>
  <text x="600" y="910" font-family="Georgia, 'Times New Roman', serif" font-size="64" fill="${palette.text}" text-anchor="middle">${t}</text>
  <text x="600" y="980" font-family="Georgia, 'Times New Roman', serif" font-size="34" font-style="italic" fill="${palette.primary}" text-anchor="middle">${s}</text>
  <text x="600" y="1330" font-family="Georgia, 'Times New Roman', serif" font-size="30" letter-spacing="6" fill="${palette.accent}" text-anchor="middle">ELEGANCE INVITATIONS</text>
</svg>`;
}

/** Write an SVG sample image set and return its public paths. */
export function writeSampleImage(
  title: string,
  palette: SamplePalette,
  subtitle: string,
): CardImage {
  const id = crypto.randomUUID();
  const dir = path.join(UPLOAD_DIR, "samples");
  fs.mkdirSync(dir, { recursive: true });
  const svg = cardSvg(title, palette, subtitle);
  const file = path.join(dir, `${id}.svg`);
  fs.writeFileSync(file, svg, "utf8");
  const url = `/uploads/samples/${id}.svg`;
  return {
    id,
    url,
    medium: url,
    thumb: url,
    alt: title,
    order: 0,
    width: 1200,
    height: 1600,
  };
}
