"""Keyword/tag retrieval from curated JSON, boosted by sub-region and free text."""

import json
from pathlib import Path

from app.schemas import SymptomIntake

DATA_PATH = Path(__file__).resolve().parent.parent / "data" / "injury_knowledge.json"

# Tag aliases → match in user free text
TEXT_ALIASES: dict[str, list[str]] = {
    "doms": ["doms", "delayed onset", "day after", "days after", "next day", "super sore", "muscle soreness"],
    "hamstring": ["hamstring", "hamstrings", "posterior thigh"],
    "groin": ["groin", "groins", "adductor", "inner thigh"],
    "football": ["football", "soccer", "rugby"],
    "overuse": ["overuse", "overused", "too much", "sore after"],
    "gradual": ["gradual", "slowly", "worsened", "built up"],
}


def _load_knowledge() -> list[dict]:
    with open(DATA_PATH, encoding="utf-8") as f:
        return json.load(f)


def _intake_blob(symptoms: SymptomIntake) -> str:
    return " ".join(
        [
            symptoms.free_text_description.lower(),
            (symptoms.sub_region or "").replace("_", " "),
            symptoms.mechanism.value,
            symptoms.onset.value,
            symptoms.pain_quality.value,
            symptoms.swelling.value,
        ]
    )


def _tag_matches(tag: str, blob: str) -> bool:
    if tag in blob:
        return True
    for alias in TEXT_ALIASES.get(tag, []):
        if alias in blob:
            return True
    return False


def _score_entry(entry: dict, symptoms: SymptomIntake, blob: str) -> int:
    region = symptoms.selected_region
    if region not in entry.get("regions", []):
        return 0

    score = 0
    tags = entry.get("tags", [])
    sub_tags = entry.get("sub_regions", [])

    for t in tags:
        if _tag_matches(t, blob):
            score += 2

    if symptoms.sub_region and symptoms.sub_region in sub_tags:
        score += 4

    if symptoms.mechanism.value in tags:
        score += 2
    if symptoms.onset.value in tags:
        score += 1

    if entry.get("max_pain_severity") is not None and symptoms.pain_severity <= entry["max_pain_severity"]:
        score += 1

    return score


def retrieve_context(symptoms: SymptomIntake, limit: int = 5) -> list[str]:
    blob = _intake_blob(symptoms)
    scored: list[tuple[int, str]] = []

    for entry in _load_knowledge():
        s = _score_entry(entry, symptoms, blob)
        if s > 0:
            scored.append((s, entry["snippet"]))

    scored.sort(key=lambda x: x[0], reverse=True)
    snippets = [s for _, s in scored[:limit]]

    if not snippets:
        for entry in _load_knowledge():
            if symptoms.selected_region in entry.get("regions", []):
                snippets.append(entry["snippet"])
                if len(snippets) >= 3:
                    break

    return snippets


def retrieve_entries(symptoms: SymptomIntake, limit: int = 5) -> list[dict]:
    blob = _intake_blob(symptoms)
    scored: list[tuple[int, dict]] = []

    for entry in _load_knowledge():
        s = _score_entry(entry, symptoms, blob)
        if s > 0:
            scored.append((s, entry))

    scored.sort(key=lambda x: x[0], reverse=True)
    if not scored:
        return [e for e in _load_knowledge() if symptoms.selected_region in e.get("regions", [])][:limit]
    return [e for _, e in scored[:limit]]
