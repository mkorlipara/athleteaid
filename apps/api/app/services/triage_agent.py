"""Orchestrate controlled triage workflow."""

import logging
import uuid

from sqlalchemy.ext.asyncio import AsyncSession

from app.models import TriageSession
from app.schemas import SymptomIntake, TriageReport
from app.services.anatomy_service import lookup_anatomy
from app.services.llm_service import generate_report
from app.services.pattern_service import detect_patterns
from app.services.red_flag_service import screen_red_flags
from app.services.report_validator import validate_report
from app.services.retrieval_service import retrieve_context

logger = logging.getLogger(__name__)


def normalize_symptoms(symptoms: SymptomIntake) -> SymptomIntake:
    """Normalize intake (strip free text, ensure consistency)."""
    free_text = symptoms.free_text_description.strip()
    if symptoms.sub_region and symptoms.sub_region not in free_text.lower():
        free_text = f"Focused area: {symptoms.sub_region.replace('_', ' ')}. {free_text}".strip()
    return symptoms.model_copy(update={"free_text_description": free_text})


async def run_triage(
    db: AsyncSession,
    symptoms: SymptomIntake,
    session_id: str | None = None,
    image_metadata: dict | None = None,
) -> tuple[str, TriageReport, bool]:
    symptoms = normalize_symptoms(symptoms)
    lookup_anatomy(symptoms.selected_region)  # validate region exists

    red_flags, has_urgent = screen_red_flags(symptoms)
    retrieved = retrieve_context(symptoms)
    patterns = detect_patterns(symptoms)
    if patterns:
        logger.info("Detected educational patterns: %s", [p["id"] for p in patterns])

    raw_report: dict | None = None
    errors: list[str] = []
    for attempt in range(2):
        try:
            raw_report = await generate_report(symptoms, red_flags, has_urgent)
            raw_report["selected_region"] = symptoms.selected_region
            raw_report["selected_side"] = symptoms.selected_side.value
            raw_report["red_flags"] = [rf.model_dump() for rf in red_flags]
            if not raw_report.get("retrieved_context"):
                raw_report["retrieved_context"] = retrieved
            report, errors = validate_report(raw_report)
            if report:
                break
        except Exception as e:
            errors = [str(e)]
            logger.warning("Report generation attempt %s failed: %s", attempt + 1, e)

    if not raw_report or errors:
        from app.services.llm_service import _fallback_report

        anatomy = lookup_anatomy(symptoms.selected_region)
        raw_report = _fallback_report(
            symptoms, anatomy, red_flags, retrieved, patterns, has_urgent
        )
        report, errors = validate_report(raw_report)

    if not report:
        raise ValueError(f"Could not produce valid report: {errors}")

    sid = session_id or str(uuid.uuid4())
    session = await db.get(TriageSession, sid)
    if session:
        session.selected_region = symptoms.selected_region
        session.selected_side = symptoms.selected_side.value
        session.symptoms_json = symptoms.model_dump(mode="json")
        session.image_metadata_json = image_metadata
        session.report_json = report.model_dump(mode="json")
        session.has_urgent_red_flags = has_urgent
    else:
        session = TriageSession(
            id=sid,
            selected_region=symptoms.selected_region,
            selected_side=symptoms.selected_side.value,
            symptoms_json=symptoms.model_dump(mode="json"),
            image_metadata_json=image_metadata,
            report_json=report.model_dump(mode="json"),
            has_urgent_red_flags=has_urgent,
        )
        db.add(session)

    await db.flush()
    return sid, report, has_urgent
