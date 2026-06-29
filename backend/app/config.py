"""Central configuration for the StudyMate backend.

All knobs live here so the rest of the code never reads os.environ directly.
Values come from a local .env file (see .env.example).
"""
from pathlib import Path

from pydantic_settings import BaseSettings, SettingsConfigDict

# backend/app/config.py -> backend/
BASE_DIR = Path(__file__).resolve().parent.parent
DATA_DIR = BASE_DIR / "data"
INDEX_DIR = DATA_DIR / "index"
TMP_DIR = DATA_DIR / "tmp"
BLOB_DIR = DATA_DIR / "blobs"  # local PDF storage when S3 isn't configured

for _d in (INDEX_DIR, TMP_DIR, BLOB_DIR):
    _d.mkdir(parents=True, exist_ok=True)


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=BASE_DIR / ".env", env_file_encoding="utf-8", extra="ignore"
    )

    # --- OpenAI ---
    openai_api_key: str = ""
    embedding_model: str = "text-embedding-3-small"
    chat_model: str = "gpt-4o-mini"

    # --- MongoDB Atlas ---
    mongodb_uri: str = ""
    mongodb_db: str = "studymate"

    # --- AWS S3 ---
    aws_access_key_id: str = ""
    aws_secret_access_key: str = ""
    aws_region: str = "ap-south-1"
    s3_bucket: str = ""

    # --- Auth ---
    jwt_secret: str = "dev-insecure-change-me"
    jwt_expire_minutes: int = 60 * 24 * 7  # 7 days

    # --- App ---
    frontend_origin: str = "http://localhost:3000"

    # --- RAG tuning ---
    chunk_size: int = 800
    chunk_overlap: int = 100
    top_k: int = 4
    max_upload_mb: int = 20
    chat_history_messages: int = 6  # sliding-window size for conversation memory


settings = Settings()


def require_openai_key() -> None:
    if not settings.openai_api_key:
        raise RuntimeError(
            "OPENAI_API_KEY is not set. Copy backend/.env.example to "
            "backend/.env and add your key from https://platform.openai.com."
        )


def require_s3() -> None:
    if not (settings.aws_access_key_id and settings.s3_bucket):
        raise RuntimeError(
            "AWS S3 is not configured. Set AWS_ACCESS_KEY_ID, "
            "AWS_SECRET_ACCESS_KEY, AWS_REGION and S3_BUCKET in backend/.env."
        )
