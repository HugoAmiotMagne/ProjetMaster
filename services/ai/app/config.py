from functools import lru_cache

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Configuration lue depuis les variables d'environnement (jamais de clé dans le code)."""

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    anthropic_api_key: str | None = None
    anthropic_model: str = "claude-haiku-5-5"
    openai_api_key: str | None = None
    whisper_model: str = "whisper-1"

    # Jeton partagé avec l'API Symfony : le service n'est pas exposé au public.
    internal_token: str = "change-me"

    # En mode mock, les endpoints renvoient des données d'exemple sans appeler de modèle.
    ai_mock: bool = False

    max_upload_bytes: int = 8 * 1024 * 1024

    # Poids par défaut du score de correspondance (configurables).
    weight_availability: float = 0.5
    weight_calories: float = 0.2
    weight_speed: float = 0.15
    weight_expiry: float = 0.15


@lru_cache
def get_settings() -> Settings:
    return Settings()
