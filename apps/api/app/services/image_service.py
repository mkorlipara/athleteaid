import secrets
import uuid
from pathlib import Path

from fastapi import HTTPException, UploadFile

from app.config import get_settings
from app.schemas import ImageClassifierResult, ImageUploadResponse

ALLOWED_MIME = {"image/jpeg", "image/png", "image/webp", "image/heic", "image/heif"}


async def save_image(file: UploadFile) -> ImageUploadResponse:
    settings = get_settings()
    upload_dir = Path(settings.upload_dir)
    upload_dir.mkdir(parents=True, exist_ok=True)

    content_type = file.content_type or ""
    if content_type not in ALLOWED_MIME:
        raise HTTPException(
            status_code=400,
            detail=f"Invalid image type. Allowed: {', '.join(sorted(ALLOWED_MIME))}",
        )

    data = await file.read()
    if len(data) > settings.max_upload_bytes:
        raise HTTPException(
            status_code=400,
            detail=f"File too large. Max size: {settings.max_upload_mb} MB",
        )
    if len(data) == 0:
        raise HTTPException(status_code=400, detail="Empty file")

    ext_map = {
        "image/jpeg": ".jpg",
        "image/png": ".png",
        "image/webp": ".webp",
        "image/heic": ".heic",
        "image/heif": ".heif",
    }
    ext = ext_map.get(content_type, ".bin")
    filename = f"{uuid.uuid4().hex}{secrets.token_hex(4)}{ext}"
    dest = upload_dir / filename
    dest.write_bytes(data)

    classifier = ImageClassifierResult(
        predicted_region=None,
        confidence=None,
        message=(
            "Image classifier is not enabled in the MVP. "
            "Uploaded images are not used for diagnosis."
        ),
    )

    return ImageUploadResponse(
        filename=filename,
        content_type=content_type,
        size_bytes=len(data),
        classifier=classifier,
    )
