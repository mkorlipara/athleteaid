import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import React from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type ViewStyle,
} from "react-native";
import { COLORS, SHADOW } from "../constants";
import { ScreenBackground } from "./ScreenBackground";
import { theme } from "../theme";

export function Screen({ children, style }: { children: React.ReactNode; style?: ViewStyle }) {
  return (
    <ScreenBackground>
      <ScrollView
        style={styles.screen}
        contentContainerStyle={[styles.content, style]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {children}
      </ScrollView>
    </ScreenBackground>
  );
}

export function LargeTitle({ children }: { children: string }) {
  return <Text style={styles.largeTitle}>{children}</Text>;
}

export function Title({ children }: { children: string }) {
  return <Text style={styles.title}>{children}</Text>;
}

export function Subtitle({ children }: { children: string }) {
  return <Text style={styles.subtitle}>{children}</Text>;
}

export function SectionHeader({
  title,
  actionLabel,
  onAction,
}: {
  title: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <View style={styles.sectionHeader}>
      <Text style={styles.sectionHeaderTitle}>{title}</Text>
      {actionLabel && onAction ? (
        <Pressable onPress={onAction} hitSlop={8}>
          <Text style={styles.sectionLink}>{actionLabel}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

export function Card({
  children,
  style,
  elevated = true,
}: {
  children: React.ReactNode;
  style?: ViewStyle;
  elevated?: boolean;
}) {
  return (
    <View style={[styles.card, elevated && SHADOW.card, style]}>
      {children}
    </View>
  );
}

export type CategoryColor = "pink" | "orange" | "blue" | "green" | "teal";

const CAT_STYLES: Record<
  CategoryColor,
  { bg: string; icon: string }
> = {
  pink: { bg: COLORS.catPinkBg, icon: COLORS.catPink },
  orange: { bg: COLORS.catOrangeBg, icon: COLORS.catOrange },
  blue: { bg: COLORS.catBlueBg, icon: COLORS.catBlue },
  green: { bg: COLORS.catGreenBg, icon: COLORS.catGreen },
  teal: { bg: COLORS.catTealBg, icon: COLORS.catTeal },
};

/** Rounded square category tile like reference app */
export function CategoryTile({
  label,
  icon,
  color = "teal",
  selected,
  onPress,
}: {
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  color?: CategoryColor;
  selected?: boolean;
  onPress: () => void;
}) {
  const c = CAT_STYLES[color];
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.categoryTile,
        selected && styles.categoryTileSelected,
        pressed && { opacity: 0.92, transform: [{ scale: 0.97 }] },
      ]}
      accessibilityRole="button"
      accessibilityState={{ selected }}
    >
      <View style={[styles.categoryIconBox, { backgroundColor: c.bg }]}>
        <Ionicons name={icon} size={26} color={c.icon} />
      </View>
      <Text style={[styles.categoryLabel, selected && styles.categoryLabelSelected]}>{label}</Text>
    </Pressable>
  );
}

export function ChecklistItem({
  title,
  description,
  done,
}: {
  title: string;
  description?: string;
  done?: boolean;
}) {
  return (
    <View style={styles.checklistRow}>
      <View style={[styles.checklistDot, done && styles.checklistDotDone]}>
        {done ? <Ionicons name="checkmark" size={12} color={COLORS.primary} /> : null}
      </View>
      <View style={styles.checklistText}>
        <Text style={styles.checklistTitle}>{title}</Text>
        {description ? <Text style={styles.checklistDesc}>{description}</Text> : null}
      </View>
    </View>
  );
}

export function FeatureCard({
  title,
  description,
  icon,
  onPress,
  selected,
  compact,
  color = "teal",
}: {
  title: string;
  description?: string;
  icon?: keyof typeof Ionicons.glyphMap;
  onPress?: () => void;
  selected?: boolean;
  compact?: boolean;
  color?: CategoryColor;
}) {
  const c = CAT_STYLES[color];
  const inner = (
    <>
      {icon && (
        <View style={[styles.featureIconWrap, { backgroundColor: c.bg }]}>
          <Ionicons name={icon} size={22} color={c.icon} />
        </View>
      )}
      <Text style={styles.featureTitle}>{title}</Text>
      {description && !compact ? (
        <Text style={styles.featureDesc} numberOfLines={2}>
          {description}
        </Text>
      ) : null}
    </>
  );

  if (onPress) {
    return (
      <Pressable
        onPress={onPress}
        style={({ pressed }) => [
          styles.featureCard,
          selected && styles.featureCardSelected,
          SHADOW.soft,
          pressed && styles.featureCardPressed,
          compact && styles.featureCardCompact,
        ]}
      >
        {inner}
      </Pressable>
    );
  }
  return (
    <View style={[styles.featureCard, SHADOW.soft, compact && styles.featureCardCompact]}>
      {inner}
    </View>
  );
}

export function StepPill({ current, total }: { current: number; total: number }) {
  return (
    <View style={styles.stepPill}>
      <Text style={styles.stepPillText}>
        {current} of {total}
      </Text>
    </View>
  );
}

export function Badge({ label, tone = "default" }: { label: string; tone?: "default" | "danger" }) {
  return (
    <View style={[styles.badge, tone === "danger" && styles.badgeDanger]}>
      <Text style={[styles.badgeText, tone === "danger" && styles.badgeTextDanger]}>{label}</Text>
    </View>
  );
}

export function PrimaryButton({
  label,
  onPress,
  disabled,
  loading,
  icon,
  variant = "solid",
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  loading?: boolean;
  icon?: keyof typeof Ionicons.glyphMap;
  variant?: "solid" | "soft";
}) {
  return (
    <Pressable
      style={({ pressed }) => [
        variant === "soft" ? styles.btnSoft : styles.btn,
        (disabled || loading) && styles.btnDisabled,
        pressed && !disabled && styles.btnPressed,
      ]}
      onPress={onPress}
      disabled={disabled || loading}
      accessibilityRole="button"
    >
      {loading ? (
        <ActivityIndicator color={variant === "soft" ? COLORS.primary : "#fff"} />
      ) : (
        <View style={styles.btnRow}>
          {icon && (
            <Ionicons
              name={icon}
              size={20}
              color={variant === "soft" ? COLORS.primary : "#fff"}
              style={styles.btnIcon}
            />
          )}
          <Text style={variant === "soft" ? styles.btnSoftText : styles.btnText}>{label}</Text>
        </View>
      )}
    </Pressable>
  );
}

/** Floating pill CTA like "How can I help?" */
export function FloatingPillButton({
  label,
  onPress,
  loading,
}: {
  label: string;
  onPress: () => void;
  loading?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.floatingPill, SHADOW.float, pressed && { opacity: 0.95 }]}
      accessibilityRole="button"
    >
      <View style={styles.floatingOrb}>
        <LinearGradientOrb />
      </View>
      {loading ? (
        <ActivityIndicator color={COLORS.primary} />
      ) : (
        <Text style={styles.floatingPillText}>{label}</Text>
      )}
    </Pressable>
  );
}

