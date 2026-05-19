"""Detect educational injury/soreness patterns from structured intake + free text."""

import re

from app.schemas import SymptomIntake, SwellingLevel, YesNo, YesNoNA

# Educational only — not diagnoses
PATTERNS = {
    "doms": {
        "category": "Delayed onset muscle soreness (DOMS) — educational",
        "confidence": "medium",
        "supporting_template": [
            "Soreness that worsened 24–72 hours after activity fits a common delayed muscle soreness pattern",
            "Able to bear weight with low–moderate pain and no red flags is often consistent with DOMS",
        ],
        "against_template": [
            "Sudden severe pain, major trauma, or neurologic symptoms would need clinician evaluation",
            "Pain persisting beyond 1–2 weeks without improvement warrants professional assessment",
        ],
        "conservative_care": [
            "Light movement and gentle stretching as tolerated",
            "Hydration and gradual return to sport over several days",
            "Heat or ice based on comfort — neither is proven superior for DOMS",
        ],
        "seek_care_if": [
            "Pain becomes severe or one-sided swelling appears",
            "Numbness, weakness, or inability to bear weight develops",
            "Symptoms do not improve after 7–10 days",
        ],
    },
    "acute_muscle_strain": {
        "category": "Acute muscle strain pattern — educational",
        "confidence": "medium",
        "supporting_template": [
            "Sudden onset during activity can be consistent with muscle fiber strain",
        ],
        "against_template": ["Clinical exam helps distinguish strain from other causes"],
        "conservative_care": ["Relative rest from aggravating activity", "Gentle range of motion"],
        "seek_care_if": ["Severe pain", "Large bruising", "Inability to use the limb normally"],
    },
    "groin_adductor_overuse": {
        "category": "Groin / adductor overuse pattern — educational",
        "confidence": "medium",
        "supporting_template": [
            "Groin soreness after cutting, kicking, or football can involve adductor or hip flexor irritation",
        ],
        "against_template": ["True hip joint pathology needs exam to rule out"],
        "conservative_care": ["Reduce sprinting and kicking volume", "Hip adductor strengthening when pain allows"],
        "seek_care_if": ["Groin pain with inability to bear weight", "Fever or night pain"],
    },
}


def _full_text(symptoms: SymptomIntake) -> str:
    parts = [
        symptoms.free_text_description.lower(),
        (symptoms.sub_region or "").replace("_", " "),
        symptoms.mechanism.value,
        symptoms.onset.value,
        symptoms.pain_quality.value,
    ]
    return " ".join(parts)


def _mentions_delayed_soreness(text: str) -> bool:
    patterns = [
        r"\bdoms\b",
        r"day after",
        r"days after",
        r"\d+\s*days?\s*ago",
        r"next day",
        r"delayed",
        r"late onset",
        r"felt fine.*(then|but|today)",
        r"today.*sore",
        r"super sore",
        r"muscle soreness",
        r"post[- ]?game",
        r"after (the )?game",
        r"after (football|soccer|running|workout|training|practice)",
    ]
    return any(re.search(p, text) for p in patterns)


def _mentions_sport(text: str) -> bool:
    sports = [
        "football",
        "soccer",
        "basketball",
        "running",
        "workout",
        "training",
        "practice",
        "lift",
        "lifting",
        "match",
        "game",
    ]
    return any(s in text for s in sports)


def detect_patterns(symptoms: SymptomIntake) -> list[dict]:
    """Return ordered educational pattern hints for retrieval and report generation."""
    text = _full_text(symptoms)
    found: list[tuple[int, str]] = []

    low_moderate_pain = symptoms.pain_severity <= 6
    no_neuro = (
        symptoms.numbness_or_tingling == YesNo.NO and symptoms.weakness == YesNo.NO
    )
    can_load = symptoms.able_to_bear_weight in (YesNoNA.YES, YesNoNA.NOT_APPLICABLE)
    mild_swelling = symptoms.swelling in (SwellingLevel.NONE, SwellingLevel.MILD)
    gradual_or_delayed = symptoms.onset.value == "gradual" or _mentions_delayed_soreness(text)

    doms_score = 0
    if gradual_or_delayed:
        doms_score += 2
    if _mentions_delayed_soreness(text):
        doms_score += 3
    if _mentions_sport(text) or symptoms.mechanism.value in (
        "contact_sport",
        "running",
        "overuse",
    ):
        doms_score += 2
    if low_moderate_pain:
        doms_score += 1
    if no_neuro and can_load and mild_swelling:
        doms_score += 2
    if symptoms.sub_region in ("hamstring", "quadriceps", "calf", "groin_hip", "groin"):
        doms_score += 1

    if doms_score >= 4:
        found.append((doms_score, "doms"))

    if "groin" in text and (_mentions_sport(text) or symptoms.sub_region and "groin" in symptoms.sub_region):
        found.append((3, "groin_adductor_overuse"))

    if symptoms.onset.value == "sudden" and symptoms.pain_severity >= 7 and not _mentions_delayed_soreness(text):
        found.append((2, "acute_muscle_strain"))

    found.sort(key=lambda x: x[0], reverse=True)
    results = []
    for score, key in found:
        meta = PATTERNS[key]
        confidence = meta["confidence"]
        if key == "doms" and score >= 7:
            confidence = "high"
        results.append(
            {
                "id": key,
                "category": meta["category"],
                "confidence": confidence,
                "supporting_clues": list(meta["supporting_template"]),
                "against_or_uncertain": list(meta["against_template"]),
                "conservative_care": list(meta["conservative_care"]),
                "seek_care_if": list(meta["seek_care_if"]),
            }
        )
    return results
