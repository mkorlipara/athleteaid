import { symptomIntakeSchema } from "@athleteaid/shared";

describe("symptom intake", () => {
  it("validates knee intake", () => {
    const r = symptomIntakeSchema.safeParse({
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
    expect(r.success).toBe(true);
  });
});
