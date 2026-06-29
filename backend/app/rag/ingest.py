"""FAISS indexing pipeline: PDF -> text+pages -> chunks -> embeddings -> FAISS.

Multi-user: each user has their OWN FAISS index at data/index/<user_id>/, so a
query only ever searches that user's material.

Durability for deployment: the FAISS index files are also persisted to S3
(faiss/<user_id>/index.{faiss,pkl}). On a fresh/ephemeral host (e.g. Render) the
index is pulled from S3 on demand. If S3 isn't configured (pure local dev), it
stays on local disk only.
"""
import shutil
from pathlib import Path
from typing import Dict, List, Tuple

from langchain_community.vectorstores import FAISS
from langchain_community.document_loaders import PyPDFLoader
from langchain_core.documents import Document
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_openai import OpenAIEmbeddings

from app import storage
from app.config import INDEX_DIR, require_openai_key, settings

FILES = ("index.faiss", "index.pkl")


def _embeddings() -> OpenAIEmbeddings:
    """The embedding model — turns text into meaning-vectors (OpenAI)."""
    return OpenAIEmbeddings(model=settings.embedding_model, api_key=settings.openai_api_key)


def _index_path(user_id: str) -> Path:
    return INDEX_DIR / user_id


def _s3_key(user_id: str, file: str) -> str:
    return f"faiss/{user_id}/{file}"


def _push_index(user_id: str) -> None:
    """Upload the freshly-saved index files to S3 (durable storage)."""
    if not storage.using_s3():
        return
    target = _index_path(user_id)
    for f in FILES:
        storage.upload_file(_s3_key(user_id, f), target / f)


def _ensure_local(user_id: str) -> None:
    """Make sure the index files exist locally, pulling from S3 if needed."""
    target = _index_path(user_id)
    if (target / "index.faiss").exists():
        return
    if storage.using_s3() and storage.exists(_s3_key(user_id, "index.faiss")):
        for f in FILES:
            storage.download_file(_s3_key(user_id, f), target / f)


def _delete_index(user_id: str) -> None:
    if _index_path(user_id).exists():
        shutil.rmtree(_index_path(user_id))
    if storage.using_s3():
        for f in FILES:
            try:
                storage.delete(_s3_key(user_id, f))
            except Exception:
                pass


def index_exists(user_id: str) -> bool:
    if (_index_path(user_id) / "index.faiss").exists():
        return True
    return storage.using_s3() and storage.exists(_s3_key(user_id, "index.faiss"))


def _load_pdf(path: Path, display_name: str) -> List[Document]:
    """Step 1 — read each page, tagging it with its display name + 1-based page."""
    docs = PyPDFLoader(str(path)).load()
    for d in docs:
        d.metadata["source_file"] = display_name
        d.metadata["page_number"] = d.metadata.get("page", 0) + 1
    return docs


def _split(docs: List[Document]) -> List[Document]:
    """Step 2 — cut pages into overlapping chunks small enough to be precise."""
    splitter = RecursiveCharacterTextSplitter(
        chunk_size=settings.chunk_size,
        chunk_overlap=settings.chunk_overlap,
        separators=["\n\n", "\n", ". ", " ", ""],
    )
    return splitter.split_documents(docs)


def add_pdfs(items: List[Tuple[Path, str]], user_id: str) -> Dict[str, Tuple[int, int]]:
    """Embed PDFs into the user's FAISS index (then persist it to S3)."""
    require_openai_key()
    if not items:
        raise ValueError("No PDFs provided.")

    per_file: Dict[str, Tuple[int, int]] = {}
    chunks: List[Document] = []
    for path, name in items:
        pages = _load_pdf(path, name)
        fc = _split(pages)
        per_file[name] = (len(pages), len(fc))
        chunks.extend(fc)

    if not chunks:
        raise ValueError(
            "No extractable text found. The PDF may be a scanned image "
            "(OCR is not supported)."
        )

    target = _index_path(user_id)
    embeddings = _embeddings()
    if index_exists(user_id):
        _ensure_local(user_id)
        store = FAISS.load_local(str(target), embeddings, allow_dangerous_deserialization=True)
        store.add_documents(chunks)
    else:
        store = FAISS.from_documents(chunks, embeddings)
    store.save_local(str(target))
    _push_index(user_id)
    return per_file


def rebuild_index(items: List[Tuple[Path, str]], user_id: str) -> Dict[str, Tuple[int, int]]:
    """Wipe and rebuild this user's index from scratch (used after a delete)."""
    _delete_index(user_id)
    if not items:
        return {}
    return add_pdfs(items, user_id)


def load_index(user_id: str) -> FAISS:
    require_openai_key()
    if not index_exists(user_id):
        raise FileNotFoundError("No index found. Upload PDFs first.")
    _ensure_local(user_id)
    return FAISS.load_local(
        str(_index_path(user_id)), _embeddings(), allow_dangerous_deserialization=True
    )
