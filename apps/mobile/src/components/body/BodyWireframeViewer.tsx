import { getZone } from "@athleteaid/shared";
import React, { useEffect, useRef, useState } from "react";
import {
  Animated,
  Image,
  PanResponder,
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from "react-native";
import { BUILD_STAMP } from "../../buildStamp";
import { WIREFRAME_HOTSPOTS } from "./wireframeHotspots";
import { ExplorerToolbar } from "./ExplorerToolbar";
import { SelectionCallout } from "./SelectionCallout";

const BODY_IMAGE = require("../../../assets/wireframe-body.png");

const VIEWER_BG = "#050508";
const ACCENT = "#5ED4CE";

type Props = {
  drillZoneId: string | null;
  activeZoneId: string | null;
  selectionLabel?: string | null;
  onDrillZone: (zoneId: string | null) => void;
  onZonePress: (zoneId: string) => void;
};

export function BodyWireframeViewer({
  drillZoneId,
  activeZoneId,
  selectionLabel,
  onDrillZone,
  onZonePress,
}: Props) {
  const { width: screenW } = useWindowDimensions();
  const viewerW = screenW - 40;
  const viewerH = Math.round(viewerW * 1.45);

  const rotateAnim = useRef(new Animated.Value(0)).current;
  const zoomAnim = useRef(new Animated.Value(0)).current;
  const idleLoop = useRef<Animated.CompositeAnimation | null>(null);
  const [viewLabel, setViewLabel] = useState("Front");
  const [pressedZone, setPressedZone] = useState<string | null>(null);
  const dragging = useRef(false);

  const zone = drillZoneId ? getZone(drillZoneId) : null;

  useEffect(() => {
    Animated.spring(zoomAnim, {
      toValue: drillZoneId ? 1 : 0,
      useNativeDriver: true,
      friction: 8,
      tension: 60,
    }).start();
  }, [drillZoneId, zoomAnim]);

  useEffect(() => {
    idleLoop.current?.stop();
    if (!dragging.current && !drillZoneId) {
      idleLoop.current = Animated.loop(
        Animated.sequence([
          Animated.timing(rotateAnim, {
            toValue: 12,
            duration: 2200,
            useNativeDriver: true,
          }),
          Animated.timing(rotateAnim, {
            toValue: -12,
            duration: 2200,
            useNativeDriver: true,
          }),
        ])
      );
      idleLoop.current.start();
    }
    return () => idleLoop.current?.stop();
  }, [drillZoneId, rotateAnim]);

  const rotate = rotateAnim.interpolate({
    inputRange: [-30, 0, 30],
    outputRange: ["-18deg", "0deg", "18deg"],
  });

  const scaleX = rotateAnim.interpolate({
    inputRange: [-30, 0, 30],
    outputRange: [0.88, 1, 0.88],
  });

  const zoomScale = zoomAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [1, drillZoneId === "leg" ? 1.55 : 1.35],
  });

  const zoomTy = zoomAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, drillZoneId === "leg" ? -viewerH * 0.12 : -viewerH * 0.06],
  });

  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dx) > 10,
      onPanResponderGrant: () => {
        dragging.current = true;
        idleLoop.current?.stop();
      },
      onPanResponderMove: (_, g) => {
        const deg = Math.max(-30, Math.min(30, g.dx / 4));
        rotateAnim.setValue(deg);
        setViewLabel(deg < -8 ? "Side" : deg > 8 ? "Back" : "Front");
      },
      onPanResponderRelease: () => {
        dragging.current = false;
        Animated.spring(rotateAnim, { toValue: 0, useNativeDriver: true, friction: 7 }).start();
        setViewLabel("Front");
      },
    })
  ).current;

  function handleHotspot(zoneId: string) {
    setPressedZone(zoneId);
    const z = getZone(zoneId);
    if (z?.subRegions.length) {
      onDrillZone(zoneId);
    } else {
      onZonePress(zoneId);
    }
  }

  const calloutTitle = selectionLabel ?? zone?.label ?? (pressedZone ? getZone(pressedZone)?.label : null);

  return (
    <View style={[styles.shell, { width: viewerW + 40, marginHorizontal: -20 }]}>
      <View style={[styles.viewer, { width: viewerW + 40, height: viewerH + 24 }]} {...panResponder.panHandlers}>
        <ExplorerToolbar
          canZoomOut={!!drillZoneId}
          onTool={(id) => {
            if (id === "zoom-out" || id === "reset") onDrillZone(null);
          }}
        />

        {calloutTitle ? (
          <SelectionCallout
            title={calloutTitle}
            subtitle={zone?.description}
            onDismiss={drillZoneId ? () => onDrillZone(null) : undefined}
          />
        ) : null}

        <Animated.View
          style={[
            styles.modelWrap,
            {
              width: viewerW,
              height: viewerH,
              transform: [{ translateY: zoomTy }, { scale: zoomScale }, { rotate }, { scaleX }],
            },
          ]}
        >
          <Image
            source={BODY_IMAGE}
            style={{ width: viewerW, height: viewerH }}
            resizeMode="contain"
            accessibilityLabel="3D wireframe body model"
          />

          {!drillZoneId &&
            WIREFRAME_HOTSPOTS.map((h, i) => {
              const active = activeZoneId === h.zoneId || pressedZone === h.zoneId;
              return (
                <Pressable
                  key={`${h.zoneId}-${i}`}
                  style={[
                    styles.hotspot,
                    {
                      left: h.left * viewerW,
                      top: h.top * viewerH,
                      width: h.width * viewerW,
                      height: h.height * viewerH,
                    },
                    active && styles.hotspotActive,
                  ]}
                  onPress={() => handleHotspot(h.zoneId)}
                  accessibilityLabel={h.label}
                />
              );
            })}
        </Animated.View>

        <View style={styles.badgeRow}>
          <View style={styles.badge}>
            <Text style={styles.badgeText}>WIREFRAME · {viewLabel}</Text>
          </View>
          <Text style={styles.dragHint}>Drag to rotate</Text>
        </View>
        <Text style={styles.meshLabel}>3D MESH · {BUILD_STAMP}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  shell: {
    alignSelf: "center",
    marginBottom: 16,
  },
  viewer: {
    backgroundColor: VIEWER_BG,
    borderRadius: 20,
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.1)",
  },
  modelWrap: {
    alignItems: "center",
    justifyContent: "center",
  },
  hotspot: {
    position: "absolute",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "rgba(94, 212, 206, 0.25)",
    backgroundColor: "rgba(94, 212, 206, 0.06)",
  },
  hotspotActive: {
    borderWidth: 2,
    borderColor: ACCENT,
    backgroundColor: "rgba(94, 212, 206, 0.22)",
  },
  badgeRow: {
    position: "absolute",
    bottom: 12,
    left: 12,
    right: 12,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  badge: {
    backgroundColor: "rgba(94, 212, 206, 0.15)",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "rgba(94, 212, 206, 0.35)",
  },
  badgeText: {
    color: ACCENT,
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.6,
  },
  dragHint: {
    color: "rgba(255,255,255,0.4)",
    fontSize: 11,
  },
  meshLabel: {
    position: "absolute",
    top: 10,
    right: 10,
    color: ACCENT,
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 0.4,
  },
});
