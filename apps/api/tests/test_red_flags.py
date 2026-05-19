"""Golden red-flag test cases."""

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
from app.services.red_flag_service import screen_red_flags


def _base(**kwargs) -> SymptomIntake:
    defaults = dict(
        selected_region="ankle_foot",
        selected_side=BodySide.LEFT,
        onset=Onset.SUDDEN,
        mechanism=Mechanism.TWIST,
        pain_severity=7,
        pain_quality=PainQuality.SHARP,
        swelling=SwellingLevel.MODERATE,
        bruising=YesNo.YES,
        reduced_range_of_motion=YesNo.YES,
        numbness_or_tingling=YesNo.NO,
        weakness=YesNo.NO,
        able_to_bear_weight=YesNoNA.YES,
        free_text_description="",
    )
    defaults.update(kwargs)
    return SymptomIntake(**defaults)


def test_ankle_cannot_bear_weight():
    symptoms = _base(
        free_text_description="I twisted my ankle and cannot bear weight.",
        able_to_bear_weight=YesNoNA.NO,
    )
    flags, urgent = screen_red_flags(symptoms)
    assert urgent is True
    present = [f for f in flags if f.present]
    assert any("weight" in f.flag.lower() or "bear" in f.reason.lower() for f in present)
    assert any("medical" in f.recommended_action.lower() for f in present)


def test_mild_shoulder_no_red_flag():
    symptoms = SymptomIntake(
        selected_region="shoulder",
        selected_side=BodySide.RIGHT,
        onset=Onset.GRADUAL,
        mechanism=Mechanism.LIFTING,
        pain_severity=3,
        pain_quality=PainQuality.ACHING,
        swelling=SwellingLevel.NONE,
        bruising=YesNo.NO,
        reduced_range_of_motion=YesNo.NO,
        numbness_or_tingling=YesNo.NO,
        weakness=YesNo.NO,
        able_to_bear_weight=YesNoNA.NOT_APPLICABLE,
        free_text_description="Mild shoulder soreness after lifting, full range of motion.",
    )
    flags, urgent = screen_red_flags(symptoms)
    assert urgent is False
    assert not any(f.present and f.flag == "Chest pain or trouble breathing" for f in flags)


def test_lower_back_numbness_weakness():
    symptoms = SymptomIntake(
        selected_region="lower_back",
        selected_side=BodySide.NOT_SURE,
        onset=Onset.GRADUAL,
        mechanism=Mechanism.UNKNOWN,
        pain_severity=6,
        pain_quality=PainQuality.ACHING,
        swelling=SwellingLevel.NONE,
        bruising=YesNo.NO,
        reduced_range_of_motion=YesNo.YES,
        numbness_or_tingling=YesNo.YES,
        weakness=YesNo.YES,
        able_to_bear_weight=YesNoNA.NOT_APPLICABLE,
        free_text_description="Lower back pain with numbness and leg weakness.",
    )
    flags, urgent = screen_red_flags(symptoms)
    assert urgent is True
    present_labels = [f.flag for f in flags if f.present]
    assert any("Numbness" in l for l in present_labels)


def test_knee_deformity_collision():
    symptoms = SymptomIntake(
        selected_region="knee",
        selected_side=BodySide.LEFT,
        onset=Onset.SUDDEN,
        mechanism=Mechanism.CONTACT_SPORT,
        pain_severity=9,
        pain_quality=PainQuality.SHARP,
        swelling=SwellingLevel.SEVERE,
        bruising=YesNo.YES,
        reduced_range_of_motion=YesNo.YES,
        numbness_or_tingling=YesNo.NO,
        weakness=YesNo.NO,
        able_to_bear_weight=YesNoNA.NO,
        free_text_description="Knee pain with major deformity after collision.",
    )
    flags, urgent = screen_red_flags(symptoms)
    assert urgent is True
    present = [f for f in flags if f.present]
    assert len(present) >= 2
    assert any("urgent" in f.recommended_action.lower() for f in present)
