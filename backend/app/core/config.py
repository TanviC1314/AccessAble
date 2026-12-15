"""Application settings, loaded from environment variables (see .env.example)."""

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    app_name: str = "AccessAble"
    environment: str = "development"

    backend_cors_origins: str = "http://localhost:5173"

    database_url: str = (
        "postgresql://accessable:accessable@localhost:5432/accessable"
    )

    @property
    def cors_origins(self) -> list[str]:
        return [origin.strip() for origin in self.backend_cors_origins.split(",")]


settings = Settings()
