"""Appels aux modèles (Claude pour la vision et l'extraction, Whisper pour la voix)."""

import base64
import json
import re

from fastapi import HTTPException
from pydantic import ValidationError

from .config import Settings
from .schemas import DetectedItem

SYSTEM_PROMPT = (
    "Tu identifies des aliments pour une application de cuisine. "
    "Réponds uniquement avec un objet JSON de la forme "
    '{"items":[{"name":"...","quantity_grams":123,"confidence":0.9}]}. '
    "name : nom courant en français, au singulier, en minuscules, sans marque. "
    "quantity_grams : estimation en grammes, ou null si elle est impossible à estimer. "
    "confidence : nombre entre 0 et 1. N'invente aucun aliment."
)

VISION_PROMPT = "Liste les aliments visibles sur cette photo de frigo ou de placard."
SPEECH_PROMPT = (
    "Voici la transcription d'un utilisateur qui dicte ses aliments ou ses achats. "
    "Extrais les aliments et leurs quantités.\n\nTranscription : "
)

MOCK_ITEMS = [
    DetectedItem(name="oeuf", quantity_grams=360, confidence=0.9),
    DetectedItem(name="blanc de poulet", quantity_grams=400, confidence=0.8),
    DetectedItem(name="tomate", quantity_grams=300, confidence=0.85),
]


def parse_items(raw: str) -> list[DetectedItem]:
    """Extrait et valide le JSON renvoyé par le modèle."""
    match = re.search(r"\{.*\}", raw, re.DOTALL)
    if match is None:
        raise HTTPException(502, "Réponse du modèle illisible")
    try:
        payload = json.loads(match.group(0))
        return [DetectedItem.model_validate(item) for item in payload.get("items", [])]
    except (json.JSONDecodeError, ValidationError, AttributeError, TypeError) as exc:
        raise HTTPException(502, "Réponse du modèle invalide") from exc


async def _ask_claude(settings: Settings, content: list[dict]) -> list[DetectedItem]:
    if settings.anthropic_api_key is None:
        raise HTTPException(503, "ANTHROPIC_API_KEY manquante (ou activer AI_MOCK=true)")
    from anthropic import AsyncAnthropic

    client = AsyncAnthropic(api_key=settings.anthropic_api_key)
    message = await client.messages.create(
        model=settings.anthropic_model,
        max_tokens=1500,
        system=SYSTEM_PROMPT,
        messages=[{"role": "user", "content": content}],
    )
    text = "".join(block.text for block in message.content if block.type == "text")
    return parse_items(text)


async def detect_from_image(settings: Settings, image: bytes, mime: str) -> list[DetectedItem]:
    if settings.ai_mock:
        return MOCK_ITEMS
    content = [
        {
            "type": "image",
            "source": {
                "type": "base64",
                "media_type": mime,
                "data": base64.b64encode(image).decode(),
            },
        },
        {"type": "text", "text": VISION_PROMPT},
    ]
    return await _ask_claude(settings, content)


async def transcribe(settings: Settings, audio: bytes, filename: str, mime: str) -> str:
    if settings.ai_mock:
        return "six oeufs, quatre cents grammes de poulet et trois tomates"
    if settings.openai_api_key is None:
        raise HTTPException(503, "OPENAI_API_KEY manquante (ou activer AI_MOCK=true)")
    from openai import AsyncOpenAI

    client = AsyncOpenAI(api_key=settings.openai_api_key)
    result = await client.audio.transcriptions.create(
        model=settings.whisper_model,
        file=(filename, audio, mime),
        language="fr",
    )
    return result.text


async def extract_from_text(settings: Settings, transcript: str) -> list[DetectedItem]:
    if settings.ai_mock:
        return MOCK_ITEMS
    return await _ask_claude(settings, [{"type": "text", "text": SPEECH_PROMPT + transcript}])
