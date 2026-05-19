import { z } from "zod";

export const BODY_REGIONS = [
  "neck",
  "shoulder",
  "elbow",
  "wrist_hand",
  "lower_back",
  "hip",
  "knee",
  "ankle_foot",
] as const;

export const BODY_REGION_LABELS: Record<(typeof BODY_REGIONS)[number], string> = {
  neck: "Neck",
  shoulder: "Shoulder",
  elbow: "Elbow",
  wrist_hand: "Wrist / Hand",
  lower_back: "Lower Back",
  hip: "Hip",
  knee: "Knee",
  ankle_foot: "Ankle / Foot",
};

export const symptomIntakeSchema = z.object({
  selected_region: z.enum(BODY_REGIONS),
  sub_region: z.string().max(64).optional().nullable(),
  selected_side: z.enum(["left", "right", "both", "not_sure"]),
  onset: z.enum(["sudden", "gradual"]),
  mechanism: z.enum([
    "twist",
    "fall",
    "impact",
    "overuse",
    "lifting",
    "running",
    "contact_sport",
    "unknown",
  ]),
  pain_severity: z.number().min(1).max(10),
  pain_quality: z.enum(["sharp", "dull", "aching", "burning", "throbbing"]),
  swelling: z.enum(["none", "mild", "moderate", "severe"]),
  bruising: z.enum(["yes", "no"]),
  reduced_range_of_motion: z.enum(["yes", "no"]),
  numbness_or_tingling: z.enum(["yes", "no"]),
  weakness: z.enum(["yes", "no"]),
  able_to_bear_weight: z.enum(["yes", "no", "not_applicable"]),
  free_text_description: z.string().max(5000),
});

export const triageReportSchema = z.object({
  disclaimer: z.string(),
  selected_region: z.string(),
  selected_side: z.string(),
  likely_structures: z.array(
    z.object({
      name: z.string(),
      why_relevant: z.string(),
    })
  ),
  red_flags: z.array(
    z.object({
      flag: z.string(),
      present: z.boolean(),
      reason: z.string(),
      recommended_action: z.string(),
    })
  ),
  possible_categories: z.array(
    z.object({
      category: z.string(),
      supporting_clues: z.array(z.string()),
      against_or_uncertain: z.array(z.string()),
      confidence: z.enum(["low", "medium", "high"]),
    })
  ),
  follow_up_questions: z.array(z.string()),
  conservative_care: z.array(z.string()),
  seek_care_if: z.array(z.string()),
  uncertainty_notes: z.array(z.string()),
  retrieved_context: z.array(z.string()),
});

export type SymptomIntake = z.infer<typeof symptomIntakeSchema>;
export type TriageReport = z.infer<typeof triageReportSchema>;
export type BodyRegion = (typeof BODY_REGIONS)[number];

export const REQUIRED_DISCLAIMER =
  "This is not a medical diagnosis. Seek a licensed clinician for diagnosis or urgent care if symptoms are severe or worsening.";
