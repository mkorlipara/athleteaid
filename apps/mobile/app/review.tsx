import { BODY_REGION_LABELS, symptomIntakeSchema } from "@athleteaid/shared";
import { router } from "expo-router";
import { useState } from "react";
import { Alert, Image, StyleSheet, Text } from "react-native";
import { submitTriage } from "../src/api/client";
import { useTriage } from "../src/context/TriageContext";
import {
  Card,
  LargeTitle,
  PrimaryButton,
  Screen,
  StepPill,
  Subtitle,
} from "../src/components/ui";
import { COLORS } from "../src/constants";

export default function ReviewScreen() {
  const {
    sessionId,
    region,
    bodySelection,
    side,
    symptoms,
    photoUri,
    imageMetadata,
    setReport,
    updateSymptoms,
  } = useTriage();
  const [loading, setLoading] = useState(false);

  async function submit() {
    const payload = {
      selected_region: region!,
      sub_region: symptoms.sub_region ?? null,
      selected_side: side!,
      onset: symptoms.onset ?? "gradual",
      mechanism: symptoms.mechanism ?? "unknown",
      pain_severity: symptoms.pain_severity ?? 5,
      pain_quality: symptoms.pain_quality ?? "aching",
      swelling: symptoms.swelling ?? "none",
      bruising: symptoms.bruising ?? "no",
      reduced_range_of_motion: symptoms.reduced_range_of_motion ?? "no",
      numbness_or_tingling: symptoms.numbness_or_tingling ?? "no",
      weakness: symptoms.weakness ?? "no",
      able_to_bear_weight: symptoms.able_to_bear_weight ?? "not_applicable",
      free_text_description: symptoms.free_text_description ?? "",
    };
    const parsed = symptomIntakeSchema.safeParse(payload);
    if (!parsed.success) {
      Alert.alert("Incomplete", "Go back and complete symptom fields.");
      return;
    }
    updateSymptoms(parsed.data);
    setLoading(true);
    try {
      const sid =
        sessionId && !sessionId.startsWith("local-") ? sessionId : undefined;
      const result = await submitTriage(sid ?? "", parsed.data, imageMetadata ?? undefined);
      setReport(result.report, result.has_urgent_red_flags);
      router.replace("/result");
    } catch (e) {
      Alert.alert(
        "Could not submit",
        e instanceof Error ? e.message : "Check that the API is running and EXPO_PUBLIC_API_BASE_URL is set."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <Screen style={{ paddingTop: 56 }}>
      <StepPill current={4} total={4} />
      <LargeTitle>Review</LargeTitle>
      <Subtitle>Confirm before generating your educational report.</Subtitle>
      <Card>
        <Text style={styles.row}>
          <Text style={styles.label}>Area: </Text>
          {bodySelection?.label ?? (region ? BODY_REGION_LABELS[region] : "—")}
        </Text>
        <Text style={styles.row}>
          <Text style={styles.label}>Side: </Text>
          {side ?? "—"}
        </Text>
        <Text style={styles.row}>
          <Text style={styles.label}>Pain: </Text>
          {symptoms.pain_severity ?? "?"}/10 — {symptoms.pain_quality ?? "?"}
        </Text>
        {symptoms.free_text_description ? (
          <Text style={styles.row}>{symptoms.free_text_description}</Text>
        ) : null}
      </Card>
      {photoUri ? (
        <Image source={{ uri: photoUri }} style={styles.preview} accessibilityLabel="Attached photo" />
      ) : null}
      <PrimaryButton label="Get my report" onPress={submit} loading={loading} variant="soft" />
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { fontSize: 15, color: COLORS.foreground, marginBottom: 8, lineHeight: 22 },
  label: { fontWeight: "600" },
  preview: { width: "100%", height: 160, borderRadius: 12, marginBottom: 16 },
});
