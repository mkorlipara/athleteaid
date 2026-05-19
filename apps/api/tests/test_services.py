import pytest

from app.schemas import (
    BodySide,
    Mechanism,
    Onset,
    PainQuality,
    SwellingLevel,
    SymptomIntake,
    YesNo,
    YesNoNA,
)
from app.services.anatomy_service import get_region, lookup_anatomy
from app.services.report_validator import validate_report
from app.services.retrieval_service import retrieve_context
from app.schemas import REQUIRED_DISCLAIMER


def test_anatomy_lookup_knee():
    region = lookup_anatomy("knee")
    assert region["displayName"] == "Knee"
    assert "meniscus" in region["commonStructures"]


def test_anatomy_unknown():
    assert get_region("invalid") is None


def test_retrieval_knee():
    symptoms = SymptomIntake(
        selected_region="knee",
        selected_side=BodySide.LEFT,
        onset=Onset.GRADUAL,
        mechanism=Mechanism.RUNNING,
        pain_severity=4,
        pain_quality=PainQuality.ACHING,
        swelling=SwellingLevel.MILD,
        bruising=YesNo.NO,
        reduced_range_of_motion=YesNo.NO,
        numbness_or_tingling=YesNo.NO,
        weakness=YesNo.NO,
        able_to_bear_weight=YesNoNA.YES,
        free_text_description="anterior knee pain running",
    )
    ctx = retrieve_context(symptoms)
    assert len(ctx) >= 1


def test_report_validator_requires_disclaimer():
    minimal = {
        "disclaimer": "wrong",
        "selected_region": "knee",
        "selected_side": "left",
        "likely_structures": [{"name": "patella", "why_relevant": "test"}],
        "red_flags": [],
        "possible_categories": [
            {
                "category": "test",
                "supporting_clues": [],
                "against_or_uncertain": [],
                "confidence": "low",
            }
        ],
        "follow_up_questions": [],
        "conservative_care": [],
        "seek_care_if": [],
        "uncertainty_notes": [],
        "retrieved_context": [],
    }
    report, errors = validate_report(minimal)
    assert report is None
    assert any("Disclaimer" in e for e in errors)


def test_report_validator_rejects_you_have():
    data = {
        "disclaimer": REQUIRED_DISCLAIMER,
        "selected_region": "knee",
        "selected_side": "left",
        "likely_structures": [{"name": "ACL", "why_relevant": "test"}],
        "red_flags": [],
        "possible_categories": [
            {
                "category": "test",
                "supporting_clues": [],
                "against_or_uncertain": [],
                "confidence": "low",
            }
        ],
        "follow_up_questions": [],
        "conservative_care": [],
        "seek_care_if": ["you have a torn ACL"],
        "uncertainty_notes": [],
        "retrieved_context": [],
    }
    report, errors = validate_report(data)
    assert report is None
    assert errors
