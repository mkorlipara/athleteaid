/** Tap targets as fractions of the wireframe image (0–1). */

export type WireframeHotspot = {
  zoneId: string;
  label: string;
  left: number;
  top: number;
  width: number;
  height: number;
};

export const WIREFRAME_HOTSPOTS: WireframeHotspot[] = [
  { zoneId: "head_neck", label: "Head & neck", left: 0.34, top: 0.02, width: 0.32, height: 0.14 },
  { zoneId: "shoulder", label: "Shoulder", left: 0.08, top: 0.12, width: 0.22, height: 0.1 },
  { zoneId: "shoulder", label: "Shoulder", left: 0.7, top: 0.12, width: 0.22, height: 0.1 },
  { zoneId: "arm", label: "Arm", left: 0.02, top: 0.2, width: 0.18, height: 0.18 },
  { zoneId: "arm", label: "Arm", left: 0.8, top: 0.2, width: 0.18, height: 0.18 },
  { zoneId: "hand_wrist", label: "Wrist", left: 0, top: 0.36, width: 0.14, height: 0.12 },
  { zoneId: "hand_wrist", label: "Wrist", left: 0.86, top: 0.36, width: 0.14, height: 0.12 },
  { zoneId: "trunk", label: "Trunk", left: 0.3, top: 0.22, width: 0.4, height: 0.22 },
  { zoneId: "hip", label: "Hip", left: 0.22, top: 0.42, width: 0.22, height: 0.1 },
  { zoneId: "hip", label: "Hip", left: 0.56, top: 0.42, width: 0.22, height: 0.1 },
  { zoneId: "leg", label: "Leg", left: 0.2, top: 0.5, width: 0.24, height: 0.28 },
  { zoneId: "leg", label: "Leg", left: 0.56, top: 0.5, width: 0.24, height: 0.28 },
  { zoneId: "ankle_foot", label: "Foot", left: 0.18, top: 0.76, width: 0.26, height: 0.2 },
  { zoneId: "ankle_foot", label: "Foot", left: 0.56, top: 0.76, width: 0.26, height: 0.2 },
];
