from functools import lru_cache
from pathlib import Path

from pydantic_settings import BaseSettings, SettingsConfigDict


def _discover_env_files() -> tuple[str, ...]:
    """Find .env files walking up from this file (monorepo root or Docker /app)."""
    found: list[str] = []
    seen: set[str] = set()
    for parent in Path(__file__).resolve().parents:
        env = parent / ".env"
        key = str(env)
        if env.is_file() and key not in seen:
            found.append(key)
            seen.add(key)
        if (parent / "docker-compose.yml").is_file():
            break
    if ".env" not in seen:
        found.append(".env")
    return tuple(found)


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=_discover_env_files(),
        env_file_encoding="utf-8",
        extra="ignore",
    )

    database_url: str = "postgresql+asyncpg://athleteaid:athleteaid@localhost:5432/athleteaid"
    llm_api_key: str = ""
    llm_model: str = "gpt-4o-mini"
    upload_dir: str = "./uploads"
    max_upload_mb: int = 5
    env: str = "development"

    @property
    def max_upload_bytes(self) -> int:
        return self.max_upload_mb * 1024 * 1024


@lru_cache
def get_settings() -> Settings:
    return Settings()
