import {
  BODY_MAP_ZONES,
  type BodyRegion,
  type SubRegion,
  getZone,
} from "@athleteaid/shared";
import React, { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { BodyWireframeViewer } from "./body/BodyWireframeViewer";
import { COLORS } from "../constants";
import { FeatureCard, GhostButton } from "./ui";

export type BodySelection = {
  region: BodyRegion;
  subRegion: string | null;
  zoneId: string | null;
  label: string;
};

type Props = {
  selection: BodySelection | null;
  onSelect: (sel: BodySelection) => void;
};

const ZONE_ICONS: Record<string, keyof typeof import("@expo/vector-icons").Ionicons.glyphMap> = {
  head_neck: "body-outline",
  shoulder: "fitness-outline",
  arm: "hand-left-outline",
  hand_wrist: "hand-right-outline",
  trunk: "accessibility-outline",
  hip: "walk-outline",
  leg: "footsteps-outline",
  ankle_foot: "footsteps-outline",
};

function applySelection(sub: SubRegion, zoneId: string, onSelect: Props["onSelect"]) {
  onSelect({
    region: sub.parentRegion,
    subRegion: sub.id,
    zoneId,
    label: sub.label,
  });
}

function applyWholeZone(zoneId: string, onSelect: Props["onSelect"]) {
  const zone = getZone(zoneId);
  if (!zone) return;
  onSelect({
    region: zone.parentRegion,
    subRegion: null,
    zoneId,
    label: zone.label,
  });
}

export function BodyMapPicker({ selection, onSelect }: Props) {
  const [drillZoneId, setDrillZoneId] = useState<string | null>(null);
  const zone = drillZoneId ? getZone(drillZoneId) : null;

  function openZone(zoneId: string) {
    const z = getZone(zoneId);
    if (z?.subRegions.length) {
      setDrillZoneId(zoneId);
    } else if (z) {
      applyWholeZone(zoneId, onSelect);
    }
  }

  return (
    <View>
      {drillZoneId ? (
        <GhostButton label="← Full body" onPress={() => setDrillZoneId(null)} />
      ) : null}

      <BodyWireframeViewer
        drillZoneId={drillZoneId}
        activeZoneId={selection?.zoneId ?? drillZoneId}
        selectionLabel={selection?.label ?? zone?.label ?? null}
        onDrillZone={setDrillZoneId}
        onZonePress={(id) => applyWholeZone(id, onSelect)}
      />

      {zone ? (
        <>
          <Text style={styles.sectionTitle}>Refine: {zone.label}</Text>
          <FeatureCard
            title={`Whole ${zone.label.toLowerCase()}`}
            description="General area"
            icon="scan-outline"
            selected={selection?.zoneId === zone.id && selection.subRegion === null}
            onPress={() => applyWholeZone(zone.id, onSelect)}
            compact
          />
          <View style={styles.grid}>
            {zone.subRegions.map((sub) => (
              <FeatureCard
                key={sub.id}
                title={sub.label}
                description={sub.description}
                icon={ZONE_ICONS[zone.id] ?? "locate-outline"}
                selected={selection?.subRegion === sub.id}
                onPress={() => applySelection(sub, zone.id, onSelect)}
                compact
              />
            ))}
          </View>
        </>
      ) : (
        <>
          <Text style={styles.sectionTitle}>Or choose a region</Text>
          <View style={styles.grid}>
            {BODY_MAP_ZONES.map((z) => (
              <FeatureCard
                key={z.id}
                title={z.label}
                icon={ZONE_ICONS[z.id] ?? "body-outline"}
                selected={selection?.zoneId === z.id}
                onPress={() => openZone(z.id)}
                compact
              />
            ))}
          </View>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  sectionTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: COLORS.foreground,
    marginBottom: 10,
    marginTop: 4,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    justifyContent: "space-between",
    marginBottom: 8,
  },
});
