"""Placeholder predict — MVP uses API image_service placeholder."""

from typing import Any


def predict_body_region(_image_path: str) -> dict[str, Any]:
    return {
        "predicted_region": None,
        "confidence": None,
        "message": "Image classifier is not enabled in the MVP.",
    }
