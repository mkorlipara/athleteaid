import { getZone, type SubRegion } from "@athleteaid/shared";
import React, { useEffect, useRef, useState } from "react";
import {
  Animated,
  PanResponder,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { COLORS } from "../../constants";
import { theme } from "../../theme";
import { ExplorerToolbar } from "./ExplorerToolbar";
import { SelectionCallout } from "./SelectionCallout";
import {
  BODY_SHELL_LINES,
  LEG_SHELL_LINES,
  LEG_SUB_ZONES,
  LEG_VIEW,
  OVERVIEW_ZONES,
  WIREFRAME_VIEW,
} from "./wireframeData";
import { WIREFRAME, WireframeHitOverlay, WireframeMeshView } from "./WireframeMeshView";
import { ZONE_VISUALS } from "./zoneVisuals";

const VIEW_W = 280;
const VIEW_H = 360;

type Props = {
  drillZoneId: string | null;
  activeZoneId: string | null;
  selectedSubId: string | null;
  pendingSub?: SubRegion | null;
  selectionLabel?: string | null;
  onDrillZone: (zoneId: string | null) => void;
  onSubPress?: (subId: string) => void;
  onZonePress?: (zoneId: string) => void;
};

export function InteractiveBodyExplorer({
  drillZoneId,
  activeZoneId,
  selectedSubId,
  pendingSub,
  selectionLabel,
  onDrillZone,
  onSubPress,
  onZonePress,
}: Props) {
  const zoomAnim = useRef(new Animated.Value(0)).current;
  const rotateAnim = useRef(new Animated.Value(0)).current;
  const [viewHint, setViewHint] = useState("Front");
  const [hoverZoneKey, setHoverZoneKey] = useState<string | null>(null);
  const [pendingZoneId, setPendingZoneId] = useState<string | null>(null);
  const drillRef = useRef(drillZoneId);
  drillRef.current = drillZoneId;

  const zone = drillZoneId ? getZone(drillZoneId) : null;
  const isLegDrill = drillZoneId === "leg";
  const visual = drillZoneId ? ZONE_VISUALS[drillZoneId] : null;
  const focusX = visual?.focus.x ?? 0.5;
  const focusY = visual?.focus.y ?? 0.5;
  const targetScale = visual?.zoomScale ?? 1.8;

  useEffect(() => {
    Animated.spring(zoomAnim, {
      toValue: drillZoneId ? 1 : 0,
      useNativeDriver: true,
      friction: 9,
      tension: 65,
    }).start();
    if (!drillZoneId) {
      rotateAnim.setValue(0);
      setViewHint("Front");
      setPendingZoneId(null);
    }
  }, [drillZoneId, zoomAnim, rotateAnim]);

  const overviewOpacity = zoomAnim.interpolate({
    inputRange: [0, 1],
    outputRange: isLegDrill ? [1, 0.12] : [1, 0.88],
  });

  const overviewScale = zoomAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [1, targetScale],
  });

  const overviewTx = zoomAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, (0.5 - focusX) * VIEW_W * 0.85],
  });

  const overviewTy = zoomAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, (0.5 - focusY) * VIEW_H * 0.9],
  });

  const detailOpacity = zoomAnim.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [0, 0.25, 1],
  });

  const rotateY = rotateAnim.interpolate({
    inputRange: [-36, 0, 36],
    outputRange: ["-36deg", "0deg", "36deg"],
  });

  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, g) =>
        !!drillRef.current && (Math.abs(g.dx) > 8 || Math.abs(g.dy) > 8),
      onPanResponderMove: (_, g) => {
        const deg = Math.max(-36, Math.min(36, g.dx / 5));
        rotateAnim.setValue(deg);
        setViewHint(deg < -12 ? "Side" : deg > 12 ? "Back" : "Front");
      },
      onPanResponderRelease: () => {
        Animated.spring(rotateAnim, { toValue: 0, useNativeDriver: true, friction: 8 }).start();
        setViewHint("Front");
      },
    })
  ).current;

  function handleOverviewPress(zoneId: string, key: string) {
    setHoverZoneKey(key);
    setPendingZoneId(zoneId);
    const z = getZone(zoneId);
    if (z?.subRegions.length) {
      onDrillZone(zoneId);
    } else {
      onZonePress?.(zoneId);
    }
  }

  function handleLegSubPress(subId: string) {
    onSubPress?.(subId);
  }

  const calloutTitle =
    selectionLabel ??
    pendingSub?.label ??
    (selectedSubId && zone
      ? zone.subRegions.find((s) => s.id === selectedSubId)?.label
      : null) ??
    (activeZoneId ? getZone(activeZoneId)?.label : null);

  const showCallout = !!calloutTitle;

  const calloutSubtitle =
    pendingSub?.description ??
    (selectedSubId && zone
      ? zone.subRegions.find((s) => s.id === selectedSubId)?.description
      : undefined);

  const activeOverviewKey = hoverZoneKey ?? (activeZoneId ? `${activeZoneId}@0` : null);

  return (
    <View style={styles.container}>
      <View
        style={styles.viewport}
        {...(isLegDrill ? panResponder.panHandlers : {})}
      >
        <ExplorerToolbar
          canZoomOut={!!drillZoneId}
          onTool={(id) => {
            if (id === "zoom-out" || id === "reset") {
              onDrillZone(null);
              setHoverZoneKey(null);
              setPendingZoneId(null);
            }
          }}
        />

        {showCallout && (
          <SelectionCallout
            title={calloutTitle!}
            subtitle={calloutSubtitle}
            onDismiss={drillZoneId ? () => onDrillZone(null) : undefined}
          />
        )}

        <Animated.View
          style={[
            styles.layer,
            {
              opacity: overviewOpacity,
              transform: [
                { translateX: overviewTx },
                { translateY: overviewTy },
                { scale: overviewScale },
              ],
            },
          ]}
          pointerEvents={drillZoneId ? "none" : "box-none"}
        >
          <WireframeMeshView
            width={VIEW_W}
            height={VIEW_H}
            viewW={WIREFRAME_VIEW.w}
            viewH={WIREFRAME_VIEW.h}
            zones={OVERVIEW_ZONES}
            shellLines={BODY_SHELL_LINES}
            activeId={activeZoneId}
            activeKey={activeOverviewKey}
          />
          {!drillZoneId && (
            <WireframeHitOverlay
              width={VIEW_W}
              height={VIEW_H}
              viewW={WIREFRAME_VIEW.w}
              viewH={WIREFRAME_VIEW.h}
              zones={OVERVIEW_ZONES}
              activeKey={activeOverviewKey}
              onZonePress={handleOverviewPress}
            />
          )}
        </Animated.View>

        {isLegDrill ? (
          <Animated.View
            style={[
              styles.detailLayer,
              {
                opacity: detailOpacity,
                transform: [{ perspective: 900 }, { rotateY }],
              },
            ]}
          >
            <WireframeMeshView
              width={VIEW_W - 40}
              height={VIEW_H - 40}
              viewW={LEG_VIEW.w}
              viewH={LEG_VIEW.h}
              zones={LEG_SUB_ZONES}
              shellLines={LEG_SHELL_LINES}
              activeId={selectedSubId}
              onZonePress={handleLegSubPress}
            />
          </Animated.View>
        ) : null}

        <View style={styles.navCluster} pointerEvents="box-none">
          <Text style={styles.navHint}>↻ Drag to rotate</Text>
        </View>
      </View>

      <Text style={styles.hint}>
        {drillZoneId
          ? `${viewHint} view · Tap mesh to select · ${zone?.label ?? ""}`
          : "Wireframe body · Tap a region to zoom in"}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginBottom: theme.spacing.md },
  viewport: {
    width: VIEW_W,
    height: VIEW_H,
    alignSelf: "center",
    backgroundColor: WIREFRAME.bg,
    borderRadius: theme.radius.lg,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.06)",
  },
  layer: {
    ...StyleSheet.absoluteFillObject,
    alignItems: "center",
    justifyContent: "center",
  },
  detailLayer: {
    ...StyleSheet.absoluteFillObject,
    alignItems: "center",
    justifyContent: "center",
  },
  navCluster: {
    position: "absolute",
    right: 10,
    bottom: 10,
  },
  navHint: {
    fontSize: 11,
    color: "rgba(255,255,255,0.35)",
  },
  hint: {
    textAlign: "center",
    color: COLORS.muted,
    fontSize: 13,
    marginTop: 10,
    lineHeight: 18,
  },
});
