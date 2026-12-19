import type { CardImage } from "./types";
export interface SamplePalette { bg: string; primary: string; accent: string; text: string; }
export function cardSvg(_title: string, _palette: SamplePalette, _subtitle: string): string { return ""; }
export async function ensureSampleImage(_title: string, _palette: SamplePalette, _subtitle: string): Promise<CardImage> {
  return { id: "sample", url: "", medium: "", thumb: "", alt: "", order: 0 };
}
