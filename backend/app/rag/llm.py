"""Shared LLM factory + context formatting helpers used by every generator."""
from typing import Dict, List

from langchain_core.documents import Document
from langchain_openai import ChatOpenAI

from app.config import settings


def chat(temperature: float = 0.2) -> ChatOpenAI:
    """The generation model (OpenAI)."""
    return ChatOpenAI(
        model=settings.chat_model,
        api_key=settings.openai_api_key,
        temperature=temperature,
    )


def format_context(docs: List[Document]) -> str:
    """Turn retrieved chunks into a numbered, source-tagged context block."""
    blocks = []
    for i, d in enumerate(docs, 1):
        src = d.metadata.get("source_file", "unknown")
        page = d.metadata.get("page_number", "?")
        blocks.append(f"[{i}] ({src}, p.{page})\n{d.page_content}")
    return "\n\n".join(blocks)


def citations(docs: List[Document]) -> List[Dict[str, object]]:
    """De-duplicated (file, page) list so the UI can show exact sources."""
    seen, out = set(), []
    for d in docs:
        key = (d.metadata.get("source_file", "unknown"), d.metadata.get("page_number", "?"))
        if key in seen:
            continue
        seen.add(key)
        out.append({"source_file": key[0], "page_number": key[1]})
    return out
