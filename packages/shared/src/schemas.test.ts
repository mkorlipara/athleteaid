import { describe, expect, it } from "vitest";
import { symptomIntakeSchema } from "./schemas";

describe("symptomIntakeSchema", () => {
  it("validates minimal valid intake", () => {
    const result = symptomIntakeSchema.safeParse({
      selected_region: "knee",
      selected_side: "left",
      onset: "sudden",
      mechanism: "twist",
      pain_severity: 5,
      pain_quality: "sharp",
      swelling: "mild",
      bruising: "no",
      reduced_range_of_motion: "no",
      numbness_or_tingling: "no",
      weakness: "no",
      able_to_bear_weight: "yes",
      free_text_description: "",
    });
    expect(result.success).toBe(true);
  });

  it("rejects invalid region", () => {
    const result = symptomIntakeSchema.safeParse({
      selected_region: "toe",
      selected_side: "left",
      onset: "sudden",
      mechanism: "unknown",
      pain_severity: 5,
      pain_quality: "sharp",
      swelling: "none",
      bruising: "no",
      reduced_range_of_motion: "no",
      numbness_or_tingling: "no",
      weakness: "no",
      able_to_bear_weight: "yes",
      free_text_description: "",
    });
    expect(result.success).toBe(false);
  });
});
