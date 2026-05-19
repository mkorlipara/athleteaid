import io

import pytest
from httpx import AsyncClient


@pytest.mark.asyncio
async def test_create_session_and_triage(client: AsyncClient):
    r = await client.post("/sessions")
    assert r.status_code == 200
    session_id = r.json()["session_id"]

    symptoms = {
        "selected_region": "shoulder",
        "selected_side": "right",
        "onset": "gradual",
        "mechanism": "lifting",
        "pain_severity": 3,
        "pain_quality": "aching",
        "swelling": "none",
        "bruising": "no",
        "reduced_range_of_motion": "no",
        "numbness_or_tingling": "no",
        "weakness": "no",
        "able_to_bear_weight": "not_applicable",
        "free_text_description": "Mild soreness after lifting",
    }
    r = await client.post(f"/sessions/{session_id}/symptoms", json=symptoms)
    assert r.status_code == 200

    r = await client.post(
        "/triage",
        json={"session_id": session_id, "symptoms": symptoms},
    )
    assert r.status_code == 200
    data = r.json()
    assert data["session_id"] == session_id
    report = data["report"]
    assert "not a medical diagnosis" in report["disclaimer"].lower()
    assert len(report["likely_structures"]) >= 1


@pytest.mark.asyncio
async def test_invalid_region(client: AsyncClient):
    symptoms = {
        "selected_region": "toe",
        "selected_side": "left",
        "onset": "sudden",
        "mechanism": "unknown",
        "pain_severity": 5,
        "pain_quality": "sharp",
        "swelling": "none",
        "bruising": "no",
        "reduced_range_of_motion": "no",
        "numbness_or_tingling": "no",
        "weakness": "no",
        "able_to_bear_weight": "not_applicable",
        "free_text_description": "",
    }
    r = await client.post("/triage", json={"symptoms": symptoms})
    assert r.status_code == 422


@pytest.mark.asyncio
async def test_image_upload_validation(client: AsyncClient):
    r = await client.post("/sessions")
    session_id = r.json()["session_id"]

    r = await client.post(
        f"/sessions/{session_id}/image",
        files={"file": ("test.txt", io.BytesIO(b"not an image"), "text/plain")},
    )
    assert r.status_code == 400
