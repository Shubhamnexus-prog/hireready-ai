
import logging
from functools import lru_cache
from pathlib import Path
from typing import Literal

from pydantic import Field, SecretStr, field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


BASE_DIR = Path(__file__).resolve().parent.parent


class Settings(BaseSettings):

    model_config = SettingsConfigDict(
        env_file=BASE_DIR / ".env",
        env_file_encoding="utf-8",
        case_sensitive=False,
        extra="ignore",
        validate_default=True,
    )

    # Application
    APP_NAME: str = "HireReady AI"
    APP_VERSION: str = "1.0.0"
    DEBUG: bool = False

    ENVIRONMENT: Literal[
        "development",
        "testing",
        "production"
    ] = "development"

    # Gemini AI
    GEMINI_API_KEY: SecretStr
    GEMINI_MODEL: str = "gemini-2.5-flash"

    # JSearch API
    JSEARCH_API_KEY: SecretStr | None = None

    # LiveAvatar
    LIVEAVATAR_API_KEY: SecretStr | None = None
    LIVEAVATAR_AVATAR_ID: str | None = None
    LIVEAVATAR_VOICE_ID: str | None = None
    LIVEAVATAR_CONTEXT_ID: str | None = None
    LIVEAVATAR_IS_SANDBOX: bool = False

    # Server
    HOST: str = "127.0.0.1"
    PORT: int = Field(default=8000, ge=1, le=65535)

    # CORS
    CORS_ORIGINS: list[str] = Field(
        default_factory=lambda: [
            "http://localhost:5173",
            "http://127.0.0.1:5173",
            "http://localhost:3000",
            "http://127.0.0.1:3000",
        ]
    )

    # Resume upload
    MAX_UPLOAD_SIZE_MB: int = Field(
        default=10,
        ge=1,
        le=50,
    )

    ALLOWED_RESUME_EXTENSIONS: list[str] = Field(
        default_factory=lambda: [".pdf", ".docx"]
    )

    @field_validator("GEMINI_MODEL")
    @classmethod
    def validate_gemini_model(cls, value: str) -> str:
        if not value.strip():
            raise ValueError("GEMINI_MODEL cannot be empty.")

        return value.strip()

    @field_validator("CORS_ORIGINS")
    @classmethod
    def validate_cors_origins(
        cls,
        value: list[str],
    ) -> list[str]:

        cleaned = [
            origin.strip().rstrip("/")
            for origin in value
            if origin.strip()
        ]

        if not cleaned:
            raise ValueError(
                "At least one CORS origin is required."
            )

        return cleaned


@lru_cache(maxsize=1)
def get_settings() -> Settings:
    return Settings()


settings = get_settings()

GEMINI_API_KEY = settings.GEMINI_API_KEY.get_secret_value()
GEMINI_MODEL = settings.GEMINI_MODEL


# Logging
logging.basicConfig(
    level=logging.DEBUG if settings.DEBUG else logging.INFO,
    format=(
        "%(asctime)s | %(levelname)s | "
        "%(name)s | %(message)s"
    ),
)

logger = logging.getLogger("hireready")

logger.info(
    "%s configuration loaded | Environment: %s",
    settings.APP_NAME,
    settings.ENVIRONMENT,
)
