"""PDF blob storage with graceful fallback.

If AWS S3 is configured (keys + bucket in .env), PDFs live in S3.
Otherwise they fall back to local disk (data/blobs/) so the app is fully
usable without AWS. The interface is identical either way, so switching to
S3 later is just a matter of filling in the .env values — no code changes.
"""
import shutil
from functools import lru_cache
from pathlib import Path

from app.config import BLOB_DIR, TMP_DIR, settings


def using_s3() -> bool:
    return bool(settings.aws_access_key_id and settings.aws_secret_access_key and settings.s3_bucket)


@lru_cache(maxsize=1)
def _client():
    import boto3

    return boto3.client(
        "s3",
        region_name=settings.aws_region,
        aws_access_key_id=settings.aws_access_key_id,
        aws_secret_access_key=settings.aws_secret_access_key,
    )


def _local_path(key: str) -> Path:
    return BLOB_DIR / key


def upload_bytes(key: str, data: bytes) -> None:
    if using_s3():
        _client().put_object(
            Bucket=settings.s3_bucket, Key=key, Body=data, ContentType="application/pdf"
        )
    else:
        p = _local_path(key)
        p.parent.mkdir(parents=True, exist_ok=True)
        p.write_bytes(data)


def download_to_temp(key: str, filename: str) -> Path:
    """Materialize a blob to data/tmp/ for parsing and return the local path."""
    dest = TMP_DIR / filename
    if using_s3():
        _client().download_file(settings.s3_bucket, key, str(dest))
    else:
        shutil.copyfile(_local_path(key), dest)
    return dest


def delete(key: str) -> None:
    if using_s3():
        _client().delete_object(Bucket=settings.s3_bucket, Key=key)
    else:
        _local_path(key).unlink(missing_ok=True)


# --- generic file helpers (used to persist the FAISS index to S3) ---

def upload_file(key: str, path: Path) -> None:
    _client().upload_file(str(path), settings.s3_bucket, key)


def download_file(key: str, path: Path) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    _client().download_file(settings.s3_bucket, key, str(path))


def exists(key: str) -> bool:
    try:
        _client().head_object(Bucket=settings.s3_bucket, Key=key)
        return True
    except Exception:
        return False
