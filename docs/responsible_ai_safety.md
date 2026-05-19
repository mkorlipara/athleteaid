# Responsible AI & Safety

## Not a diagnosis tool

AthleteAid provides **educational triage** only. Copy and validators forbid phrasing like "you have a torn ACL."

## Red flag escalation

- `red_flag_service` is **deterministic** and heavily tested
- Urgent flags override general self-care in LLM prompts and UI banner
- Examples: cannot bear weight, deformity, cauda equina symptoms, chest pain

## Uncertainty

Reports must include `uncertainty_notes` and low/medium/high confidence on categories — never definitive diagnosis.

## Image limitations

MVP classifier is disabled. Future region model must not detect injuries, fractures, or swelling severity.

## Privacy

- Random upload filenames; no user-controlled paths
- Avoid logging full free-text in production (documented; implement in prod config)
- `.gitignore` excludes uploads and `.env`

## Prompt safety

- System prompt forbids diagnosis language
- Retrieved context bounds anatomy claims
- `report_validator` scans for diagnosis-like patterns

## Limitations

- Curated JSON is not exhaustive medical knowledge
- LLM may hallucinate without retrieval bounds — mitigated by validator + fallback
- Not for emergency use as sole decision aid
