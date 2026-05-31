from __future__ import annotations

from functools import lru_cache

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    app_name: str = "Anti-Cringe Brand Sentinel API"
    app_env: str = "development"
    cors_origins: str = "http://localhost:3000"

    ai_provider: str = "mock"  # mock | openai | gemini
    openai_api_key: str | None = None
    openai_model: str = "gpt-4o-mini"
    gemini_api_key: str | None = None
    gemini_model: str = "gemini-1.5-flash"

    airtable_api_key: str | None = None
    airtable_base_id: str | None = None
    airtable_table_name: str = "AuditLogs"

    demo_auth_strict: bool = False
    demo_default_user_id: str = "demo_user_001"
    demo_default_workspace_id: str = "ws_demo_alpha"
    demo_default_role: str = "editor"
    demo_profiles_path: str = "data/demo_profiles.json"
    demo_cases_path: str = "data/demo_cases.json"

    request_timeout_s: float = 25.0

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=False,
        extra="ignore",
    )

    @property
    def cors_list(self) -> list[str]:
        if self.cors_origins.strip() == "*":
            return ["*"]
        return [origin.strip() for origin in self.cors_origins.split(",") if origin.strip()]

    @property
    def has_airtable(self) -> bool:
        return bool(self.airtable_api_key and self.airtable_base_id and self.airtable_table_name)


@lru_cache(maxsize=1)
def get_settings() -> Settings:
    return Settings()
