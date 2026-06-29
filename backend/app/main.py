"""StudyMate FastAPI app — multi-user RAG study assistant backend.

Run from backend/:  uvicorn app.main:app --reload
Interactive docs:    http://localhost:8000/docs
"""
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app import db, storage
from app.config import settings
from app.routers import ask, auth, chat, documents, study


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Ensure a unique index on user email (idempotent).
    try:
        db.users().create_index("email", unique=True)
    except Exception:
        pass
    yield


app = FastAPI(title="StudyMate API", version="0.2.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    # FRONTEND_ORIGIN may be a comma-separated list (e.g. localhost + the Vercel URL)
    allow_origins=[o.strip() for o in settings.frontend_origin.split(",") if o.strip()],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(documents.router)
app.include_router(ask.router)
app.include_router(chat.router)
app.include_router(study.router)


@app.get("/health", tags=["meta"])
def health():
    """Quick check the API is up and which services are wired."""
    return {
        "status": "ok",
        "openai_configured": bool(settings.openai_api_key),
        "storage": "s3" if storage.using_s3() else "local",
        "mongodb_connected": db.ping() if settings.mongodb_uri else False,
    }
