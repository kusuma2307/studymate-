# StudyMate Backend (FastAPI + RAG)

A Retrieval-Augmented Generation API: upload PDFs (stored in **AWS S3**), embed
them into a local **FAISS** index, then ask grounded, cited questions — plus
auto summaries, flashcards, and practice quizzes. Embeddings + LLM run on
**OpenAI**; document/user/chat metadata lives in **MongoDB Atlas**.

## Stack

| Concern | Tech |
|---|---|
| API | FastAPI |
| RAG | LangChain |
| Vectors | FAISS (local, on disk) |
| Embeddings + LLM | OpenAI (`text-embedding-3-small`, `gpt-4o-mini`) |
| PDF blobs | AWS S3 |
| Metadata / users / chat | MongoDB Atlas |

## Setup

```powershell
# from studymate/backend
.\.venv\Scripts\Activate.ps1            # venv already created with Python 3.12
pip install -r requirements.txt         # already installed once

copy .env.example .env                  # then fill in the keys below
uvicorn app.main:app --reload
```

Fill `backend/.env`:
- `OPENAI_API_KEY` — platform.openai.com (needs ~$5 prepaid credit)
- `MONGODB_URI` — Atlas → Connect → Drivers connection string
- `AWS_ACCESS_KEY_ID` / `AWS_SECRET_ACCESS_KEY` / `AWS_REGION` / `S3_BUCKET`

Check wiring at http://localhost:8000/health and docs at http://localhost:8000/docs.

## Endpoints

| Method | Path | Purpose |
|---|---|---|
| GET | `/health` | API up? openai/s3/mongo wired? index ready? |
| POST | `/documents/upload` | Upload PDF(s) → S3 → embed → FAISS → Mongo |
| GET | `/documents` | List indexed docs + stats |
| DELETE | `/documents/{name}` | Remove from S3 + Mongo, rebuild FAISS |
| POST | `/ask` | RAG Q&A → answer + citations |
| GET | `/study/summary` | Bullet summary |
| GET | `/study/flashcards?count=12` | Q→A flashcards |
| GET | `/study/practice?count=8` | MCQ practice questions |

## How the RAG flows through the code

```
upload → routers/documents.py  → S3 (blob) + ingest.add_pdfs (FAISS) + Mongo (metadata)
ingest → rag/ingest.py         load PDF → chunk → embed (OpenAI) → FAISS
ask    → rag/retriever.py      embed question → FAISS similarity search
       → rag/qa.py             augment prompt with chunks → OpenAI → cited answer
study  → rag/generate.py       sample chunks → OpenAI → JSON study material
```
