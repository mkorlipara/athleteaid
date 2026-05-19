import json
from functools import lru_cache
from pathlib import Path

DATA_PATH = Path(__file__).resolve().parent.parent / "data" / "anatomy_regions.json"


@lru_cache
def _load_regions() -> list[dict]:
    with open(DATA_PATH, encoding="utf-8") as f:
        return json.load(f)


def list_regions() -> list[dict]:
    return _load_regions()


def get_region(region_id: str) -> dict | None:
    for region in _load_regions():
        if region["id"] == region_id:
            return region
    return None


def lookup_anatomy(region_id: str) -> dict:
    """Return anatomy context for a region; raises ValueError if unknown."""
    region = get_region(region_id)
    if not region:
        raise ValueError(f"Unknown anatomy region: {region_id}")
    return {
        "id": region["id"],
        "displayName": region["displayName"],
        "sideSupported": region["sideSupported"],
        "commonStructures": region["commonStructures"],
        "commonPainPatterns": region["commonPainPatterns"],
        "redFlags": region["redFlags"],
        "commonQuestions": region["commonQuestions"],
    }
