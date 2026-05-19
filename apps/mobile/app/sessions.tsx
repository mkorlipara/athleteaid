import { BODY_REGION_LABELS, type BodyRegion } from "@athleteaid/shared";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from "react-native";
import { listSessions } from "../src/api/client";
import { Card, LargeTitle, Screen, Subtitle } from "../src/components/ui";
import { COLORS } from "../src/constants";

type SessionRow = {
  session_id: string;
  created_at: string | null;
  selected_region: string | null;
  has_urgent_red_flags: boolean;
  has_report: boolean;
};

export default function SessionsScreen() {
  const [sessions, setSessions] = useState<SessionRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    listSessions()
      .then(setSessions)
      .catch(() => setError("Could not load sessions. Is the API running?"))
      .finally(() => setLoading(false));
  }, []);

  return (
    <Screen style={{ paddingTop: 56 }}>
      <LargeTitle>Sessions</LargeTitle>
      <Subtitle>Educational triage history on this device&apos;s backend.</Subtitle>
      {loading && <ActivityIndicator color={COLORS.primary} />}
      {error && <Text style={styles.error}>{error}</Text>}
      {!loading && !error && sessions.length === 0 && (
        <Card>
          <Text style={styles.empty}>No sessions yet. Start a triage from the home screen.</Text>
        </Card>
      )}
      {sessions.map((s) => (
        <Pressable key={s.session_id} onPress={() => router.push(`/result?session=${s.session_id}`)}>
          <Card>
            <Text style={styles.region}>
              {s.selected_region && s.selected_region in BODY_REGION_LABELS
                ? BODY_REGION_LABELS[s.selected_region as BodyRegion]
                : s.selected_region ?? "Unknown region"}
            </Text>
            <Text style={styles.date}>
              {s.created_at ? new Date(s.created_at).toLocaleString() : "—"}
            </Text>
            {s.has_urgent_red_flags && (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>Red flags</Text>
              </View>
            )}
            {!s.has_report && <Text style={styles.meta}>No report yet</Text>}
          </Card>
        </Pressable>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  error: { color: COLORS.danger, marginBottom: 12 },
  empty: { color: COLORS.muted, fontSize: 15 },
  region: { fontSize: 17, fontWeight: "600", color: COLORS.foreground },
  date: { fontSize: 14, color: COLORS.muted, marginTop: 4 },
  meta: { fontSize: 13, color: COLORS.muted, marginTop: 4 },
  badge: {
    alignSelf: "flex-start",
    backgroundColor: COLORS.dangerBg,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    marginTop: 8,
  },
  badgeText: { color: COLORS.danger, fontSize: 12, fontWeight: "600" },
});