function LinearGradientOrb() {
  return (
    <LinearGradient
      colors={["#FF6B9D", "#6BA3FF", "#5CD68A", "#FF9F5A"]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.orbGradient}
    />
  );
}

export function SecondaryButton({
  label,
  onPress,
  icon,
}: {
  label: string;
  onPress: () => void;
  icon?: keyof typeof Ionicons.glyphMap;
}) {
  return (
    <Pressable style={[styles.btnSecondary, SHADOW.soft]} onPress={onPress} accessibilityRole="button">
      <View style={styles.btnRow}>
        {icon && <Ionicons name={icon} size={18} color={COLORS.primary} style={styles.btnIcon} />}
        <Text style={styles.btnSecondaryText}>{label}</Text>
      </View>
    </Pressable>
  );
}

export function GhostButton({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={styles.ghostBtn} accessibilityRole="button">
      <View style={styles.ghostIcon}>
        <Ionicons name="chevron-back" size={18} color={COLORS.foreground} />
      </View>
      <Text style={styles.ghostText}>{label}</Text>
    </Pressable>
  );
}

export function OptionRow<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: { value: T; label: string }[];
  value: T | undefined;
  onChange: (v: T) => void;
}) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.options}>
        {options.map((opt) => (
          <Pressable
            key={opt.value}
            style={[styles.option, value === opt.value && styles.optionSelected]}
            onPress={() => onChange(opt.value)}
            accessibilityRole="radio"
            accessibilityState={{ selected: value === opt.value }}
          >
            <Text style={[styles.optionText, value === opt.value && styles.optionTextSelected]}>
              {opt.label}
            </Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

export function LabeledInput({
  label,
  value,
  onChangeText,
  multiline,
  placeholder,
}: {
  label: string;
  value: string;
  onChangeText: (t: string) => void;
  multiline?: boolean;
  placeholder?: string;
}) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        style={[styles.input, multiline && styles.inputMulti]}
        value={value}
        onChangeText={onChangeText}
        multiline={multiline}
        placeholder={placeholder}
        placeholderTextColor={COLORS.mutedLight}
        accessibilityLabel={label}
      />
    </View>
  );
}

export function CategoryRow({ children }: { children: React.ReactNode }) {
  return <View style={styles.categoryRow}>{children}</View>;
}

export function ConfidenceChip({ level }: { level: "low" | "medium" | "high" }) {
  const colors =
    level === "high"
      ? { bg: COLORS.catGreenBg, text: COLORS.catGreen }
      : level === "medium"
        ? { bg: COLORS.catOrangeBg, text: COLORS.catOrange }
        : { bg: COLORS.inputBg, text: COLORS.muted };
  return (
    <View style={[styles.confidenceChip, { backgroundColor: colors.bg }]}>
      <Text style={[styles.confidenceText, { color: colors.text }]}>{level} confidence</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { padding: 20, paddingBottom: 56 },
  largeTitle: {
    fontSize: 34,
    fontWeight: "700",
    color: COLORS.foreground,
    letterSpacing: -0.8,
    marginBottom: 6,
  },
  title: {
    fontSize: 26,
    fontWeight: "700",
    color: COLORS.foreground,
    marginBottom: 8,
    letterSpacing: -0.4,
  },
  subtitle: {
    fontSize: 15,
    color: COLORS.muted,
    marginBottom: theme.spacing.lg,
    lineHeight: 22,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 14,
    marginTop: 8,
  },
  sectionHeaderTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: COLORS.foreground,
    letterSpacing: -0.3,
  },
  sectionLink: {
    fontSize: 15,
    fontWeight: "600",
    color: COLORS.link,
  },
  card: {
    backgroundColor: COLORS.card,
    borderRadius: theme.radius.lg,
    padding: theme.spacing.md,
    marginBottom: theme.spacing.md,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.65)",
  },
  categoryTile: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 6,
    borderRadius: theme.radius.lg,
    backgroundColor: "rgba(255,255,255,0.5)",
  },
  categoryTileSelected: {
    backgroundColor: COLORS.card,
    ...SHADOW.tile,
  },
  categoryIconBox: {
    width: 56,
    height: 56,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  categoryLabel: {
    fontSize: 13,
    fontWeight: "600",
    color: COLORS.muted,
  },
  categoryLabelSelected: {
    color: COLORS.foreground,
  },
  categoryRow: {
    flexDirection: "row",
    gap: 8,
    marginBottom: theme.spacing.lg,
  },
  checklistRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: 16,
    gap: 12,
  },
  checklistDot: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: COLORS.mutedLight,
    borderStyle: "dashed",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 2,
  },
  checklistDotDone: {
    borderStyle: "solid",
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primarySoft,
  },
  checklistText: { flex: 1 },
  checklistTitle: {
    fontSize: 15,
    fontWeight: "600",
    color: COLORS.foreground,
    marginBottom: 2,
  },
  checklistDesc: {
    fontSize: 13,
    color: COLORS.muted,
    lineHeight: 18,
  },
  featureCard: {
    flex: 1,
    minWidth: "46%",
    backgroundColor: COLORS.card,
    borderRadius: theme.radius.lg,
    padding: 14,
    minHeight: 100,
  },
  featureCardCompact: { minHeight: 72, padding: 12 },
  featureCardSelected: {
    borderWidth: 2,
    borderColor: COLORS.primary,
  },
  featureCardPressed: { opacity: 0.94, transform: [{ scale: 0.98 }] },
  featureIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 10,
  },
  featureTitle: { fontSize: 15, fontWeight: "600", color: COLORS.foreground },
  featureDesc: { fontSize: 13, color: COLORS.muted, marginTop: 4, lineHeight: 18 },
  stepPill: {
    alignSelf: "flex-start",
    backgroundColor: COLORS.card,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: theme.radius.pill,
    marginBottom: 10,
    ...SHADOW.soft,
  },
  stepPillText: { fontSize: 12, fontWeight: "600", color: COLORS.muted },
  badge: {
    alignSelf: "flex-start",
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: theme.radius.pill,
    backgroundColor: COLORS.primarySoft,
    marginBottom: 10,
  },
  badgeDanger: { backgroundColor: COLORS.dangerBg },
  badgeText: { fontSize: 12, fontWeight: "600", color: COLORS.primary },
  badgeTextDanger: { color: COLORS.danger },
  btn: {
    backgroundColor: COLORS.primary,
    paddingVertical: 17,
    borderRadius: theme.radius.pill,
    alignItems: "center",
    marginTop: 10,
    minHeight: 56,
    justifyContent: "center",
    ...SHADOW.soft,
  },
  btnSoft: {
    backgroundColor: COLORS.primarySoft,
    paddingVertical: 17,
    borderRadius: theme.radius.pill,
    alignItems: "center",
    marginTop: 10,
    minHeight: 56,
    justifyContent: "center",
  },
  btnSoftText: { color: COLORS.primary, fontSize: 17, fontWeight: "600" },
  btnPressed: { opacity: 0.92 },
  btnDisabled: { opacity: 0.45 },
  btnRow: { flexDirection: "row", alignItems: "center" },
  btnIcon: { marginRight: 8 },
  btnText: { color: COLORS.primaryForeground, fontSize: 17, fontWeight: "600" },
  floatingPill: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "center",
    backgroundColor: COLORS.card,
    paddingVertical: 14,
    paddingHorizontal: 22,
    borderRadius: theme.radius.pill,
    marginTop: 20,
    gap: 12,
    minWidth: "85%",
    justifyContent: "center",
  },
  floatingOrb: {
    width: 32,
    height: 32,
    borderRadius: 16,
    overflow: "hidden",
  },
  orbGradient: { flex: 1 },
  floatingPillText: {
    fontSize: 16,
    fontWeight: "600",
    color: COLORS.foreground,
  },
  btnSecondary: {
    paddingVertical: 15,
    alignItems: "center",
    marginTop: 10,
    borderRadius: theme.radius.pill,
    backgroundColor: COLORS.card,
  },
  btnSecondaryText: { color: COLORS.primary, fontSize: 16, fontWeight: "600" },
  ghostBtn: { flexDirection: "row", alignItems: "center", marginBottom: 14, gap: 6 },
  ghostIcon: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: COLORS.card,
    alignItems: "center",
    justifyContent: "center",
    ...SHADOW.soft,
  },
  ghostText: { color: COLORS.foreground, fontSize: 16, fontWeight: "600" },
  field: { marginBottom: theme.spacing.md },
  label: { fontSize: 15, fontWeight: "600", color: COLORS.foreground, marginBottom: 10 },
  options: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  option: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: theme.radius.pill,
    backgroundColor: COLORS.card,
    minHeight: 44,
    justifyContent: "center",
    ...SHADOW.soft,
  },
  optionSelected: { backgroundColor: COLORS.primary },
  optionText: { fontSize: 14, color: COLORS.foreground, fontWeight: "500" },
  optionTextSelected: { color: COLORS.primaryForeground, fontWeight: "600" },
  input: {
    borderRadius: theme.radius.md,
    padding: 16,
    fontSize: 16,
    backgroundColor: COLORS.inputBg,
    color: COLORS.foreground,
    minHeight: 52,
  },
  inputMulti: { minHeight: 120, textAlignVertical: "top", borderRadius: theme.radius.lg },
  confidenceChip: {
    alignSelf: "flex-start",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: theme.radius.pill,
    marginTop: 6,
  },
  confidenceText: { fontSize: 12, fontWeight: "600", textTransform: "capitalize" },
});
