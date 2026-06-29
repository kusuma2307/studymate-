# StudyMate

A RAG study assistant — upload PDFs, ask cited questions, and auto-generate
summaries, flashcards and practice quizzes. Monorepo:

```
  frontend/   Next.js + React + MUI + Tailwind (deploy → Vercel)
  backend/    FastAPI + LangChain + FAISS + OpenAI + MongoDB Atlas + S3 (deploy → Render)
```

## Stack
- **Embeddings + LLM:** OpenAI (`text-embedding-3-small`, `gpt-4o-mini`)
- **Vectors:** FAISS (index files persisted to S3 so they survive restarts)
- **PDF storage:** AWS S3
- **Metadata / users / chat / cache:** MongoDB Atlas
- **Auth:** JWT (bcrypt)

## Local dev
```
# backend
cd backend && .\.venv\Scripts\Activate.ps1 && uvicorn app.main:app --reload   # :8000
# frontend
cd frontend && npm run dev                                                    # :3000
```
Backend reads `backend/.env` (see `.env.example`). Frontend reads `NEXT_PUBLIC_API_URL` (defaults to localhost:8000).

## Deploy

### Backend → Render
1. New → **Blueprint** → connect this repo (uses `render.yaml`, rootDir `backend`).
2. Set the secret env vars in the dashboard: `OPENAI_API_KEY`, `MONGODB_URI`,
   `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `S3_BUCKET`, `JWT_SECRET`,
   `FRONTEND_ORIGIN` (your Vercel URL).
3. Deploy → note the URL, e.g. `https://studymate-backend.onrender.com`.

### Frontend → Vercel
1. New Project → import this repo → **Root Directory = `frontend`**.
2. Env var: `NEXT_PUBLIC_API_URL` = the Render backend URL.
3. Deploy → note the URL, then set it as `FRONTEND_ORIGIN` on Render (for CORS).

### MongoDB Atlas
Network Access must allow Render's egress (use `0.0.0.0/0` for simplicity on free tier).
