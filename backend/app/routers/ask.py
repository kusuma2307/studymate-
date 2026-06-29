"""RAG Q&A endpoint — answers are user-scoped and persisted to a chat session."""
from datetime import datetime, timezone

from bson import ObjectId
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel

from app import db
from app.auth import get_current_user
from app.config import settings
from app.rag import ingest
from app.rag.qa import answer

router = APIRouter(prefix="/ask", tags=["ask"])


class AskRequest(BaseModel):
    question: str
    session_id: str | None = None
    allow_general: bool = False


@router.post("")
def ask(req: AskRequest, user: dict = Depends(get_current_user)):
    uid = str(user["_id"])
    question = req.question.strip()
    if not question:
        raise HTTPException(status_code=400, detail="Empty question.")
    if not ingest.index_exists(uid):
        raise HTTPException(status_code=400, detail="Upload PDFs first.")

    # Load recent history (sliding window) for conversation memory.
    history: list[dict] = []
    if req.session_id:
        sess = db.chat_sessions().find_one({"_id": ObjectId(req.session_id), "user_id": uid})
        if sess:
            recent = sess.get("messages", [])[-settings.chat_history_messages:]
            history = [{"role": m["role"], "text": m["text"]} for m in recent]

    try:
        result = answer(question, uid, history, allow_general=req.allow_general)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

    now = datetime.now(timezone.utc)
    user_msg = {"role": "user", "text": question, "created_at": now}
    ai_msg = {"role": "assistant", "text": result["answer"], "citations": result["citations"], "created_at": now}

    if req.session_id:
        db.chat_sessions().update_one(
            {"_id": ObjectId(req.session_id), "user_id": uid},
            {"$push": {"messages": {"$each": [user_msg, ai_msg]}}, "$set": {"updated_at": now}},
        )
        session_id = req.session_id
    else:
        title = " ".join(question.split()[:6]) + ("…" if len(question.split()) > 6 else "")
        res = db.chat_sessions().insert_one({
            "user_id": uid, "title": title, "created_at": now, "updated_at": now,
            "messages": [user_msg, ai_msg],
        })
        session_id = str(res.inserted_id)

    return {**result, "session_id": session_id}
