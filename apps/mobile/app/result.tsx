import { BODY_REGION_LABELS } from "@athleteaid/shared";
import { router } from "expo-router";
import { StyleSheet, Text, View } from "react-native";
import { useTriage } from "../src/context/TriageContext";
import {
  Card,
  ChecklistItem,
  ConfidenceChip,
  LargeTitle,
  PrimaryButton,
  Screen,
  SectionHeader,
  Subtitle,
} from "../src/components/ui";
import { COLORS, REQUIRED_DISCLAIMER } from "../src/constants";

function BulletSection({ title, items }: { title: string; items: string[] }) {
  if (!items.length) return null;
  return (
  <>
      <SectionHeader title={title} />
      <Card>
        {items.map((item, i) => (
          <ChecklistItem key={i} title={item} />
        ))}
      </Card>
    </>
  );
}

export default function ResultScreen() {
  const { report, hasUrgentRedFlags, region, bodySelection } = useTriage();

  if (!report) {
    return (
      <Screen style={styles.pad}>
        <LargeTitle>No report</LargeTitle>
        <PrimaryButton label="Home" onPress={() => router.replace("/")} variant="soft" />
      </Screen>
    );
  }

  const urgentFlags = report.red_flags.filter((f) => f.present);

  return (
    <Screen style={styles.pad}>
      {hasUrgentRedFlags && (
        <Card style={styles.alertCard} elevated>
          <Text style={styles.alertTitle}>Urgent red flags</Text>
          <Text style={styles.alertText}>
            Consider prompt medical evaluation. This app does not replace emergency care.
          </Text>
        </Card>
      )}

      <Card>
        <Text style={styles.disclaimer}>{REQUIRED_DISCLAIMER}</Text>
      </Card>

      <LargeTitle>Your report</LargeTitle>
      <Subtitle>
        {`${bodySelection?.label ?? (region ? BODY_REGION_LABELS[region] : report.selected_region)} · ${report.selected_side}`}
      </Subtitle>

      {urgentFlags.length > 0 && (
        <>
          <SectionHeader title="Red flags" />
          <Card>
            {urgentFlags.map((f, i) => (
              <View key={i} style={styles.flagItem}>
                <Text style={styles.flagName}>{f.flag}</Text>
                <Text style={styles.flagAction}>{f.recommended_action}</Text>
              </View>
            ))}
          </Card>
        </>
      )}

      <SectionHeader title="What you might be dealing with" />
      {report.possible_categories.map((c, i) => (
        <Card key={i} style={i === 0 ? styles.primaryCategory : undefined}>
          <Text style={styles.categoryName}>{c.category}</Text>
          <ConfidenceChip level={c.confidence} />
          {c.supporting_clues.map((clue, j) => (
            <ChecklistItem key={j} title={clue} />
          ))}
        </Card>
      ))}

      <SectionHeader title="Likely structures" />
      <Card>
        {report.likely_structures.map((s, i) => (
          <ChecklistItem key={i} title={s.name} description={s.why_relevant} />
        ))}
      </Card>

      <BulletSection title="Follow-up questions" items={report.follow_up_questions} />
      <BulletSection title="Self-care ideas" items={report.conservative_care} />
      <BulletSection title="Seek care if" items={report.seek_care_if} />
      <BulletSection title="Keep in mind" items={report.uncertainty_notes} />

      <PrimaryButton label="Done" onPress={() => router.replace("/")} variant="soft" />
      <PrimaryButton label="All sessions" onPress={() => router.push("/sessions")} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  pad: { paddingTop: 56 },
  alertCard: { borderWidth: 2, borderColor: COLORS.danger },
  alertTitle: { fontSize: 17, fontWeight: "700", color: COLORS.danger, marginBottom: 6 },
  alertText: { fontSize: 14, color: COLORS.foreground, lineHeight: 21 },
  disclaimer: { fontSize: 14, color: COLORS.muted, lineHeight: 21 },
  primaryCategory: { borderWidth: 2, borderColor: COLORS.primary },
  categoryName: { fontSize: 17, fontWeight: "700", color: COLORS.foreground, marginBottom: 4 },
  flagItem: { marginBottom: 14 },
  flagName: { fontWeight: "700", color: COLORS.danger, marginBottom: 4, fontSize: 15 },
  flagAction: { fontSize: 14, color: COLORS.muted, lineHeight: 20 },
});
