"""Core configuration settings for MediCare FastAPI backend."""

from functools import lru_cache
from pathlib import Path
import secrets
from pydantic_settings import BaseSettings, SettingsConfigDict


BACKEND_DIR = Path(__file__).resolve().parents[2]
ROOT_DIR = BACKEND_DIR.parent


class Settings(BaseSettings):
    medicare_env: str = "development"
    medicare_app_name: str = "MediCare API"
    medicare_enable_docs: bool | None = None
    medicare_secret_key: str = secrets.token_hex(32)
    medicare_database_url: str = f"sqlite:///{(BACKEND_DIR / 'medicare.db').as_posix()}"
    medicare_cors_origins: str = "http://localhost:5173,http://127.0.0.1:5173"
    medicare_session_ttl_hours: int = 48
    medicare_cookie_secure: bool = False
    medicare_gemini_api_key: str | None = None
    medicare_openai_api_key: str | None = None

    model_config = SettingsConfigDict(
        env_file=(ROOT_DIR / ".env", BACKEND_DIR / ".env"),
        env_file_encoding="utf-8",
        extra="ignore",
    )

    @property
    def is_production(self) -> bool:
        return self.medicare_env.strip().lower() in {"production", "prod"}

    @property
    def docs_enabled(self) -> bool:
        """Enable interactive OpenAPI/Swagger UI only outside production environments."""
        if self.is_production:
            return False
        if self.medicare_enable_docs is not None:
            return self.medicare_enable_docs
        return self.medicare_env.strip().lower() in {"development", "dev", "local", "test"}

    @property
    def cors_origin_list(self) -> list[str]:
        return [
            origin.strip()
            for origin in self.medicare_cors_origins.split(",")
            if origin.strip()
        ]

    @property
    def datasets_dir(self) -> Path:
        return BACKEND_DIR / "datasets"

    @property
    def trained_models_dir(self) -> Path:
        return BACKEND_DIR / "trained_models"


@lru_cache
def get_settings() -> Settings:
    return Settings()
