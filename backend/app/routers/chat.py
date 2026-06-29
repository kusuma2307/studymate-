"""Chat history: list / fetch / delete past Q&A sessions (per user)."""
from bson import ObjectId
from fastapi import APIRouter, Depends, HTTPException

from app import db
from app.auth import get_current_user

router = APIRouter(prefix="/chat", tags=["chat"])


@router.get("/sessions")
def list_sessions(user: dict = Depends(get_current_user)):
    uid = str(user["_id"])
    out = []
    for s in db.chat_sessions().find({"user_id": uid}).sort("updated_at", -1):
        msgs = s.get("messages", [])
        first_q = next((m["text"] for m in msgs if m["role"] == "user"), "")
        out.append({
            "id": str(s["_id"]),
            "title": s.get("title", "Untitled"),
            "snippet": first_q[:60],
            "message_count": len(msgs),
            "updated_at": s.get("updated_at").isoformat() if s.get("updated_at") else None,
        })
    return {"sessions": out}


@router.get("/sessions/{session_id}")
def get_session(session_id: str, user: dict = Depends(get_current_user)):
    s = db.chat_sessions().find_one({"_id": ObjectId(session_id), "user_id": str(user["_id"])})
    if not s:
        raise HTTPException(status_code=404, detail="Conversation not found.")
    return {
        "id": str(s["_id"]),
        "title": s.get("title", "Untitled"),
        "messages": [
            {"role": m["role"], "text": m["text"], "citations": m.get("citations", [])}
            for m in s.get("messages", [])
        ],
    }


@router.delete("/sessions/{session_id}")
def delete_session(session_id: str, user: dict = Depends(get_current_user)):
    r = db.chat_sessions().delete_one({"_id": ObjectId(session_id), "user_id": str(user["_id"])})
    if r.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Conversation not found.")
    return {"deleted": session_id}
