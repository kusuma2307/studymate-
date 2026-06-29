"""MongoDB Atlas connection + collection accessors (sync pymongo).

We use sync pymongo because the RAG work (FAISS, OpenAI calls) is blocking
anyway; FastAPI runs sync endpoints in a threadpool, so this stays simple.
"""
from functools import lru_cache

from pymongo import MongoClient
from pymongo.collection import Collection
from pymongo.database import Database

from app.config import settings


@lru_cache(maxsize=1)
def _client() -> MongoClient:
    if not settings.mongodb_uri:
        raise RuntimeError(
            "MONGODB_URI is not set. Add your Atlas connection string to backend/.env."
        )
    return MongoClient(settings.mongodb_uri, serverSelectionTimeoutMS=8000)


def get_db() -> Database:
    return _client()[settings.mongodb_db]


def documents() -> Collection:
    return get_db()["documents"]


def users() -> Collection:
    return get_db()["users"]


def chat_sessions() -> Collection:
    return get_db()["chat_sessions"]


def derived() -> Collection:
    """Cached generated study content (summary/flashcards/practice) per user+doc."""
    return get_db()["derived"]


def ping() -> bool:
    """True if Atlas is reachable (used by /health)."""
    try:
        _client().admin.command("ping")
        return True
    except Exception:
        return False
