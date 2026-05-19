import uuid
from datetime import datetime

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.db import get_db
from app.models import TriageSession
from app.schemas import (
    ImageUploadResponse,
    SessionCreateResponse,
    SessionDetail,
    SymptomIntake,
    TriageRequest,
    TriageResponse,
)
from app.services.image_service import save_image
from app.services.triage_agent import run_triage

router = APIRouter(tags=["sessions"])


@router.post("/sessions", response_model=SessionCreateResponse)
async def create_session(db: AsyncSession = Depends(get_db)) -> SessionCreateResponse:
    session = TriageSession(id=str(uuid.uuid4()))
    db.add(session)
    await db.flush()
    return SessionCreateResponse(session_id=session.id, created_at=session.created_at or datetime.utcnow())


@router.post("/sessions/{session_id}/symptoms")
async def save_symptoms(
    session_id: str,
    symptoms: SymptomIntake,
    db: AsyncSession = Depends(get_db),
) -> dict:
    session = await db.get(TriageSession, session_id)
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
    session.selected_region = symptoms.selected_region
    session.selected_side = symptoms.selected_side.value
    session.symptoms_json = symptoms.model_dump(mode="json")
    await db.flush()
    return {"session_id": session_id, "saved": True}


@router.post("/sessions/{session_id}/image", response_model=ImageUploadResponse)
async def upload_image(
    session_id: str,
    file: UploadFile = File(...),
    db: AsyncSession = Depends(get_db),
) -> ImageUploadResponse:
    session = await db.get(TriageSession, session_id)
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
    result = await save_image(file)
    session.image_metadata_json = result.model_dump(mode="json")
    await db.flush()
    return result


@router.post("/triage", response_model=TriageResponse)
async def triage(
    body: TriageRequest,
    db: AsyncSession = Depends(get_db),
) -> TriageResponse:
    session_id, report, has_urgent = await run_triage(
        db,
        body.symptoms,
        session_id=body.session_id,
        image_metadata=body.image_metadata,
    )
    return TriageResponse(
        session_id=session_id,
        report=report,
        has_urgent_red_flags=has_urgent,
    )


@router.get("/sessions/{session_id}", response_model=SessionDetail)
async def get_session(
    session_id: str,
    db: AsyncSession = Depends(get_db),
) -> SessionDetail:
    session = await db.get(TriageSession, session_id)
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")

    symptoms = None
    if session.symptoms_json:
        symptoms = SymptomIntake.model_validate(session.symptoms_json)

    report = None
    if session.report_json:
        from app.schemas import TriageReport

        report = TriageReport.model_validate(session.report_json)

    return SessionDetail(
        session_id=session.id,
        created_at=session.created_at,
        selected_region=session.selected_region,
        selected_side=session.selected_side,
        symptoms=symptoms,
        image_metadata=session.image_metadata_json,
        report=report,
        has_urgent_red_flags=session.has_urgent_red_flags,
    )


@router.get("/sessions")
async def list_sessions(
    db: AsyncSession = Depends(get_db),
    limit: int = 50,
) -> list[dict]:
    result = await db.execute(
        select(TriageSession).order_by(TriageSession.created_at.desc()).limit(limit)
    )
    sessions = result.scalars().all()
    return [
        {
            "session_id": s.id,
            "created_at": s.created_at.isoformat() if s.created_at else None,
            "selected_region": s.selected_region,
            "selected_side": s.selected_side,
            "has_urgent_red_flags": s.has_urgent_red_flags,
            "has_report": s.report_json is not None,
        }
        for s in sessions
    ]
