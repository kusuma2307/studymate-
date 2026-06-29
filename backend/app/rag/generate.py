"""Summary, flashcards, practice, and suggestion generators (per-PDF).

All are RAG: they pull representative chunks from ONE document in the index and
ask the LLM to produce structured study material grounded in that content.
Results are cached by the caller (routers/study.py + documents upload) so the
LLM is only called once per document, not on every page visit.
"""
import json
from typing import Any, Dict, List, Optional

from langchain_core.prompts import ChatPromptTemplate

from app.rag.llm import chat, format_context
from app.rag.retriever import sample_documents


def _json_chain(system: str, user: str, temperature: float = 0.3):
    prompt = ChatPromptTemplate.from_messages([("system", system), ("user", user)])
    return prompt | chat(temperature=temperature)


def _parse_json(text: str) -> Any:
    text = text.strip()
    if text.startswith("```"):
        text = text.split("```", 2)[1]
        if text.lstrip().startswith("json"):
            text = text.lstrip()[4:]
    start = min((i for i in (text.find("["), text.find("{")) if i != -1), default=0)
    end = max(text.rfind("]"), text.rfind("}")) + 1
    return json.loads(text[start:end])


def summary(user_id: str, doc_name: Optional[str] = None) -> Dict[str, Any]:
    context = format_context(sample_documents(user_id, doc_name, 20))
    chain = _json_chain(
        "You create concise study summaries from a student's notes. Respond ONLY with JSON.",
        "From the context below, produce a JSON object:\n"
        '{{"overview": "one or two sentence big-picture summary", '
        '"points": [{{"title": "short topic", "detail": "one sentence"}}]}}\n'
        "Give 4-8 points covering the most important ideas.\n\nContext:\n{context}",
    )
    return _parse_json(chain.invoke({"context": context}).content)


def flashcards(user_id: str, doc_name: Optional[str] = None, count: int = 12) -> List[Dict[str, str]]:
    context = format_context(sample_documents(user_id, doc_name, 24))
    chain = _json_chain(
        "You create study flashcards from a student's notes. Respond ONLY with JSON.",
        "From the context, create {count} flashcards as a JSON array: "
        '[{{"question": "...", "answer": "..."}}]. '
        "Questions should test understanding; answers must be short and correct.\n\n"
        "Context:\n{context}",
    )
    cards = _parse_json(chain.invoke({"context": context, "count": count}).content)
    return cards if isinstance(cards, list) else cards.get("cards", [])


def practice(user_id: str, doc_name: Optional[str] = None, count: int = 8) -> List[Dict[str, Any]]:
    context = format_context(sample_documents(user_id, doc_name, 24))
    chain = _json_chain(
        "You create multiple-choice practice questions from a student's notes. Respond ONLY with JSON.",
        "From the context, create {count} MCQs as a JSON array: "
        '[{{"question": "...", "options": ["A","B","C","D"], '
        '"correct_index": 0, "explanation": "why, briefly"}}]. '
        "Exactly one correct option each.\n\nContext:\n{context}",
    )
    items = _parse_json(chain.invoke({"context": context, "count": count}).content)
    return items if isinstance(items, list) else items.get("questions", [])


def suggestions(user_id: str, doc_name: str, count: int = 3) -> List[str]:
    """Short, specific study questions about ONE document — generated at upload."""
    context = format_context(sample_documents(user_id, doc_name, 12))
    chain = _json_chain(
        "You suggest study questions a student could ask about their notes. Respond ONLY with JSON.",
        "From the context, list {count} short, specific questions a student might ask "
        "about this material. Return a JSON array of plain strings.\n\nContext:\n{context}",
        temperature=0.4,
    )
    try:
        out = _parse_json(chain.invoke({"context": context, "count": count}).content)
        return [str(q) for q in out][:count] if isinstance(out, list) else []
    except Exception:
        return []
