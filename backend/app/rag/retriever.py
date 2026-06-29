"""Retrieval: embed the question and find the closest chunks in the user's index."""
from typing import List

from langchain_core.documents import Document

from app.config import settings
from app.rag.ingest import load_index


def retrieve(query: str, user_id: str, k: int | None = None) -> List[Document]:
    """Top-k chunks from THIS user's index whose vectors are nearest the query."""
    store = load_index(user_id)
    return store.similarity_search(query, k=k or settings.top_k)


def sample_documents(user_id: str, doc_name: str | None = None, limit: int = 24) -> List[Document]:
    """A spread of chunks from the user's index, optionally scoped to one document
    (for per-PDF summary/flashcards/practice/suggestions)."""
    store = load_index(user_id)
    docs = list(store.docstore._dict.values())
    if doc_name:
        docs = [d for d in docs if d.metadata.get("source_file") == doc_name]
    if len(docs) <= limit:
        return docs
    step = len(docs) / limit
    return [docs[int(i * step)] for i in range(limit)]
