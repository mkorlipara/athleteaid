import { router } from "expo-router";
import { useState } from "react";
import { Alert, Pressable, StyleSheet, Text, View } from "react-native";
import { symptomIntakeSchema } from "@athleteaid/shared";
import { useTriage } from "../src/context/TriageContext";
import {
  Card,
  LabeledInput,
  LargeTitle,
  OptionRow,
  PrimaryButton,
  Screen,
  StepPill,
  Subtitle,
} from "../src/components/ui";
import { COLORS } from "../src/constants";

export default function SymptomsScreen() {
  const { region, side, symptoms, bodySelection, updateSymptoms } = useTriage();
  const [painSeverity, setPainSeverity] = useState(symptoms.pain_severity ?? 5);

  const showWeight =
    region === "knee" || region === "ankle_foot" || region === "hip";

  function continueNext() {
    const payload = {
      selected_region: region!,
      sub_region: symptoms.sub_region ?? null,
      selected_side: side!,
      onset: symptoms.onset ?? "gradual",
      mechanism: symptoms.mechanism ?? "unknown",
      pain_severity: painSeverity,
      pain_quality: symptoms.pain_quality ?? "aching",
      swelling: symptoms.swelling ?? "none",
      bruising: symptoms.bruising ?? "no",
      reduced_range_of_motion: symptoms.reduced_range_of_motion ?? "no",
      numbness_or_tingling: symptoms.numbness_or_tingling ?? "no",
      weakness: symptoms.weakness ?? "no",
      able_to_bear_weight: symptoms.able_to_bear_weight ?? (showWeight ? "yes" : "not_applicable"),
      free_text_description: symptoms.free_text_description ?? "",
    };
    const parsed = symptomIntakeSchema.safeParse(payload);
    if (!parsed.success) {
      Alert.alert("Check your answers", "Please complete all symptom fields.");
      return;
    }
    updateSymptoms(parsed.data);
    router.push("/photo");
  }

  return (
    <Screen style={{ paddingTop: 56 }}>
      <StepPill current={2} total={4} />
      <LargeTitle>Symptoms</LargeTitle>
      {bodySelection ? <Subtitle>{`Area: ${bodySelection.label}`}</Subtitle> : null}
      <Card>
      <OptionRow
        label="Onset"
        options={[
          { value: "sudden" as const, label: "Sudden" },
          { value: "gradual" as const, label: "Gradual" },
        ]}
        value={symptoms.onset}
        onChange={(v) => updateSymptoms({ onset: v })}
      />
      <OptionRow
        label="Mechanism"
        options={[
          { value: "twist" as const, label: "Twist" },
          { value: "fall" as const, label: "Fall" },
          { value: "impact" as const, label: "Impact" },
          { value: "overuse" as const, label: "Overuse" },
          { value: "lifting" as const, label: "Lifting" },
          { value: "running" as const, label: "Running" },
          { value: "contact_sport" as const, label: "Contact" },
          { value: "unknown" as const, label: "Unknown" },
        ]}
        value={symptoms.mechanism}
        onChange={(v) => updateSymptoms({ mechanism: v })}
      />
      <View style={styles.field}>
        <Text style={styles.severityLabel}>Pain severity: {painSeverity}/10</Text>
        <View style={styles.severityRow}>
          {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
            <Pressable
              key={n}
              style={[styles.severityBtn, painSeverity === n && styles.severityBtnOn]}
              onPress={() => {
                setPainSeverity(n);
                updateSymptoms({ pain_severity: n });
              }}
              accessibilityLabel={`Pain level ${n}`}
            >
              <Text style={[styles.severityText, painSeverity === n && styles.severityTextOn]}>
                {n}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>
      <OptionRow
        label="Pain quality"
        options={[
          { value: "sharp" as const, label: "Sharp" },
          { value: "dull" as const, label: "Dull" },
          { value: "aching" as const, label: "Aching" },
          { value: "burning" as const, label: "Burning" },
          { value: "throbbing" as const, label: "Throbbing" },
        ]}
        value={symptoms.pain_quality}
        onChange={(v) => updateSymptoms({ pain_quality: v })}
      />
      <OptionRow
        label="Swelling"
        options={[
          { value: "none" as const, label: "None" },
          { value: "mild" as const, label: "Mild" },
          { value: "moderate" as const, label: "Moderate" },
          { value: "severe" as const, label: "Severe" },
        ]}
        value={symptoms.swelling}
        onChange={(v) => updateSymptoms({ swelling: v })}
      />
      <OptionRow
        label="Bruising?"
        options={[
          { value: "yes" as const, label: "Yes" },
          { value: "no" as const, label: "No" },
        ]}
        value={symptoms.bruising}
        onChange={(v) => updateSymptoms({ bruising: v })}
      />
      <OptionRow
        label="Reduced range of motion?"
        options={[
          { value: "yes" as const, label: "Yes" },
          { value: "no" as const, label: "No" },
        ]}
        value={symptoms.reduced_range_of_motion}
        onChange={(v) => updateSymptoms({ reduced_range_of_motion: v })}
      />
      <OptionRow
        label="Numbness or tingling?"
        options={[
          { value: "yes" as const, label: "Yes" },
          { value: "no" as const, label: "No" },
        ]}
        value={symptoms.numbness_or_tingling}
        onChange={(v) => updateSymptoms({ numbness_or_tingling: v })}
      />
      <OptionRow
        label="Weakness?"
        options={[
          { value: "yes" as const, label: "Yes" },
          { value: "no" as const, label: "No" },
        ]}
        value={symptoms.weakness}
        onChange={(v) => updateSymptoms({ weakness: v })}
      />
      {showWeight && (
        <OptionRow
          label="Able to bear weight?"
          options={[
            { value: "yes" as const, label: "Yes" },
            { value: "no" as const, label: "No" },
            { value: "not_applicable" as const, label: "N/A" },
          ]}
          value={symptoms.able_to_bear_weight}
          onChange={(v) => updateSymptoms({ able_to_bear_weight: v })}
        />
      )}
      </Card>
      <Card>
      <LabeledInput
        label="Tell us what happened"
        value={symptoms.free_text_description ?? ""}
        onChangeText={(t) => updateSymptoms({ free_text_description: t })}
        multiline
        placeholder="e.g. Played football 2 days ago, felt fine yesterday, today very sore in hamstrings..."
      />
      </Card>
      <PrimaryButton label="Continue" onPress={continueNext} variant="soft" />
    </Screen>
  );
}

const styles = StyleSheet.create({
  field: { marginBottom: 20 },
  severityLabel: { fontSize: 15, fontWeight: "600", color: COLORS.foreground, marginBottom: 8 },
  severityRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  severityBtn: {
    width: 40,
    height: 44,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: COLORS.inputBg,
  },
  severityBtnOn: { backgroundColor: COLORS.primary },
  severityText: { fontSize: 15, color: COLORS.foreground },
  severityTextOn: { color: "#fff", fontWeight: "600" },
});
