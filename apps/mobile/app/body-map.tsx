import { router } from "expo-router";
import { Alert, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { BodyMapPicker } from "../src/components/BodyMapPicker";
import { ScreenBackground } from "../src/components/ScreenBackground";
import { BUILD_STAMP } from "../src/buildStamp";
import { useTriage } from "../src/context/TriageContext";
import {
  Card,
  LargeTitle,
  OptionRow,
  PrimaryButton,
  StepPill,
  Subtitle,
} from "../src/components/ui";
import { COLORS } from "../src/constants";

const SIDES = [
  { value: "left" as const, label: "Left" },
  { value: "right" as const, label: "Right" },
  { value: "both" as const, label: "Both" },
  { value: "not_sure" as const, label: "Not sure" },
];

export default function BodyMapScreen() {
  const insets = useSafeAreaInsets();
  const { bodySelection, side, setBodySelection, setSide, updateSymptoms } = useTriage();

  function continueNext() {
    if (!bodySelection) {
      Alert.alert("Select an area", "Tap the black wireframe body or a region card below.");
      return;
    }
    if (!side) {
      Alert.alert("Select a side", "Choose left, right, both, or not sure.");
      return;
    }
    updateSymptoms({
      selected_region: bodySelection.region,
      sub_region: bodySelection.subRegion,
      selected_side: side,
    });
    router.push("/symptoms");
  }

  return (
    <ScreenBackground>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.content, { paddingTop: insets.top + 8 }]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.stamp}>
          <Text style={styles.stampText}>BUILD {BUILD_STAMP}</Text>
        </View>

        <StepPill current={1} total={4} />
        <LargeTitle>Where does it hurt?</LargeTitle>
        <Subtitle>
          The viewer below is a black panel with the white mesh body — not teal dots. Drag to
          rotate.
        </Subtitle>

        <BodyMapPicker selection={bodySelection} onSelect={setBodySelection} />

        {bodySelection ? (
          <Card style={styles.selectionBanner}>
            <Text style={styles.selectionLabel}>Selected</Text>
            <Text style={styles.selectionValue}>{bodySelection.label}</Text>
          </Card>
        ) : null}

        <Card>
          <OptionRow label="Which side?" options={SIDES} value={side ?? undefined} onChange={setSide} />
        </Card>

        <PrimaryButton
          label="Continue"
          onPress={continueNext}
          icon="arrow-forward"
          disabled={!bodySelection || !side}
          variant="soft"
        />
        <View style={{ height: insets.bottom + 24 }} />
      </ScrollView>
    </ScreenBackground>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1 },
  content: { paddingHorizontal: 20, paddingBottom: 32 },
  stamp: {
    alignSelf: "flex-start",
    backgroundColor: "#1A1A2E",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    marginBottom: 8,
  },
  stampText: {
    color: "#5ED4CE",
    fontSize: 11,
    fontWeight: "800",
  },
  selectionBanner: { marginTop: 4 },
  selectionLabel: {
    fontSize: 12,
    fontWeight: "600",
    color: COLORS.muted,
    textTransform: "uppercase",
  },
  selectionValue: {
    fontSize: 20,
    fontWeight: "700",
    color: COLORS.foreground,
    marginTop: 4,
  },
});
