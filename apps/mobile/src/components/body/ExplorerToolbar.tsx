import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { Pressable, StyleSheet, View } from "react-native";

type ToolId = "select" | "reset" | "zoom-out";

type Props = {
  onTool: (id: ToolId) => void;
  canZoomOut?: boolean;
};

const TOOLS: { id: ToolId; icon: keyof typeof Ionicons.glyphMap; label: string }[] = [
  { id: "select", icon: "navigate-outline", label: "Select" },
  { id: "reset", icon: "refresh-outline", label: "Reset view" },
  { id: "zoom-out", icon: "contract-outline", label: "Full body" },
];

export function ExplorerToolbar({ onTool, canZoomOut }: Props) {
  return (
    <View style={styles.bar}>
      {TOOLS.map((t) => {
        if (t.id === "zoom-out" && !canZoomOut) return null;
        return (
          <Pressable
            key={t.id}
            style={styles.btn}
            onPress={() => onTool(t.id)}
            accessibilityLabel={t.label}
          >
            <Ionicons name={t.icon} size={20} color="rgba(255,255,255,0.75)" />
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    position: "absolute",
    left: 8,
    top: "22%",
    zIndex: 8,
    backgroundColor: "rgba(20, 20, 24, 0.92)",
    borderRadius: 10,
    paddingVertical: 6,
    paddingHorizontal: 4,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.06)",
    gap: 4,
  },
  btn: {
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 8,
  },
});
