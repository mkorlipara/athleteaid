"""LLM report generation with fallback when API key is absent."""

import json
import logging

import httpx

from app.config import get_settings
from app.schemas import REQUIRED_DISCLAIMER, SymptomIntake
from app.services.anatomy_service import lookup_anatomy
from app.services.pattern_service import detect_patterns
from app.services.retrieval_service import retrieve_context, retrieve_entries

logger = logging.getLogger(__name__)

SYSTEM_PROMPT = """You are an educational sports injury triage assistant for AthleteAid.

Your job is to help athletes understand what they MIGHT be dealing with — not to diagnose.

Rules:
- Use phrases like "Possible explanations include…", "This pattern can be consistent with…", "Many athletes with similar stories are managing…"
- You MAY name educational patterns (e.g. delayed onset muscle soreness / DOMS, muscle strain, tendinopathy) as POSSIBILITIES — never as confirmed facts.
- Never say "you have X" or "this is definitely X".
- Weight the user's free_text_description heavily — it often contains the most important context (timing, sport, delayed soreness).
- If detected_patterns includes DOMS and symptoms fit (delayed soreness after sport, low-moderate pain, no red flags), DOMS should appear as the FIRST or PRIMARY possible_categories entry with confidence medium or high.
- Include at least one possible_categories entry that directly reflects the user's narrative.
- Use sub_region and focused anatomy when provided.
- Include uncertainty in against_or_uncertain; a clinician is needed for definitive assessment.

Return ONLY valid JSON matching the triage report schema.

Required disclaimer (verbatim in the disclaimer field):
"This is not a medical diagnosis. Seek a licensed clinician for diagnosis or urgent care if symptoms are severe or worsening."
"""


def _build_user_prompt(
    symptoms: SymptomIntake,
    anatomy: dict,
    red_flags: list,
    retrieved: list[str],
    patterns: list[dict],
    has_urgent: bool,
) -> str:
    return json.dumps(
        {
            "instruction": (
                "Generate an educational triage report. possible_categories must explain what the user "
                "might be experiencing based on their story — especially free_text_description."
            ),
            "symptoms": symptoms.model_dump(mode="json"),
            "anatomy_context": anatomy,
            "detected_patterns": patterns,
            "deterministic_red_flags": [rf.model_dump() for rf in red_flags],
            "has_urgent_red_flags": has_urgent,
            "retrieved_context": retrieved,
            "required_schema": {
                "disclaimer": "string (must include required disclaimer)",
                "selected_region": "string",
                "selected_side": "string",
                "likely_structures": [{"name": "", "why_relevant": ""}],
                "red_flags": [
                    {
                        "flag": "",
                        "present": True,
                        "reason": "",
                        "recommended_action": "",
                    }
                ],
                "possible_categories": [
                    {
                        "category": "educational pattern name — not a diagnosis",
                        "supporting_clues": ["cite user symptoms and timeline"],
                        "against_or_uncertain": ["what would need clinician evaluation"],
                        "confidence": "low|medium|high",
                    }
                ],
                "follow_up_questions": [],
                "conservative_care": [],
                "seek_care_if": [],
                "uncertainty_notes": [],
                "retrieved_context": [],
            },
        },
        indent=2,
    )


def _structures_for_subregion(anatomy: dict, sub_region: str | None) -> list[dict]:
    names = list(anatomy.get("commonStructures", []))
    if sub_region:
        focused = sub_region.replace("_", " ")
        # Prefer structures whose name relates to sub_region
        related = [n for n in names if focused.split()[0][:4] in n.lower() or n.lower() in focused]
        if related:
            names = related + [n for n in names if n not in related]
        else:
            names = [focused.title()] + names
    return [
        {
            "name": names[i],
            "why_relevant": (
                f"Commonly involved in {anatomy['displayName']} complaints"
                + (f"; you selected {sub_region.replace('_', ' ')}" if sub_region and i == 0 else "")
            ),
        }
        for i in range(min(4, len(names)))
    ]


