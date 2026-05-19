/** Zoom focal points and detail rendering for each body zone */

export type DetailVisual = "leg" | "arm" | "torso" | "head" | "generic";

export type ZoneVisualConfig = {
  zoneId: string;
  /** Normalized 0–1 position on overview canvas */
  focus: { x: number; y: number };
  zoomScale: number;
  detailVisual: DetailVisual;
};

export const ZONE_VISUALS: Record<string, ZoneVisualConfig> = {
  head_neck: { zoneId: "head_neck", focus: { x: 0.5, y: 0.12 }, zoomScale: 2.8, detailVisual: "head" },
  shoulder: { zoneId: "shoulder", focus: { x: 0.5, y: 0.22 }, zoomScale: 2.4, detailVisual: "torso" },
  arm: { zoneId: "arm", focus: { x: 0.18, y: 0.38 }, zoomScale: 2.6, detailVisual: "arm" },
  hand_wrist: { zoneId: "hand_wrist", focus: { x: 0.12, y: 0.48 }, zoomScale: 3, detailVisual: "arm" },
  trunk: { zoneId: "trunk", focus: { x: 0.5, y: 0.42 }, zoomScale: 2.2, detailVisual: "torso" },
  hip: { zoneId: "hip", focus: { x: 0.5, y: 0.55 }, zoomScale: 2.4, detailVisual: "torso" },
  leg: { zoneId: "leg", focus: { x: 0.5, y: 0.72 }, zoomScale: 2.5, detailVisual: "leg" },
  ankle_foot: { zoneId: "ankle_foot", focus: { x: 0.5, y: 0.88 }, zoomScale: 2.8, detailVisual: "leg" },
};

export const OVERVIEW_HOTSPOTS: {
  zoneId: string;
  cx: number;
  cy: number;
  r: number;
}[] = [
  { zoneId: "head_neck", cx: 100, cy: 38, r: 22 },
  { zoneId: "shoulder", cx: 55, cy: 78, r: 18 },
  { zoneId: "shoulder", cx: 145, cy: 78, r: 18 },
  { zoneId: "arm", cx: 38, cy: 128, r: 16 },
  { zoneId: "arm", cx: 162, cy: 128, r: 16 },
  { zoneId: "hand_wrist", cx: 28, cy: 168, r: 14 },
  { zoneId: "hand_wrist", cx: 172, cy: 168, r: 14 },
  { zoneId: "trunk", cx: 100, cy: 148, r: 24 },
  { zoneId: "hip", cx: 78, cy: 198, r: 18 },
  { zoneId: "hip", cx: 122, cy: 198, r: 18 },
  { zoneId: "leg", cx: 78, cy: 268, r: 22 },
  { zoneId: "leg", cx: 122, cy: 268, r: 22 },
  { zoneId: "ankle_foot", cx: 78, cy: 328, r: 18 },
  { zoneId: "ankle_foot", cx: 122, cy: 328, r: 18 },
];
