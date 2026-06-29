"use client";
import * as React from "react";
import { Box, Stack, Typography, Button, IconButton } from "@mui/material";
import { ArrowClockwise, ArrowLeft, ArrowRight, ArrowsClockwise } from "@phosphor-icons/react";
import { tokens } from "@/theme";
import { api, ApiError, type Flashcard, type DocItem } from "@/lib/api";
import { EmptyState, ErrorState } from "../summary/page";
import { FlashcardsSkeleton } from "@/components/skeletons";
import DocPicker from "@/components/DocPicker";

export default function FlashcardsPage() {
  const [docs, setDocs] = React.useState<DocItem[]>([]);
  const [doc, setDoc] = React.useState("");
  const [cards, setCards] = React.useState<Flashcard[]>([]);
  const [status, setStatus] = React.useState<"loading" | "ready" | "empty" | "error">("loading");
  const [error, setError] = React.useState("");
  const [idx, setIdx] = React.useState(0);
  const [flipped, setFlipped] = React.useState(false);

  React.useEffect(() => {
    api.documents().then((r) => {
      setDocs(r.documents);
      if (r.documents.length) setDoc(r.documents[0].name);
      else setStatus("empty");
    }).catch(() => setStatus("empty"));
  }, []);

  const load = React.useCallback(async (name: string, force = false) => {
    if (!name) return;
    setStatus("loading");
    setIdx(0);
    setFlipped(false);
    try {
      const res = await api.flashcards(name, 12, force);
      setCards(res.cards);
      setStatus(res.cards.length ? "ready" : "empty");
    } catch (e) {
      if (e instanceof ApiError && e.status === 400) { setStatus("empty"); return; }
      setError(e instanceof ApiError ? String(e.detail) : "Failed to generate flashcards.");
      setStatus("error");
    }
  }, []);

  React.useEffect(() => { if (doc) load(doc); }, [doc, load]);

  function go(delta: number) {
    setFlipped(false);
    setIdx((i) => Math.max(0, Math.min(cards.length - 1, i + delta)));
  }

  const card = cards[idx];

  return (
    <Stack sx={{ p: { xs: "20px 16px", md: "36px 40px" }, gap: 3, height: { xs: "calc(100vh - 120px)", md: "100vh" } }}>
      <Stack direction="row" spacing={1.5} sx={{ alignItems: "center" }}>
        <Stack spacing={0.5} sx={{ flex: 1 }}>
          <Typography variant="h4">Flashcards</Typography>
          <Typography variant="body2" sx={{ color: tokens.text.secondary }}>Generated from your notes · tap a card to flip</Typography>
        </Stack>
        <DocPicker docs={docs} value={doc} onChange={setDoc} />
        {status === "ready" && <Button variant="contained" startIcon={<ArrowClockwise size={16} />} onClick={() => load(doc, true)}>Regenerate</Button>}
      </Stack>

      {status === "loading" && <FlashcardsSkeleton />}
      {status === "empty" && <EmptyState />}
      {status === "error" && <ErrorState message={error} onRetry={() => load(doc)} />}

      {status === "ready" && card && (
        <Stack spacing={2} sx={{ flex: 1 }}>
          <Box
            onClick={() => setFlipped((f) => !f)}
            sx={{
              flex: 1, cursor: "pointer", borderRadius: `${tokens.radius.xxl}px`,
              bgcolor: flipped ? tokens.surface.inverse : tokens.accent,
              display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
              gap: 2, p: 5, textAlign: "center", transition: "background-color .2s",
            }}
          >
            <Box sx={{ px: 1.75, py: 0.75, borderRadius: `${tokens.radius.full}px`, bgcolor: tokens.onAccentOverlay }}>
              <Typography variant="caption" sx={{ color: tokens.onAccent }}>
                {flipped ? "ANSWER" : `QUESTION ${idx + 1} / ${cards.length}`}
              </Typography>
            </Box>
            <Typography variant="h4" sx={{ color: tokens.onAccent, maxWidth: 600, lineHeight: 1.3 }}>
              {flipped ? card.answer : card.question}
            </Typography>
            <Stack direction="row" spacing={0.75} sx={{ alignItems: "center", px: 2, py: 1, borderRadius: `${tokens.radius.full}px`, bgcolor: tokens.onAccentOverlay }}>
              <ArrowsClockwise size={14} color={tokens.onAccent} />
              <Typography variant="subtitle2" sx={{ color: tokens.onAccent }}>{flipped ? "Tap to see question" : "Tap to reveal answer"}</Typography>
            </Stack>
          </Box>

          <Stack direction="row" spacing={1.5} sx={{ justifyContent: "center", alignItems: "center" }}>
            <IconButton onClick={() => go(-1)} disabled={idx === 0} sx={{ width: 48, height: 48, bgcolor: tokens.surface.primary }}>
              <ArrowLeft size={18} />
            </IconButton>
            <Typography sx={{ fontFamily: "var(--font-data)", fontWeight: 600, minWidth: 64, textAlign: "center" }}>
              {idx + 1} / {cards.length}
            </Typography>
            <IconButton onClick={() => go(1)} disabled={idx === cards.length - 1} sx={{ width: 48, height: 48, bgcolor: tokens.surface.primary }}>
              <ArrowRight size={18} />
            </IconButton>
          </Stack>
        </Stack>
      )}
    </Stack>
  );
}
