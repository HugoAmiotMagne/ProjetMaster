import secrets
from typing import Annotated

from fastapi import Depends, FastAPI, Header, HTTPException, UploadFile

from . import llm
from .config import Settings, get_settings
from .matching import match_recipes
from .schemas import MatchRequest, MatchResponse, SpeechResponse, VisionResponse, Weights

app = FastAPI(title="FitFridge AI", version="0.1.0")

IMAGE_TYPES = {"image/jpeg", "image/png", "image/webp"}
AUDIO_PREFIXES = ("audio/", "video/mp4", "video/webm")

SettingsDep = Annotated[Settings, Depends(get_settings)]


def require_internal_token(
    settings: SettingsDep,
    x_internal_token: Annotated[str | None, Header()] = None,
) -> None:
    """Seule l'API Symfony peut appeler ce service."""
    if x_internal_token is None or not secrets.compare_digest(
        x_internal_token, settings.internal_token
    ):
        raise HTTPException(401, "Jeton interne invalide")


async def _read_upload(file: UploadFile, settings: Settings) -> bytes:
    data = await file.read(settings.max_upload_bytes + 1)
    if len(data) > settings.max_upload_bytes:
        raise HTTPException(413, "Fichier trop volumineux")
    if not data:
        raise HTTPException(400, "Fichier vide")
    return data


@app.get("/health")
async def health() -> dict[str, str]:
    return {"status": "ok"}


@app.post(
    "/vision/fridge",
    response_model=VisionResponse,
    dependencies=[Depends(require_internal_token)],
)
async def vision_fridge(file: UploadFile, settings: SettingsDep) -> VisionResponse:
    """Reconnaît les aliments d'une photo. L'image n'est jamais écrite sur disque."""
    if file.content_type not in IMAGE_TYPES:
        raise HTTPException(415, "Format d'image non pris en charge (JPEG, PNG, WebP)")
    image = await _read_upload(file, settings)
    return VisionResponse(items=await llm.detect_from_image(settings, image, file.content_type))


@app.post(
    "/speech/ingredients",
    response_model=SpeechResponse,
    dependencies=[Depends(require_internal_token)],
)
async def speech_ingredients(file: UploadFile, settings: SettingsDep) -> SpeechResponse:
    """Transcrit un enregistrement puis en extrait les ingrédients."""
    mime = file.content_type or ""
    if not mime.startswith(AUDIO_PREFIXES):
        raise HTTPException(415, "Format audio non pris en charge")
    audio = await _read_upload(file, settings)
    transcript = await llm.transcribe(settings, audio, file.filename or "audio.m4a", mime)
    items = await llm.extract_from_text(settings, transcript) if transcript.strip() else []
    return SpeechResponse(transcript=transcript, items=items)


@app.post(
    "/match/recipes",
    response_model=MatchResponse,
    dependencies=[Depends(require_internal_token)],
)
async def match(request: MatchRequest, settings: SettingsDep) -> MatchResponse:
    defaults = Weights(
        availability=settings.weight_availability,
        calories=settings.weight_calories,
        speed=settings.weight_speed,
        expiry=settings.weight_expiry,
    )
    return MatchResponse(results=match_recipes(request, defaults))
