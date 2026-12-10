"""Application settings, read from environment variables / .env.

See ../../.env.example at the repo root for the full list of variables
this project expects, with placeholder (non-secret) values.
"""

from pydantic import AliasChoices, Field, field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        extra="ignore",
        populate_by_name=True,
    )

    project_name: str = "AgriGuard AI"
    api_v1_prefix: str = "/api/v1"

    # Optional opt-in API key (empty = zero-friction local dev mode)
    api_key: str = Field(
        default="",
        validation_alias=AliasChoices("AGRIGUARD_API_KEY", "API_KEY"),
    )

    # Optional in-memory sliding-window rate limit per client IP (0 = disabled)
    rate_limit_per_minute: int = Field(default=0, ge=0)

    # Set AUTO_CREATE_TABLES=false in production and run `alembic upgrade head` first
    auto_create_tables: bool = True

    # CORS Allowed Origins
    cors_origins: list[str] = [
        "http://localhost",
        "http://localhost:5173",
        "http://localhost:4173",
        "http://localhost:8000",
        "http://127.0.0.1",
        "http://127.0.0.1:5173",
        "http://127.0.0.1:4173",
    ]

    # Database — see docker-compose.yml for the local Postgres service.
    database_url: str = (
        "postgresql+psycopg://agriguard:agriguard_local_dev@localhost:5432/agriguard"
    )

    # Optional Hugging Face Inference API for crop-disease image classification
    hf_api_token: str = ""
    hf_disease_model_id: str = "wambugu71/crop_leaf_diseases_vit"
    hf_inference_timeout_s: float = Field(default=15.0, gt=0)

    # LLM provider for the RAG advisory layer — IBM watsonx.ai / Granite.
    watsonx_api_key: str = ""
    watsonx_project_id: str = ""
    watsonx_url: str = "https://us-south.ml.cloud.ibm.com"
    granite_model_id: str = "ibm/granite-4-h-small"

    @field_validator("cors_origins", mode="before")
    @classmethod
    def _parse_cors_origins(cls, value: object) -> list[str]:
        if isinstance(value, str):
            origins = [item.strip() for item in value.split(",") if item.strip()]
        elif isinstance(value, list):
            origins = [str(item).strip() for item in value if str(item).strip()]
        else:
            raise TypeError("cors_origins must be a list of origins or CSV string")
        if "*" in origins:
            raise ValueError(
                "Wildcard '*' is not allowed in cors_origins when allow_credentials=True"
            )
        return origins


settings = Settings()
