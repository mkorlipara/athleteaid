"""Validate triage reports: schema, disclaimer, anti-diagnosis phrasing."""

import re

from pydantic import ValidationError

from app.schemas import REQUIRED_DISCLAIMER, TriageReport

DIAGNOSIS_PATTERNS = [
    re.compile(r"\byou have\b", re.I),
    re.compile(r"\byou've got\b", re.I),
    re.compile(r"\bdiagnosed with\b", re.I),
    re.compile(r"\bthis is a fracture\b", re.I),
    re.compile(r"\bthis is a tear\b", re.I),
    re.compile(r"\bconfirmed ACL\b", re.I),
    re.compile(r"\bdefinitely a\b", re.I),
]


def _scan_diagnosis_language(text: str) -> list[str]:
    issues = []
    for pat in DIAGNOSIS_PATTERNS:
        if pat.search(text):
            issues.append(f"Diagnosis-like phrasing detected: {pat.pattern}")
    return issues


def validate_report(data: dict) -> tuple[TriageReport | None, list[str]]:
    errors: list[str] = []
    try:
        report = TriageReport.model_validate(data)
    except ValidationError as e:
        return None, [str(e)]

    if REQUIRED_DISCLAIMER not in report.disclaimer:
        errors.append("Disclaimer must include required safety text.")

    blob = report.model_dump_json()
    errors.extend(_scan_diagnosis_language(blob))

    if not report.likely_structures:
        errors.append("likely_structures must not be empty.")

    return (report if not errors else None), errors
