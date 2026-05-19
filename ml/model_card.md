# AthleteAid Body-Region Classifier (Future)

## Intended use

Broad anatomical region suggestion from user-uploaded photos to pre-fill the body map (e.g., knee vs ankle). Educational UX aid only.

## Not intended for

- Diagnosis of injury or medical condition
- Detection of fractures, tears, dislocations, or swelling severity
- Emergency triage decisions without clinician involvement

## Dataset (planned)

- Curated, consented athletic injury area images with region labels only
- Classes: shoulder, elbow, wrist_hand, knee, ankle_foot, back, unknown

## Metrics (planned)

- Top-1 region accuracy on held-out set
- Calibration and unknown-class rejection rate

## Limitations

- Lighting, skin tone, angle, and clothing affect performance
- Region labels are coarse; side (left/right) not inferred in V1

## Bias and failure modes

- Underrepresentation in training data may reduce accuracy for some skin tones and body types
- Tattoos, braces, and bandages may confuse the model

## Safety

- Model output must never override deterministic red-flag rules
- Always show disclaimer; never present output as diagnosis