def _merge_pattern_categories(patterns: list[dict], entries: list[dict], symptoms: SymptomIntake) -> list[dict]:
    categories: list[dict] = []
    user_note = symptoms.free_text_description.strip()

    for p in patterns:
        clues = list(p["supporting_clues"])
        if user_note:
            clues.insert(0, f"Your description: \"{user_note[:200]}\"")
        clues.extend(
            [
                f"Pain severity {symptoms.pain_severity}/10",
                f"Onset: {symptoms.onset.value}",
                f"Side: {symptoms.selected_side.value}",
            ]
        )
        categories.append(
            {
                "category": p["category"],
                "supporting_clues": clues[:6],
                "against_or_uncertain": p["against_or_uncertain"],
                "confidence": p["confidence"],
            }
        )

    for e in entries:
        if any(c["category"] == e.get("category") for c in categories):
            continue
        categories.append(
            {
                "category": e.get("category", "Related musculoskeletal pattern (educational)"),
                "supporting_clues": [
                    f"Region: {symptoms.selected_region}",
                    f"Mechanism: {symptoms.mechanism.value}",
                ],
                "against_or_uncertain": [
                    "A clinician exam helps confirm or rule out this pattern."
                ],
                "confidence": "low",
            }
        )

    return categories[:4]


def _fallback_report(
    symptoms: SymptomIntake,
    anatomy: dict,
    red_flags: list,
    retrieved: list[str],
    patterns: list[dict],
    has_urgent: bool,
) -> dict:
    """Deterministic educational report when LLM is unavailable."""
    entries = retrieve_entries(symptoms, limit=3)
    structures = _structures_for_subregion(anatomy, symptoms.sub_region)
    categories = _merge_pattern_categories(patterns, entries, symptoms)

    if not categories:
        categories.append(
            {
                "category": "Non-specific muscle soreness (educational)",
                "supporting_clues": [
                    symptoms.free_text_description or "Symptoms in selected region",
                    f"Pain {symptoms.pain_severity}/10",
                ],
                "against_or_uncertain": ["Further history and exam needed for a narrower picture"],
                "confidence": "low",
            }
        )

    conservative: list[str] = []
    seek: list[str] = []
    for p in patterns:
        conservative.extend(p.get("conservative_care", []))
        seek.extend(p.get("seek_care_if", []))
    for e in entries:
        conservative.extend(e.get("conservative_care", []))
        seek.extend(e.get("seek_care_if", []))

    if has_urgent:
        seek.insert(0, "Seek urgent medical evaluation now based on reported red flags.")

    uncertainty = [
        "This is educational guidance only — not a medical diagnosis.",
        "If your story does not fit or symptoms worsen, see a licensed clinician.",
    ]
    if patterns and patterns[0]["id"] == "doms":
        uncertainty.insert(
            0,
            "DOMS is a common post-exercise soreness pattern; acute muscle tears usually hurt more at the time of injury.",
        )

    return {
        "disclaimer": REQUIRED_DISCLAIMER,
        "selected_region": symptoms.selected_region,
        "selected_side": symptoms.selected_side.value,
        "likely_structures": structures,
        "red_flags": [rf.model_dump() for rf in red_flags],
        "possible_categories": categories,
        "follow_up_questions": anatomy.get("commonQuestions", [])[:4],
        "conservative_care": list(dict.fromkeys(conservative))[:6],
        "seek_care_if": list(dict.fromkeys(seek))[:6],
        "uncertainty_notes": uncertainty,
        "retrieved_context": retrieved,
    }


async def generate_report(
    symptoms: SymptomIntake,
    red_flags: list,
    has_urgent: bool,
) -> dict:
    anatomy = lookup_anatomy(symptoms.selected_region)
    retrieved = retrieve_context(symptoms)
    patterns = detect_patterns(symptoms)
    settings = get_settings()

    if not settings.llm_api_key:
        logger.info("LLM_API_KEY not set; using deterministic fallback report")
        return _fallback_report(symptoms, anatomy, red_flags, retrieved, patterns, has_urgent)

    user_prompt = _build_user_prompt(
        symptoms, anatomy, red_flags, retrieved, patterns, has_urgent
    )

    async with httpx.AsyncClient(timeout=60.0) as client:
        response = await client.post(
            "https://api.openai.com/v1/chat/completions",
            headers={
                "Authorization": f"Bearer {settings.llm_api_key}",
                "Content-Type": "application/json",
            },
            json={
                "model": settings.llm_model,
                "messages": [
                    {"role": "system", "content": SYSTEM_PROMPT},
                    {"role": "user", "content": user_prompt},
                ],
                "response_format": {"type": "json_object"},
                "temperature": 0.35,
            },
        )
        response.raise_for_status()
        content = response.json()["choices"][0]["message"]["content"]
        data = json.loads(content)
        # If LLM omitted patterns, merge detected patterns into categories
        if patterns and not any(
            "doms" in c.get("category", "").lower() or "delayed" in c.get("category", "").lower()
            for c in data.get("possible_categories", [])
        ):
            merged = _merge_pattern_categories(
                patterns, [], symptoms
            ) + data.get("possible_categories", [])
            data["possible_categories"] = merged[:4]
        return data
