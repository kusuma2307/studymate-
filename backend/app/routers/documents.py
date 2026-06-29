"""Document management (per-user): upload (S3 + FAISS + Mongo), list, delete."""
import uuid
from datetime import datetime, timezone
from pathlib import Path
from typing import List

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile

from app import db, storage
from app.auth import get_current_user
from app.config import TMP_DIR, settings
from app.rag import generate, ingest
from app.util import secure_filename

router = APIRouter(prefix="/documents", tags=["documents"])


def _public(d: dict) -> dict:
    return {
        "name": d["name"], "pages": d.get("pages", 0), "chunks": d.get("chunks", 0),
        "size_mb": d.get("size_mb", 0), "status": d.get("status", "ready"),
    }


def _stats(uid: str) -> dict:
    docs = list(db.documents().find({"user_id": uid}))
    return {
        "documents": len(docs),
        "chunks": sum(d.get("chunks", 0) for d in docs),
        "size_mb": round(sum(d.get("size_mb", 0) for d in docs), 2),
        "ready": ingest.index_exists(uid),
    }


@router.get("")
def list_docs(user: dict = Depends(get_current_user)):
    uid = str(user["_id"])
    docs = [_public(d) for d in db.documents().find({"user_id": uid}).sort("created_at", -1)]
    return {"documents": docs, "stats": _stats(uid)}


@router.post("/upload")
async def upload(files: List[UploadFile] = File(...), user: dict = Depends(get_current_user)):
    uid = str(user["_id"])
    errors: List[dict] = []
    staged: List[dict] = []
    max_bytes = settings.max_upload_mb * 1024 * 1024

    for f in files:
        name = secure_filename(f.filename or "")
        if not name.lower().endswith(".pdf"):
            errors.append({"file": f.filename, "reason": "Not a PDF — only .pdf files are supported."})
            continue
        data = await f.read()
        if len(data) > max_bytes:
            errors.append({"file": name, "reason": f"Too large — limit is {settings.max_upload_mb} MB."})
            continue
        key = f"pdfs/{uid}/{uuid.uuid4().hex}-{name}"
        try:
            storage.upload_bytes(key, data)
        except Exception as e:
            raise HTTPException(status_code=500, detail={"message": f"Storage upload failed: {e}", "errors": errors})
        temp = TMP_DIR / f"{uuid.uuid4().hex}.pdf"
        temp.write_bytes(data)
        staged.append({"temp": temp, "name": name, "key": key, "size_mb": round(len(data) / (1024 * 1024), 2)})

    if not staged:
        raise HTTPException(status_code=400, detail={"message": "No valid PDFs uploaded.", "errors": errors})

    items = [(s["temp"], s["name"]) for s in staged]
    try:
        per_file = ingest.add_pdfs(items, uid)
    except ValueError as e:
        for s in staged:
            storage.delete(s["key"])
        raise HTTPException(status_code=422, detail={"message": str(e), "errors": errors})
    except RuntimeError as e:
        raise HTTPException(status_code=400, detail={"message": str(e), "errors": errors})
    finally:
        for s in staged:
            s["temp"].unlink(missing_ok=True)

    new_chunks = 0
    for s in staged:
        pages, chunks = per_file.get(s["name"], (0, 0))
        new_chunks += chunks
        db.documents().update_one(
            {"user_id": uid, "name": s["name"]},
            {"$set": {
                "user_id": uid, "name": s["name"], "s3_key": s["key"],
                "pages": pages, "chunks": chunks, "size_mb": s["size_mb"],
                "status": "ready", "created_at": datetime.now(timezone.utc),
                "suggestions": generate.suggestions(uid, s["name"]),
            }},
            upsert=True,
        )
        # Re-uploads replace content → drop any stale cached study material.
        db.derived().delete_many({"user_id": uid, "doc_name": s["name"]})

    return {"indexed_files": [s["name"] for s in staged], "new_chunks": new_chunks, "errors": errors, "stats": _stats(uid)}


@router.delete("/{name}")
def delete(name: str, user: dict = Depends(get_current_user)):
    uid = str(user["_id"])
    safe = secure_filename(name)
    doc = db.documents().find_one({"user_id": uid, "name": safe})
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found.")

    try:
        storage.delete(doc["s3_key"])
    except Exception:
        pass
    db.documents().delete_one({"user_id": uid, "name": safe})
    db.derived().delete_many({"user_id": uid, "doc_name": safe})

    items = []
    for d in db.documents().find({"user_id": uid}):
        temp = storage.download_to_temp(d["s3_key"], f"{uuid.uuid4().hex}.pdf")
        items.append((temp, d["name"]))
    try:
        ingest.rebuild_index(items, uid)
    finally:
        for temp, _ in items:
            Path(temp).unlink(missing_ok=True)

    return {"deleted": safe, "stats": _stats(uid)}
