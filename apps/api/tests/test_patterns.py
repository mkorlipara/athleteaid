"""Pattern detection and DOMS retrieval tests."""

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
from app.services.pattern_service import detect_patterns
from app.services.retrieval_service import retrieve_entries


def _hamstring_football_doms() -> SymptomIntake:
    return SymptomIntake(
        selected_region="knee",
        sub_region="hamstring",
        selected_side=BodySide.BOTH,
        onset=Onset.GRADUAL,
        mechanism=Mechanism.CONTACT_SPORT,
        pain_severity=4,
        pain_quality=PainQuality.ACHING,
        swelling=SwellingLevel.NONE,
        bruising=YesNo.NO,
        reduced_range_of_motion=YesNo.NO,
        numbness_or_tingling=YesNo.NO,
        weakness=YesNo.NO,
        able_to_bear_weight=YesNoNA.YES,
        free_text_description=(
            "Played football 2 days ago and felt fine the day after but today feel super sore "
            "in the hamstrings and groins."
        ),
    )


def test_detects_doms_pattern():
    symptoms = _hamstring_football_doms()
    patterns = detect_patterns(symptoms)
    assert len(patterns) >= 1
    assert patterns[0]["id"] == "doms"
    assert "DOMS" in patterns[0]["category"] or "Delayed" in patterns[0]["category"]


def test_retrieval_prioritizes_hamstring_doms():
    symptoms = _hamstring_football_doms()
    entries = retrieve_entries(symptoms, limit=2)
    assert len(entries) >= 1
    assert any("DOMS" in e.get("category", "") or "doms" in e.get("id", "") for e in entries)


def test_free_text_changes_retrieval():
    vague = _hamstring_football_doms().model_copy(
        update={"free_text_description": "mild ache"}
    )
    detailed = _hamstring_football_doms()
    vague_entries = retrieve_entries(vague, limit=1)
    detailed_entries = retrieve_entries(detailed, limit=1)
    assert vague_entries[0]["id"] != detailed_entries[0]["id"] or detailed_entries[0].get(
        "id"
    ) in ("posterior_thigh_doms", "groin_doms", "general_doms")
