import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { WIREFRAME } from "./WireframeMeshView";

type Props = {
  title: string;
  subtitle?: string;
  onConfirm?: () => void;
  onDismiss?: () => void;
};

export function SelectionCallout({ title, subtitle, onConfirm, onDismiss }: Props) {
  return (
    <View style={styles.wrap}>
      <View style={styles.card}>
        <View style={styles.header}>
          <Text style={styles.title}>{title}</Text>
          <View style={styles.icons}>
            <Ionicons name="volume-medium-outline" size={18} color="rgba(255,255,255,0.5)" />
            <Ionicons name="information-circle-outline" size={18} color="rgba(255,255,255,0.5)" />
          </View>
        </View>
        {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
        <View style={styles.actions}>
          {onDismiss ? (
            <Pressable style={styles.btn} onPress={onDismiss}>
              <Text style={styles.btnText}>Back</Text>
            </Pressable>
          ) : null}
          {onConfirm ? (
            <Pressable style={[styles.btn, styles.btnPrimary]} onPress={onConfirm}>
              <Text style={[styles.btnText, styles.btnTextPrimary]}>Select</Text>
            </Pressable>
          ) : null}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: "absolute",
    left: 12,
    right: 12,
    top: 12,
    zIndex: 10,
    alignItems: "center",
  },
  card: {
    backgroundColor: "rgba(28, 28, 32, 0.94)",
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
    maxWidth: 260,
    width: "100%",
  },
  header: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 8,
  },
  title: {
    flex: 1,
    fontSize: 16,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  subtitle: {
    fontSize: 13,
    fontStyle: "italic",
    color: "rgba(255,255,255,0.55)",
    marginTop: 4,
  },
  icons: { flexDirection: "row", gap: 10 },
  actions: {
    flexDirection: "row",
    gap: 8,
    marginTop: 12,
    flexWrap: "wrap",
  },
  btn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: "rgba(255,255,255,0.08)",
  },
  btnPrimary: {
    backgroundColor: WIREFRAME.accent,
  },
  btnText: {
    fontSize: 13,
    fontWeight: "600",
    color: "rgba(255,255,255,0.85)",
  },
  btnTextPrimary: {
    color: "#0A0A0C",
  },
});
