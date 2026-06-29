/**
 * Typed client for the StudyMate FastAPI backend.
 * Attaches the JWT from localStorage as a Bearer token on every request.
 */
const BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";
const TOKEN_KEY = "studymate_token";

export const tokenStore = {
  get: () => (typeof window === "undefined" ? null : localStorage.getItem(TOKEN_KEY)),
  set: (t: string) => localStorage.setItem(TOKEN_KEY, t),
  clear: () => localStorage.removeItem(TOKEN_KEY),
};

export type Citation = { source_file: string; page_number: number | string };
export type AnswerResponse = { answer: string; citations: Citation[]; found: boolean; session_id: string };
export type DocItem = { name: string; pages: number; chunks: number; size_mb: number; status: string };
export type IndexStats = { documents: number; chunks: number; size_mb: number; ready: boolean };
export type User = { id: string; name: string; email: string };
export type AuthResponse = { token: string; user: User };
export type Flashcard = { question: string; answer: string };
export type Summary = { overview: string; points: { title: string; detail: string }[] };
export type PracticeQ = { question: string; options: string[]; correct_index: number; explanation: string };
export type ChatSessionSummary = { id: string; title: string; snippet: string; message_count: number; updated_at: string | null };
export type ChatMessage = { role: "user" | "assistant"; text: string; citations: Citation[] };

export class ApiError extends Error {
  constructor(public status: number, public detail: unknown) {
    super(typeof detail === "string" ? detail : JSON.stringify(detail));
  }
}

async function req<T>(path: string, init?: RequestInit): Promise<T> {
  const headers: Record<string, string> = {};
  if (!(init?.body instanceof FormData)) headers["Content-Type"] = "application/json";
  const token = tokenStore.get();
  if (token) headers["Authorization"] = `Bearer ${token}`;

  const res = await fetch(`${BASE}${path}`, { ...init, headers: { ...headers, ...init?.headers } });
  if (!res.ok) {
    let detail: unknown;
    try { detail = (await res.json()).detail; } catch { detail = res.statusText; }
    if (res.status === 401 && typeof window !== "undefined" && !path.startsWith("/auth")) {
      tokenStore.clear();
    }
    throw new ApiError(res.status, detail);
  }
  return res.json() as Promise<T>;
}

export const api = {
  // auth
  signup: (name: string, email: string, password: string) =>
    req<AuthResponse>("/auth/signup", { method: "POST", body: JSON.stringify({ name, email, password }) }),
  login: (email: string, password: string) =>
    req<AuthResponse>("/auth/login", { method: "POST", body: JSON.stringify({ email, password }) }),
  me: () => req<User>("/auth/me"),

  // documents
  documents: () => req<{ documents: DocItem[]; stats: IndexStats }>("/documents"),
  uploadPdfs: (files: File[]) => {
    const fd = new FormData();
    files.forEach((f) => fd.append("files", f));
    return req<{ indexed_files: string[]; new_chunks: number; errors: { file: string; reason: string }[]; stats: IndexStats }>(
      "/documents/upload", { method: "POST", body: fd },
    );
  },
  deleteDoc: (name: string) => req<{ deleted: string; stats: IndexStats }>(`/documents/${encodeURIComponent(name)}`, { method: "DELETE" }),

  // ask + chat history
  ask: (question: string, sessionId?: string, allowGeneral = false) =>
    req<AnswerResponse>("/ask", { method: "POST", body: JSON.stringify({ question, session_id: sessionId ?? null, allow_general: allowGeneral }) }),
  chatSessions: () => req<{ sessions: ChatSessionSummary[] }>("/chat/sessions"),
  chatSession: (id: string) => req<{ id: string; title: string; messages: ChatMessage[] }>(`/chat/sessions/${id}`),
  deleteSession: (id: string) => req<{ deleted: string }>(`/chat/sessions/${id}`, { method: "DELETE" }),

  // study (per-PDF, cached server-side; force=true to regenerate)
  summary: (doc?: string, force = false) =>
    req<Summary & { doc: string }>(`/study/summary?${qs({ doc, force })}`),
  flashcards: (doc?: string, count = 12, force = false) =>
    req<{ cards: Flashcard[]; doc: string }>(`/study/flashcards?${qs({ doc, count, force })}`),
  practice: (doc?: string, count = 8, force = false) =>
    req<{ questions: PracticeQ[]; doc: string }>(`/study/practice?${qs({ doc, count, force })}`),
  suggestions: () => req<{ suggestions: { question: string; doc: string }[] }>("/study/suggestions"),
};

function qs(params: Record<string, string | number | boolean | undefined>): string {
  const p = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) if (v !== undefined && v !== "") p.set(k, String(v));
  return p.toString();
}
