import React from "react";
import Svg, { Circle, Ellipse, G, Path, Rect } from "react-native-svg";
import { COLORS } from "../../constants";

const MUTED = COLORS.inputBg;
const STROKE = COLORS.border;
const HIGHLIGHT = COLORS.primary;
const HIGHLIGHT_SOFT = "rgba(61, 191, 181, 0.28)";

type Props = {
  width?: number;
  height?: number;
  activeZoneId?: string | null;
  selectedSubId?: string | null;
  onZonePress?: (zoneId: string) => void;
  onSubPress?: (subId: string) => void;
};

/** Full-body overview silhouette */
export function OverviewSilhouette({
  width = 200,
  height = 360,
  activeZoneId,
  onZonePress,
}: Props) {
  const hits = [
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

  return (
    <Svg width={width} height={height} viewBox="0 0 200 360">
      <G opacity={0.4}>
        <Ellipse cx={100} cy={52} rx={32} ry={36} fill={MUTED} />
        <Rect x={78} y={88} width={44} height={72} rx={14} fill={MUTED} />
        <Rect x={58} y={168} width={18} height={96} rx={8} fill={MUTED} />
        <Rect x={124} y={168} width={18} height={96} rx={8} fill={MUTED} />
        <Rect x={72} y={268} width={20} height={82} rx={8} fill={MUTED} />
        <Rect x={108} y={268} width={20} height={82} rx={8} fill={MUTED} />
      </G>
      {hits.map((h, i) => {
        const active = activeZoneId === h.zoneId;
        return (
          <Circle
            key={`${h.zoneId}-${i}`}
            cx={h.cx}
            cy={h.cy}
            r={h.r}
            fill={active ? HIGHLIGHT : HIGHLIGHT_SOFT}
            stroke={active ? HIGHLIGHT : STROKE}
            strokeWidth={active ? 2.5 : 1}
            onPress={() => onZonePress?.(h.zoneId)}
          />
        );
      })}
    </Svg>
  );
}

const LEG_SUBS = [
  { id: "quadriceps", cx: 80, cy: 68, rx: 30, ry: 24 },
  { id: "hamstring", cx: 80, cy: 118, rx: 28, ry: 22 },
  { id: "knee_front", cx: 80, cy: 158, rx: 26, ry: 20 },
  { id: "knee_inside", cx: 68, cy: 158, rx: 14, ry: 18 },
  { id: "knee_outside", cx: 92, cy: 158, rx: 14, ry: 18 },
  { id: "calf", cx: 80, cy: 210, rx: 24, ry: 30 },
  { id: "shin", cx: 80, cy: 210, rx: 20, ry: 28 },
  { id: "achilles", cx: 80, cy: 248, rx: 16, ry: 20 },
];

function legFill(id: string, selected: string | null) {
  return selected === id ? HIGHLIGHT : HIGHLIGHT_SOFT;
}

/** Front view — leg detail */
export function LegDetailFront({
  width = 180,
  height = 300,
  selectedSubId,
  onSubPress,
}: Props) {
  return (
    <Svg width={width} height={height} viewBox="0 0 160 280">
      <Path
        d="M80 12 L98 52 L94 125 L102 195 L90 268 L70 268 L78 195 L68 125 L72 52 Z"
        fill={MUTED}
        stroke={STROKE}
        strokeWidth={1.5}
      />
      {LEG_SUBS.map((h) => (
        <Ellipse
          key={h.id}
          cx={h.cx}
          cy={h.cy}
          rx={h.rx}
          ry={h.ry}
          fill={legFill(h.id, selectedSubId ?? null)}
          stroke={STROKE}
          onPress={() => onSubPress?.(h.id)}
        />
      ))}
    </Svg>
  );
}

/** Side view — leg detail (shown when rotating) */
export function LegDetailSide({
  width = 180,
  height = 300,
  selectedSubId,
  onSubPress,
}: Props) {
  return (
    <Svg width={width} height={height} viewBox="0 0 160 280">
      <Path
        d="M55 20 L75 60 L88 130 L95 200 L85 268 L65 265 L60 190 L52 120 L48 55 Z"
        fill={MUTED}
        stroke={STROKE}
        strokeWidth={1.5}
      />
      <Ellipse
        cx={72}
        cy={115}
        rx={22}
        ry={18}
        fill={legFill("hamstring", selectedSubId ?? null)}
        onPress={() => onSubPress?.("hamstring")}
      />
      <Ellipse
        cx={78}
        cy={65}
        rx={20}
        ry={16}
        fill={legFill("quadriceps", selectedSubId ?? null)}
        onPress={() => onSubPress?.("quadriceps")}
      />
      <Ellipse
        cx={82}
        cy={205}
        rx={18}
        ry={24}
        fill={legFill("calf", selectedSubId ?? null)}
        onPress={() => onSubPress?.("calf")}
      />
    </Svg>
  );
}

/** Back view — posterior chain */
export function LegDetailBack({
  width = 180,
  height = 300,
  selectedSubId,
  onSubPress,
}: Props) {
  return (
    <Svg width={width} height={height} viewBox="0 0 160 280">
      <Path
        d="M80 15 L95 55 L92 125 L98 190 L88 265 L72 265 L75 190 L70 125 L68 55 Z"
        fill={MUTED}
        stroke={STROKE}
        strokeWidth={1.5}
      />
      <Ellipse
        cx={80}
        cy={120}
        rx={30}
        ry={20}
        fill={legFill("hamstring", selectedSubId ?? null)}
        onPress={() => onSubPress?.("hamstring")}
      />
      <Ellipse
        cx={80}
        cy={205}
        rx={22}
        ry={26}
        fill={legFill("calf", selectedSubId ?? null)}
        onPress={() => onSubPress?.("calf")}
      />
    </Svg>
  );
}

export function GenericDetail({ width = 160, height = 220 }: Props) {
  return (
    <Svg width={width} height={height} viewBox="0 0 160 220">
      <Ellipse cx={80} cy={110} rx={55} ry={75} fill={MUTED} stroke={STROKE} />
      <Circle cx={80} cy={110} r={10} fill={HIGHLIGHT} opacity={0.4} />
    </Svg>
  );
}
