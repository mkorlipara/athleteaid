import React, { useMemo } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import Svg, { Circle, G, Line, Path } from "react-native-svg";
import type { Point, WireSubZone, WireZone } from "./wireframeData";
import { buildZoneMesh, trianglePath, type ZoneMesh } from "./wireframeMesh";

const WIREFRAME = {
  bg: "#0A0A0C",
  line: "rgba(255, 255, 255, 0.22)",
  lineBright: "rgba(255, 255, 255, 0.55)",
  dot: "rgba(255, 255, 255, 0.35)",
  dotBright: "#FFFFFF",
  highlight: "rgba(255, 255, 255, 0.12)",
  highlightStroke: "#FFFFFF",
  accent: "#5ED4CE",
  accentGlow: "rgba(94, 212, 206, 0.35)",
  shell: "rgba(255, 255, 255, 0.14)",
};

type Props = {
  width: number;
  height: number;
  viewW: number;
  viewH: number;
  zones: WireZone[] | WireSubZone[];
  shellLines?: string[];
  activeId?: string | null;
  /** For overview zones that share an id (L/R), match by index key */
  activeKey?: string | null;
  onZonePress?: (id: string) => void;
};

function zoneKey(z: WireZone | WireSubZone, index: number): string {
  return "zoneId" in z && z.zoneId ? `${z.id}@${index}` : `${z.id}@${index}`;
}

function zoneId(z: WireZone | WireSubZone): string {
  return z.id;
}

export function WireframeMeshView({
  width,
  height,
  viewW,
  viewH,
  zones,
  shellLines = [],
  activeId,
  activeKey,
  onZonePress,
}: Props) {
  const meshes = useMemo(() => {
    return zones.map((z, i) => ({
      key: zoneKey(z, i),
      id: zoneId(z),
      mesh: buildZoneMesh(zoneKey(z, i), z.polygon),
    }));
  }, [zones]);

  return (
    <View style={[styles.wrap, { width, height }]}>
      <Svg width={width} height={height} viewBox={`0 0 ${viewW} ${viewH}`}>
        <G>
          {shellLines.map((d, i) => (
            <Path
              key={`shell-${i}`}
              d={d}
              fill="none"
              stroke={WIREFRAME.shell}
              strokeWidth={0.8}
            />
          ))}
        </G>

        {meshes.map(({ key, id, mesh }) => {
          const isActive = activeKey ? activeKey === key : activeId === id;
          return (
            <WireZoneLayer
              key={key}
              mesh={mesh}
              active={isActive}
              onPress={() => onZonePress?.(id)}
            />
          );
        })}
      </Svg>
    </View>
  );
}

function WireZoneLayer({
  mesh,
  active,
  onPress,
}: {
  mesh: ZoneMesh;
  active: boolean;
  onPress: () => void;
}) {
  const lineColor = active ? WIREFRAME.highlightStroke : WIREFRAME.line;
  const dotColor = active ? WIREFRAME.dotBright : WIREFRAME.dot;
  const dotR = active ? 2.2 : 1.1;

  return (
    <G>
      {active &&
        mesh.triangles.map((tri, i) => (
          <Path
            key={`fill-${i}`}
            d={trianglePath(tri)}
            fill={WIREFRAME.highlight}
            stroke={WIREFRAME.accentGlow}
            strokeWidth={0.5}
          />
        ))}
      {mesh.edges.map(([a, b], i) => (
        <Line
          key={`e-${i}`}
          x1={a.x}
          y1={a.y}
          x2={b.x}
          y2={b.y}
          stroke={active ? WIREFRAME.lineBright : lineColor}
          strokeWidth={active ? 1.1 : 0.65}
        />
      ))}
      {mesh.vertices.map((p, i) => (
        <Circle key={`v-${i}`} cx={p.x} cy={p.y} r={dotR} fill={dotColor} />
      ))}
      {active &&
        mesh.vertices.map((p, i) => (
          <Circle
            key={`glow-${i}`}
            cx={p.x}
            cy={p.y}
            r={4}
            fill={WIREFRAME.accentGlow}
          />
        ))}
      <Path
        d={mesh.triangles.map(trianglePath).join(" ")}
        fill="transparent"
        stroke="transparent"
        onPress={onPress}
      />
    </G>
  );
}

/** Invisible press overlay — SVG onPress on transparent path can be flaky on RN */
export function WireframeHitOverlay({
  width,
  height,
  viewW,
  viewH,
  zones,
  activeKey,
  onZonePress,
}: {
  width: number;
  height: number;
  viewW: number;
  viewH: number;
  zones: WireZone[];
  activeKey?: string | null;
  onZonePress: (id: string, key: string) => void;
}) {
  const scaleX = width / viewW;
  const scaleY = height / viewH;

  return (
    <View style={[StyleSheet.absoluteFill, styles.hitOverlay]} pointerEvents="box-none">
      {zones.map((z, i) => {
        const key = `${z.id}@${i}`;
        const c = centroid(z.polygon);
        const size = Math.max(
          44,
          Math.hypot(z.polygon[0].x - c.x, z.polygon[0].y - c.y) * 2 * scaleX
        );
        return (
          <Pressable
            key={key}
            style={[
              styles.hit,
              {
                left: c.x * scaleX - size / 2,
                top: c.y * scaleY - size / 2,
                width: size,
                height: size,
              },
              activeKey === key && styles.hitActive,
            ]}
            onPress={() => onZonePress(z.id, key)}
            accessibilityRole="button"
            accessibilityLabel={`Select ${z.id}`}
          />
        );
      })}
    </View>
  );
}

function centroid(points: Point[]): Point {
  let x = 0;
  let y = 0;
  for (const p of points) {
    x += p.x;
    y += p.y;
  }
  return { x: x / points.length, y: y / points.length };
}

const styles = StyleSheet.create({
  wrap: { backgroundColor: WIREFRAME.bg },
  hitOverlay: { zIndex: 2 },
  hit: {
    position: "absolute",
    borderRadius: 999,
    backgroundColor: "transparent",
  },
  hitActive: {
    borderWidth: 1,
    borderColor: "rgba(94, 212, 206, 0.4)",
  },
});

export { WIREFRAME };
