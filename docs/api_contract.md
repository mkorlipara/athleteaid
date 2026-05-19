# API Contract

Base URL: `http://localhost:8000` (configurable)

## GET `/health`

```json
{ "status": "ok", "service": "athleteaid-api" }
```

## GET `/ready`

```json
{ "ready": true, "database": "connected", "env": "development" }
```

## POST `/sessions`

**Response**

```json
{ "session_id": "uuid", "created_at": "2026-05-18T12:00:00Z" }
```

## POST `/sessions/{session_id}/symptoms`

**Body:** `SymptomIntake` (see shared schema)

## POST `/sessions/{session_id}/image`

**Body:** `multipart/form-data` field `file`

**Response**

```json
{
  "filename": "abc.jpg",
  "content_type": "image/jpeg",
  "size_bytes": 12345,
  "classifier": {
    "predicted_region": null,
    "confidence": null,
    "message": "Image classifier is not enabled in the MVP..."
  }
}
```

## POST `/triage`

**Body**

```json
{
  "session_id": "optional-uuid",
  "symptoms": { "...SymptomIntake" },
  "image_metadata": null
}
```

**Response**

```json
{
  "session_id": "uuid",
  "has_urgent_red_flags": false,
  "report": { "...TriageReport" }
}
```

## GET `/sessions/{session_id}`

Returns full session including report if generated.

## GET `/sessions`

List recent sessions (summary fields).

## TriageReport schema

See `apps/api/app/schemas.py` and `packages/shared/src/schemas.ts`.

Required disclaimer text must appear verbatim in `report.disclaimer`.
