"use client";
import * as React from "react";
import { Box, Stack, Typography, IconButton, CircularProgress, Chip, Switch, Tooltip } from "@mui/material";
import {
  Sparkle, PaperPlaneRight, ChatCircleDots, FileText, ArrowUpRight, WarningCircle,
  Plus, MagnifyingGlass, ChatCircle, Trash,
} from "@phosphor-icons/react";
import { tokens } from "@/tokens";
import { api, ApiError, type Citation, type ChatSessionSummary } from "@/lib/api";
import { ChatHistorySkeleton } from "@/components/skeletons";

type Msg =
  | { role: "user"; text: string }
  | { role: "assistant"; text: string; citations: Citation[]; found: boolean }
  | { role: "error"; text: string };

const FALLBACK_SUGGESTIONS = [
  "Explain the key concept in simple terms",
  "Summarise this in 5 points",
  "Give me an example",
];

export default function AskPage() {
  const [messages, setMessages] = React.useState<Msg[]>([]);
  const [input, setInput] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [sessionId, setSessionId] = React.useState<string | undefined>(undefined);
  const [sessions, setSessions] = React.useState<ChatSessionSummary[]>([]);
  const [search, setSearch] = React.useState("");
  const [sessionsLoading, setSessionsLoading] = React.useState(true);
  const [allowGeneral, setAllowGeneral] = React.useState(false);
  const [suggestions, setSuggestions] = React.useState<{ question: string; doc: string }[]>([]);
  const endRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => { api.suggestions().then((r) => setSuggestions(r.suggestions)).catch(() => {}); }, []);

  React.useEffect(() => { setAllowGeneral(localStorage.getItem("studymate_allow_general") === "1"); }, []);
  function toggleGeneral(v: boolean) {
    setAllowGeneral(v);
    localStorage.setItem("studymate_allow_general", v ? "1" : "0");
  }

  const refreshSessions = React.useCallback(() => {
    api.chatSessions().then((r) => setSessions(r.sessions)).catch(() => {}).finally(() => setSessionsLoading(false));
  }, []);

  React.useEffect(() => { refreshSessions(); }, [refreshSessions]);
  React.useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages, loading]);

  async function send(question: string) {
    const q = question.trim();
    if (!q || loading) return;
    setInput("");
    setMessages((m) => [...m, { role: "user", text: q }]);
    setLoading(true);
    try {
      const res = await api.ask(q, sessionId, allowGeneral);
      setSessionId(res.session_id);
      setMessages((m) => [...m, { role: "assistant", text: res.answer, citations: res.citations, found: res.found }]);
      refreshSessions();
    } catch (e) {
      const msg = e instanceof ApiError ? String(e.detail) : "Something went wrong. Is the backend running?";
      setMessages((m) => [...m, { role: "error", text: msg }]);
    } finally {
      setLoading(false);
    }
  }

  function newChat() {
    setMessages([]);
    setSessionId(undefined);
    setInput("");
  }

  async function openSession(id: string) {
    if (id === sessionId) return;
    setLoading(true);
    try {
      const s = await api.chatSession(id);
      setMessages(s.messages.map((m) => m.role === "user"
        ? { role: "user", text: m.text }
        : { role: "assistant", text: m.text, citations: m.citations, found: true }));
      setSessionId(id);
    } catch { /* ignore */ } finally { setLoading(false); }
  }

  async function removeSession(id: string, e: React.MouseEvent) {
    e.stopPropagation();
    await api.deleteSession(id).catch(() => {});
    if (id === sessionId) newChat();
    refreshSessions();
  }

  const filtered = sessions.filter((s) =>
    (s.title + s.snippet).toLowerCase().includes(search.toLowerCase()));
  const empty = messages.length === 0 && !loading;

  return (
    <Stack direction="row" sx={{ height: { xs: "calc(100vh - 120px)", md: "100vh" } }}>
      {/* History panel */}
      <Stack sx={{ display: { xs: "none", md: "flex" }, width: 280, flexShrink: 0, bgcolor: tokens.surface.primary, p: "24px 16px", gap: 1.75, height: { xs: "calc(100vh - 120px)", md: "100vh" } }}>
        <Stack direction="row" spacing={1} onClick={newChat}
          sx={{ alignItems: "center", justifyContent: "center", py: 1.25, borderRadius: `${tokens.radius.full}px`, bgcolor: tokens.accent, color: tokens.onAccent, cursor: "pointer", "&:hover": { opacity: 0.92 } }}>
          <Plus size={16} weight="bold" />
          <Typography variant="subtitle2">New chat</Typography>
        </Stack>

        <Stack direction="row" spacing={1} sx={{ alignItems: "center", px: 1.75, py: 1.25, borderRadius: `${tokens.radius.full}px`, bgcolor: tokens.surface.ground }}>
          <MagnifyingGlass size={15} color={tokens.text.muted} />
          <Box component="input" value={search} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearch(e.target.value)}
            placeholder="Search chats"
            sx={{ flex: 1, border: "none", outline: "none", bgcolor: "transparent", fontFamily: "var(--font-body)", fontSize: 13, color: tokens.text.primary }} />
        </Stack>

        <Stack spacing={0.5} sx={{ overflowY: "auto", flex: 1 }}>
          {sessionsLoading && <ChatHistorySkeleton />}
          {!sessionsLoading && filtered.length === 0 && (
            <Typography variant="caption" sx={{ color: tokens.text.muted, px: 1.5, py: 1 }}>
              {sessions.length === 0 ? "No conversations yet" : "No matches"}
            </Typography>
          )}
          {!sessionsLoading && filtered.map((s) => {
            const active = s.id === sessionId;
            return (
              <Stack key={s.id} onClick={() => openSession(s.id)}
                sx={{ p: "10px 12px", borderRadius: `${tokens.radius.xl}px`, cursor: "pointer", bgcolor: active ? tokens.accentSoft : "transparent", "&:hover": { bgcolor: active ? tokens.accentSoft : tokens.surface.ground }, "&:hover .del": { opacity: 1 } }}>
                <Stack direction="row" spacing={0.75} sx={{ alignItems: "center" }}>
                  <ChatCircle size={14} color={active ? tokens.accent : tokens.text.muted} />
                  <Typography variant="subtitle2" noWrap sx={{ flex: 1, color: active ? tokens.accent : tokens.text.primary }}>
                    {s.title}
                  </Typography>
                  <Box component="span" className="del" onClick={(e: React.MouseEvent) => removeSession(s.id, e)}
                    sx={{ opacity: 0, display: "flex", color: tokens.text.muted, "&:hover": { color: tokens.danger } }}>
                    <Trash size={14} />
                  </Box>
                </Stack>
                <Typography variant="caption" noWrap sx={{ color: tokens.text.muted }}>{s.snippet}</Typography>
              </Stack>
            );
          })}
        </Stack>
      </Stack>

      {/* Main thread */}
      <Stack sx={{ flex: 1, minWidth: 0, height: { xs: "calc(100vh - 120px)", md: "100vh" } }}>
        <Stack direction="row" sx={{ p: "28px 40px 16px", alignItems: "center", gap: 2 }}>
          <Stack sx={{ gap: 0.25, flex: 1 }}>
            <Typography variant="h5">Ask your notes</Typography>
            <Typography variant="body2" sx={{ color: tokens.text.secondary }}>
              {allowGeneral
                ? "Uses your notes first, then general knowledge (clearly labelled)."
                : "Answers come only from your uploaded material, with page citations."}
            </Typography>
          </Stack>
          <Tooltip title="When your notes don't cover a question, allow answers from general knowledge — clearly labelled as not from your notes.">
            <Stack direction="row" spacing={0.5} sx={{ alignItems: "center", pl: 1.75, pr: 0.75, py: 0.5, borderRadius: `${tokens.radius.full}px`, bgcolor: tokens.surface.primary }}>
              <Typography noWrap
                sx={{ fontSize: 12.5, fontWeight: 600, color: allowGeneral ? tokens.accent : tokens.text.secondary }}>
                {allowGeneral ? "Notes + general" : "My notes only"}
              </Typography>
              <Switch size="small" checked={allowGeneral} onChange={(e) => toggleGeneral(e.target.checked)} />
            </Stack>
          </Tooltip>
        </Stack>

        <Box sx={{ flex: 1, overflowY: "auto", px: 5 }}>
          {empty ? (
            <Stack sx={{ height: "100%", alignItems: "center", justifyContent: "center", gap: 2 }}>
              <Box sx={{ width: 84, height: 84, borderRadius: "50%", bgcolor: tokens.accentSoft, display: "grid", placeItems: "center" }}>
                <ChatCircleDots size={40} color={tokens.accent} />
              </Box>
              <Typography variant="h6">Ask anything about your notes</Typography>
              <Typography variant="body2" sx={{ color: tokens.text.secondary, maxWidth: 460, textAlign: "center" }}>
                Try one of these to get started — every answer links back to the exact page.
              </Typography>
              <Stack spacing={1.25} sx={{ width: 560, maxWidth: "100%" }}>
                {(suggestions.length
                  ? suggestions
                  : FALLBACK_SUGGESTIONS.map((q) => ({ question: q, doc: "" }))
                ).map((s, i) => (
                  <Stack key={i} direction="row" spacing={1.25} onClick={() => send(s.question)}
                    sx={{ alignItems: "center", px: 2.25, py: 1.5, borderRadius: `${tokens.radius.full}px`, bgcolor: tokens.surface.primary, cursor: "pointer", "&:hover": { bgcolor: tokens.accentSoft } }}>
                    <Sparkle size={16} color={tokens.accent} />
                    <Stack sx={{ flex: 1, minWidth: 0 }}>
                      <Typography variant="body2" noWrap>{s.question}</Typography>
                      {s.doc && <Typography variant="caption" noWrap sx={{ color: tokens.text.muted }}>{s.doc}</Typography>}
                    </Stack>
                    <ArrowUpRight size={14} color={tokens.text.muted} />
                  </Stack>
                ))}
              </Stack>
            </Stack>
          ) : (
            <Stack spacing={2.5} sx={{ pb: 2 }}>
              {messages.map((m, i) => <MessageRow key={i} msg={m} />)}
              {loading && <Thinking />}
              <div ref={endRef} />
            </Stack>
          )}
        </Box>

        <Stack direction="row" spacing={1.5} sx={{ alignItems: "center", p: "16px 40px 24px" }}>
          <Box component="input" value={input}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setInput(e.target.value)}
            onKeyDown={(e: React.KeyboardEvent) => { if (e.key === "Enter") send(input); }}
            placeholder="Ask anything about your notes..."
            sx={{ flex: 1, border: "none", outline: "none", px: 2, py: 1.25, borderRadius: `${tokens.radius.full}px`, bgcolor: tokens.surface.primary, fontFamily: "var(--font-body)", fontSize: 14, color: tokens.text.primary }} />
          <IconButton onClick={() => send(input)} disabled={loading}
            sx={{ width: 40, height: 40, bgcolor: tokens.accent, color: tokens.onAccent, "&:hover": { bgcolor: tokens.accent, opacity: 0.9 }, "&.Mui-disabled": { bgcolor: tokens.accentSoft } }}>
            <PaperPlaneRight size={18} />
          </IconButton>
        </Stack>
      </Stack>
    </Stack>
  );
}

