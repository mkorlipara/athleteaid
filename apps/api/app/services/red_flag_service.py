"""Deterministic red-flag screening — no LLM."""

import json
from pathlib import Path

from app.schemas import RedFlagItem, SwellingLevel, SymptomIntake, YesNo, YesNoNA

DATA_PATH = Path(__file__).resolve().parent.parent / "data" / "red_flags.json"

LOWER_LIMB_REGIONS = {"knee", "ankle_foot", "hip"}


def _load_rules() -> list[dict]:
    with open(DATA_PATH, encoding="utf-8") as f:
        return json.load(f)


def _text_blob(symptoms: SymptomIntake) -> str:
    parts = [
        symptoms.free_text_description.lower(),
        symptoms.mechanism.value,
        symptoms.onset.value,
        symptoms.swelling.value,
        symptoms.pain_quality.value,
    ]
    return " ".join(parts)


def _symptom_field_triggers(symptoms: SymptomIntake) -> list[tuple[str, str, bool]]:
    """Return (rule_id, reason, triggered) from structured fields."""
    triggers: list[tuple[str, str, bool]] = []

    if symptoms.numbness_or_tingling == YesNo.YES:
        triggers.append(
            (
                "numbness_weakness",
                "User reported numbness or tingling.",
                True,
            )
        )
    if symptoms.weakness == YesNo.YES:
        triggers.append(
            (
                "numbness_weakness",
                "User reported weakness.",
                True,
            )
        )
    if symptoms.swelling == SwellingLevel.SEVERE:
        triggers.append(
            (
                "rapid_swelling",
                "User reported severe swelling.",
                True,
            )
        )
    if (
        symptoms.selected_region in LOWER_LIMB_REGIONS
        and symptoms.able_to_bear_weight == YesNoNA.NO
    ):
        triggers.append(
            (
                "cannot_bear_weight",
                "User cannot bear weight on affected lower limb.",
                True,
            )
        )
    if symptoms.pain_severity >= 8 and symptoms.onset.value == "sudden":
        if symptoms.mechanism.value in ("fall", "impact", "contact_sport"):
            triggers.append(
                (
                    "severe_pain_trauma",
                    "Severe pain (8+) after traumatic mechanism.",
                    True,
                )
            )

    free = symptoms.free_text_description.lower()
    if symptoms.selected_region == "lower_back":
        for kw in ("bladder", "bowel", "incontinence", "retention", "saddle"):
            if kw in free:
                triggers.append(
                    (
                        "cauda_equina",
                        f"Back pain with concerning symptom mentioned: {kw}.",
                        True,
                    )
                )
                break

    for kw in ("chest pain", "trouble breathing", "shortness of breath", "can't breathe"):
        if kw in free:
            triggers.append(
                (
                    "chest_breathing",
                    f"Concerning symptom mentioned: {kw}.",
                    True,
                )
            )
            break

    for kw in ("fever", "chills"):
        if kw in free and ("joint" in free or "swelling" in free or symptoms.swelling.value != "none"):
            triggers.append(
                (
                    "fever_joint",
                    "Fever mentioned with joint or swelling symptoms.",
                    True,
                )
            )
            break

    for kw in ("deformity", "bent", "out of place", "dislocated"):
        if kw in free:
            triggers.append(
                (
                    "major_deformity",
                    f"Possible deformity described: '{kw}'.",
                    True,
                )
            )
            break

    return triggers


def _keyword_triggers(symptoms: SymptomIntake, rules: list[dict]) -> list[tuple[str, str, bool]]:
    blob = _text_blob(symptoms)
    region = symptoms.selected_region
    found: list[tuple[str, str, bool]] = []

    for rule in rules:
        rule_regions = rule.get("regions", ["all"])
        if "all" not in rule_regions and region not in rule_regions:
            continue
        for kw in rule.get("keywords", []):
            if kw.lower() in blob:
                found.append((rule["id"], f"Matched keyword: '{kw}'.", True))
                break
    return found


def screen_red_flags(symptoms: SymptomIntake) -> tuple[list[RedFlagItem], bool]:
    """
    Screen symptoms for urgent red flags.
    Returns (red_flag_items, has_urgent).
    """
    rules = {r["id"]: r for r in _load_rules()}
    triggered: dict[str, tuple[str, bool]] = {}

    for rule_id, reason, is_triggered in _symptom_field_triggers(symptoms):
        if is_triggered:
            triggered[rule_id] = (reason, True)

    for rule_id, reason, is_triggered in _keyword_triggers(symptoms, list(rules.values())):
        if is_triggered:
            prev = triggered.get(rule_id)
            if not prev or len(reason) > len(prev[0]):
                triggered[rule_id] = (reason, True)

    items: list[RedFlagItem] = []
    has_urgent = False

    for rule_id, rule in rules.items():
        present = rule_id in triggered
        reason = triggered[rule_id][0] if present else "Not indicated from current intake."
        action = (
            rule["recommended_action"]
            if present
            else "No urgent red flag identified from this rule; continue monitoring."
        )
        if present and rule.get("urgent"):
            has_urgent = True
        items.append(
            RedFlagItem(
                flag=rule["label"],
                present=present,
                reason=reason,
                recommended_action=action,
            )
        )

    return items, has_urgent
