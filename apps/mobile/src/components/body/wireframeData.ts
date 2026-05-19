/** Normalized mesh zones for wireframe body (viewBox 0 0 200 360) */

export type Point = { x: number; y: number };

export type WireZone = {
  id: string;
  /** Polygon boundary (clockwise) */
  polygon: Point[];
};

export type WireSubZone = {
  id: string;
  zoneId: string;
  polygon: Point[];
};

export const WIREFRAME_VIEW = { w: 200, h: 360 };

/** Full-body front overview zones */
export const OVERVIEW_ZONES: WireZone[] = [
  {
    id: "head_neck",
    polygon: [
      { x: 72, y: 18 },
      { x: 128, y: 18 },
      { x: 132, y: 52 },
      { x: 118, y: 78 },
      { x: 82, y: 78 },
      { x: 68, y: 52 },
    ],
  },
  {
    id: "shoulder",
    polygon: [
      { x: 38, y: 72 },
      { x: 72, y: 78 },
      { x: 68, y: 108 },
      { x: 32, y: 102 },
    ],
  },
  {
    id: "shoulder",
    polygon: [
      { x: 162, y: 72 },
      { x: 128, y: 78 },
      { x: 132, y: 108 },
      { x: 168, y: 102 },
    ],
  },
  {
    id: "arm",
    polygon: [
      { x: 22, y: 108 },
      { x: 48, y: 112 },
      { x: 42, y: 168 },
      { x: 16, y: 162 },
    ],
  },
  {
    id: "arm",
    polygon: [
      { x: 178, y: 108 },
      { x: 152, y: 112 },
      { x: 158, y: 168 },
      { x: 184, y: 162 },
    ],
  },
  {
    id: "hand_wrist",
    polygon: [
      { x: 8, y: 168 },
      { x: 38, y: 172 },
      { x: 32, y: 198 },
      { x: 6, y: 192 },
    ],
  },
  {
    id: "hand_wrist",
    polygon: [
      { x: 192, y: 168 },
      { x: 162, y: 172 },
      { x: 168, y: 198 },
      { x: 194, y: 192 },
    ],
  },
  {
    id: "trunk",
    polygon: [
      { x: 78, y: 78 },
      { x: 122, y: 78 },
      { x: 128, y: 118 },
      { x: 124, y: 188 },
      { x: 76, y: 188 },
      { x: 72, y: 118 },
    ],
  },
  {
    id: "hip",
    polygon: [
      { x: 72, y: 188 },
      { x: 98, y: 182 },
      { x: 102, y: 188 },
      { x: 98, y: 218 },
      { x: 72, y: 222 },
    ],
  },
  {
    id: "hip",
    polygon: [
      { x: 128, y: 188 },
      { x: 102, y: 182 },
      { x: 98, y: 188 },
      { x: 102, y: 218 },
      { x: 128, y: 222 },
    ],
  },
  {
    id: "leg",
    polygon: [
      { x: 68, y: 218 },
      { x: 92, y: 214 },
      { x: 88, y: 298 },
      { x: 64, y: 302 },
    ],
  },
  {
    id: "leg",
    polygon: [
      { x: 132, y: 218 },
      { x: 108, y: 214 },
      { x: 112, y: 298 },
      { x: 136, y: 302 },
    ],
  },
  {
    id: "ankle_foot",
    polygon: [
      { x: 62, y: 302 },
      { x: 90, y: 298 },
      { x: 94, y: 348 },
      { x: 58, y: 352 },
    ],
  },
  {
    id: "ankle_foot",
    polygon: [
      { x: 138, y: 302 },
      { x: 110, y: 298 },
      { x: 106, y: 348 },
      { x: 142, y: 352 },
    ],
  },
];

/** Leg drill-down (viewBox 0 0 160 280) */
export const LEG_VIEW = { w: 160, h: 280 };

export const LEG_SUB_ZONES: WireSubZone[] = [
  {
    id: "quadriceps",
    zoneId: "leg",
    polygon: [
      { x: 52, y: 12 },
      { x: 108, y: 12 },
      { x: 104, y: 88 },
      { x: 56, y: 88 },
    ],
  },
  {
    id: "hamstring",
    zoneId: "leg",
    polygon: [
      { x: 54, y: 92 },
      { x: 106, y: 92 },
      { x: 102, y: 138 },
      { x: 58, y: 138 },
    ],
  },
  {
    id: "knee_front",
    zoneId: "leg",
    polygon: [
      { x: 58, y: 140 },
      { x: 102, y: 140 },
      { x: 98, y: 178 },
      { x: 62, y: 178 },
    ],
  },
  {
    id: "knee_inside",
    zoneId: "leg",
    polygon: [
      { x: 48, y: 148 },
      { x: 62, y: 144 },
      { x: 60, y: 176 },
      { x: 46, y: 172 },
    ],
  },
  {
    id: "knee_outside",
    zoneId: "leg",
    polygon: [
      { x: 112, y: 148 },
      { x: 98, y: 144 },
      { x: 100, y: 176 },
      { x: 114, y: 172 },
    ],
  },
  {
    id: "knee_back",
    zoneId: "leg",
    polygon: [
      { x: 58, y: 142 },
      { x: 102, y: 142 },
      { x: 100, y: 180 },
      { x: 60, y: 180 },
    ],
  },
  {
    id: "calf",
    zoneId: "leg",
    polygon: [
      { x: 56, y: 182 },
      { x: 104, y: 182 },
      { x: 100, y: 248 },
      { x: 60, y: 248 },
    ],
  },
  {
    id: "shin",
    zoneId: "leg",
    polygon: [
      { x: 62, y: 184 },
      { x: 98, y: 184 },
      { x: 94, y: 246 },
      { x: 66, y: 246 },
    ],
  },
];

export const LEG_SHELL_LINES: string[] = [
  "M80 8 L108 12 L104 88 L56 88 L52 12 Z",
  "M80 92 L102 138 L58 138 Z",
  "M62 140 L98 178 L102 140 Z",
  "M56 182 L104 248 L100 182 Z",
  "M80 12 L80 268",
  "M68 50 L92 50",
  "M64 100 L96 100",
  "M60 150 L100 150",
  "M58 200 L102 200",
  "M56 240 L104 240",
];

/** Decorative mesh lines for full-body silhouette (shared body shell) */
export const BODY_SHELL_LINES: string[] = [
  "M100 8 L118 42 L112 78 L100 88 L88 78 L82 42 Z",
  "M100 88 L128 92 L132 188 L100 196 L68 188 L72 92 Z",
  "M72 92 L48 108 L42 168 L32 198",
  "M128 92 L152 108 L158 168 L168 198",
  "M76 188 L64 218 L58 302 L54 352",
  "M124 188 L136 218 L142 302 L146 352",
  "M100 88 L100 196",
  "M82 120 L118 120",
  "M80 160 L120 160",
  "M78 200 L122 200",
  "M76 240 L124 240",
  "M74 280 L126 280",
  "M88 42 L112 42",
  "M70 60 L130 60",
  "M64 100 L136 100",
  "M62 140 L138 140",
  "M60 180 L140 180",
  "M58 220 L142 220",
  "M56 260 L144 260",
  "M54 300 L146 300",
  "M52 340 L148 340",
];