function MessageRow({ msg }: { msg: Msg }) {
  if (msg.role === "user") {
    return (
      <Stack direction="row" sx={{ justifyContent: "flex-end" }}>
        <Box sx={{ maxWidth: 520, px: 2, py: 1.5, borderRadius: "16px 16px 4px 16px", bgcolor: tokens.accent, color: tokens.onAccent }}>
          <Typography variant="body1">{msg.text}</Typography>
        </Box>
      </Stack>
    );
  }
  if (msg.role === "error") {
    return (
      <Stack direction="row" spacing={1.5}>
        <Avatar />
        <Box sx={{ maxWidth: 560, p: 2.25, borderRadius: "16px 16px 16px 4px", bgcolor: tokens.dangerTint, border: `1px solid ${tokens.dangerBorder}` }}>
          <Stack direction="row" spacing={1} sx={{ alignItems: "center", mb: 1 }}>
            <WarningCircle size={18} color={tokens.danger} weight="fill" />
            <Typography variant="subtitle1">Something went wrong</Typography>
          </Stack>
          <Typography variant="body2" sx={{ color: tokens.text.secondary }}>{msg.text}</Typography>
        </Box>
      </Stack>
    );
  }
  return (
    <Stack direction="row" spacing={1.5}>
      <Avatar />
      <Box sx={{ maxWidth: 680, p: 2.25, borderRadius: "16px 16px 16px 4px", bgcolor: tokens.surface.primary }}>
        <Typography variant="body1" sx={{ lineHeight: 1.5, whiteSpace: "pre-wrap" }}>{msg.text}</Typography>
        {msg.citations.length > 0 && (
          <Stack direction="row" spacing={1} sx={{ mt: 1.5, flexWrap: "wrap" }}>
            {msg.citations.map((c, i) => (
              <Chip key={i} size="small" icon={<FileText size={13} color={tokens.accent} />}
                label={`${c.source_file} · p.${c.page_number}`}
                sx={{ bgcolor: tokens.accentSoft, color: tokens.accent, fontWeight: 600, "& .MuiChip-icon": { color: tokens.accent } }} />
            ))}
          </Stack>
        )}
      </Box>
    </Stack>
  );
}

function Avatar() {
  return (
    <Box sx={{ width: 36, height: 36, flexShrink: 0, borderRadius: "50%", bgcolor: tokens.surface.inverse, display: "grid", placeItems: "center" }}>
      <Sparkle size={18} color={tokens.onAccent} weight="fill" />
    </Box>
  );
}

function Thinking() {
  return (
    <Stack direction="row" spacing={1.5}>
      <Avatar />
      <Box sx={{ p: 2.25, borderRadius: "16px 16px 16px 4px", bgcolor: tokens.surface.primary, display: "flex", gap: 1.25, alignItems: "center" }}>
        <CircularProgress size={16} />
        <Typography variant="subtitle2">Searching your notes…</Typography>
      </Box>
    </Stack>
  );
}
