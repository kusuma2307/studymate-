"""Grounded Q&A with conversation memory and an optional general-knowledge fallback.

Modes (per request, via allow_general):
  strict  (default) → answer ONLY from the user's notes; refuse otherwise.
  hybrid            → prefer the notes; if they don't cover it, answer from general
                      knowledge but clearly label it as NOT from their notes.

Flow: (optional) condense follow-up -> retrieve -> generate with history + chunks.
Prompts are built from message objects (not templates) so braces in user text or
PDF chunks can't break anything.
"""
from typing import Dict, List, Optional

from langchain_core.documents import Document
from langchain_core.messages import AIMessage, HumanMessage, SystemMessage

from app.rag.llm import chat, citations, format_context
from app.rag.retriever import retrieve

GENERAL_LABEL = "⚠️ Not from your notes — general knowledge:"

STRICT_SYSTEM = (
    "You are StudyMate, a study assistant. Answer the student's question using "
    "ONLY the provided context from their own notes. Use the conversation so far "
    "to understand follow-up questions. If the context does not contain the answer, "
    "say so plainly and do not guess. Be concise and accurate. Do not invent "
    "citations — the app shows sources separately."
)

HYBRID_SYSTEM = (
    "You are StudyMate, a study assistant. Prefer to answer using the provided "
    "context from the student's notes. Use the conversation so far to understand "
    "follow-up questions. If — and only if — the context does NOT contain the "
    f"answer, you may answer from your general knowledge, but you MUST begin that "
    f"answer with exactly '{GENERAL_LABEL}' so the student knows it is not from "
    "their material. When the context does cover it, answer from the context "
    "normally (no label). Be concise and accurate."
)

GENERAL_ONLY_SYSTEM = (
    "You are StudyMate. The student has no notes relevant to this question. Answer "
    f"from your general knowledge, and begin your answer with exactly '{GENERAL_LABEL}'. "
    "Be concise and accurate."
)

CONDENSE_PROMPT = (
    "Given the conversation so far and a follow-up question, rewrite the follow-up "
    "as a standalone question that includes any context needed to search a "
    "knowledge base. If it is already standalone, return it unchanged. "
    "Output ONLY the rewritten question, nothing else."
)


def _history_messages(history: List[dict]):
    out = []
    for m in history:
        out.append(HumanMessage(content=m["text"]) if m["role"] == "user" else AIMessage(content=m["text"]))
    return out


def _condense(question: str, history: List[dict]) -> str:
    convo = "\n".join(f"{m['role']}: {m['text']}" for m in history)
    msgs = [
        SystemMessage(content=CONDENSE_PROMPT),
        HumanMessage(content=f"Conversation:\n{convo}\n\nFollow-up: {question}\n\nStandalone question:"),
    ]
    return chat(temperature=0).invoke(msgs).content.strip()


def answer(question: str, user_id: str, history: Optional[List[dict]] = None,
           allow_general: bool = False) -> Dict[str, object]:
    history = history or []

    # 1. Condense only when there's prior context (no cost on the first question).
    search_query = question
    if history:
        try:
            search_query = _condense(question, history) or question
        except Exception:
            search_query = question

    # 2. Retrieve from the user's index.
    docs: List[Document] = retrieve(search_query, user_id)

    # 3a. No relevant chunks.
    if not docs:
        if not allow_general:
            return {"answer": "I couldn't find anything relevant in your notes.", "citations": [], "found": False}
        msgs = [SystemMessage(content=GENERAL_ONLY_SYSTEM), *_history_messages(history), HumanMessage(content=question)]
        return {"answer": chat().invoke(msgs).content.strip(), "citations": [], "found": False}

    # 3b. Generate with history + chunks + question.
    user_turn = (
        f"Question: {question}\n\n"
        f"Context (excerpts from the student's notes):\n{format_context(docs)}\n\n"
        "Write the answer now."
    )
    system = HYBRID_SYSTEM if allow_general else STRICT_SYSTEM
    messages = [SystemMessage(content=system), *_history_messages(history), HumanMessage(content=user_turn)]
    text = chat().invoke(messages).content.strip()

    # If it fell back to general knowledge, the chunk citations don't apply.
    used_general = text.startswith(GENERAL_LABEL)
    return {
        "answer": text,
        "citations": [] if used_general else citations(docs),
        "found": not used_general,
    }
