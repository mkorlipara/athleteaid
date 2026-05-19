import { router } from "expo-router";
import { StyleSheet, Text, View } from "react-native";
import { createSession } from "../src/api/client";
import { BUILD_STAMP } from "../src/buildStamp";
import {
  Card,
  CategoryRow,
  CategoryTile,
  ChecklistItem,
  FloatingPillButton,
  LargeTitle,
  Screen,
  SectionHeader,
  Subtitle,
} from "../src/components/ui";
import { REQUIRED_DISCLAIMER } from "../src/constants";
import { useTriage } from "../src/context/TriageContext";
import { theme } from "../src/theme";

export default function HomeScreen() {
  const { reset, setSessionId } = useTriage();

  async function startTriage() {
    reset();
    try {
      const { session_id } = await createSession();
      setSessionId(session_id);
    } catch {
      setSessionId("local-" + Date.now());
    }
    router.push("/body-map");
  }

  return (
    <Screen>
      <View style={styles.stamp}>
        <Text style={styles.stampText}>BUILD {BUILD_STAMP}</Text>
      </View>

      <LargeTitle>Explore</LargeTitle>
      <Subtitle>
        AthleteAid — educational injury guidance. Peach UI + black wireframe body on the next
        screen.
      </Subtitle>

      <CategoryRow>
        <CategoryTile label="Triage" icon="medkit" color="pink" selected onPress={startTriage} />
        <CategoryTile
          label="Sessions"
          icon="time-outline"
          color="blue"
          onPress={() => router.push("/sessions")}
        />
        <CategoryTile label="Safety" icon="shield-checkmark-outline" color="green" onPress={() => {}} />
        <CategoryTile label="Learn" icon="book-outline" color="orange" onPress={() => {}} />
      </CategoryRow>

      <SectionHeader title="Before you start" />
      <Card>
        <ChecklistItem
          title="Not a diagnosis"
          description="See a licensed clinician for medical decisions."
        />
        <ChecklistItem
          title="Wireframe body map"
          description="Step 1 uses your 3D mesh reference — drag to rotate, tap zones."
        />
        <ChecklistItem
          title="Red flags"
          description="Deterministic rules flag urgent symptoms."
          done
        />
      </Card>

      <FloatingPillButton label="Start injury triage" onPress={startTriage} />

      <View style={styles.disclaimerWrap}>
        <Subtitle>{REQUIRED_DISCLAIMER}</Subtitle>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  stamp: {
    alignSelf: "flex-start",
    backgroundColor: "#1A1A2E",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    marginBottom: 10,
  },
  stampText: {
    color: "#5ED4CE",
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 0.5,
  },
  disclaimerWrap: { marginTop: theme.spacing.lg, opacity: 0.85 },
});
