"use client";
import * as React from "react";
import { Box, Stack, Typography, Button } from "@mui/material";
import { CheckCircle, XCircle, Lightbulb, ArrowRight, Trophy, ArrowsClockwise } from "@phosphor-icons/react";
import { tokens } from "@/theme";
import { api, ApiError, type PracticeQ, type DocItem } from "@/lib/api";
import { EmptyState, ErrorState } from "../summary/page";
import { PracticeSkeleton } from "@/components/skeletons";
import DocPicker from "@/components/DocPicker";

export default function PracticePage() {
  const [docs, setDocs] = React.useState<DocItem[]>([]);
  const [doc, setDoc] = React.useState("");
  const [qs, setQs] = React.useState<PracticeQ[]>([]);
  const [status, setStatus] = React.useState<"loading" | "ready" | "empty" | "error">("loading");
  const [error, setError] = React.useState("");
  const [idx, setIdx] = React.useState(0);
  const [picked, setPicked] = React.useState<number | null>(null);
  const [score, setScore] = React.useState(0);
  const [done, setDone] = React.useState(false);

  React.useEffect(() => {
    api.documents().then((r) => {
      setDocs(r.documents);
      if (r.documents.length) setDoc(r.documents[0].name);
      else setStatus("empty");
    }).catch(() => setStatus("empty"));
  }, []);

  const load = React.useCallback(async (name: string, force = false) => {
    if (!name) return;
    setStatus("loading"); setIdx(0); setPicked(null); setScore(0); setDone(false);
    try {
      const res = await api.practice(name, 8, force);
      setQs(res.questions);
      setStatus(res.questions.length ? "ready" : "empty");
    } catch (e) {
      if (e instanceof ApiError && e.status === 400) { setStatus("empty"); return; }
      setError(e instanceof ApiError ? String(e.detail) : "Failed to generate questions.");
      setStatus("error");
    }
  }, []);

  React.useEffect(() => { if (doc) load(doc); }, [doc, load]);

  const q = qs[idx];
  function pick(i: number) {
    if (picked !== null) return;
    setPicked(i);
    if (i === q.correct_index) setScore((s) => s + 1);
  }
  function next() {
    if (idx === qs.length - 1) { setDone(true); return; }
    setIdx((i) => i + 1); setPicked(null);
  }

  if (status === "loading") return <Shell docs={docs} doc={doc} onDoc={setDoc}><PracticeSkeleton /></Shell>;
  if (status === "empty") return <Shell docs={docs} doc={doc} onDoc={setDoc}><EmptyState /></Shell>;
  if (status === "error") return <Shell docs={docs} doc={doc} onDoc={setDoc}><ErrorState message={error} onRetry={() => load(doc)} /></Shell>;

  if (done) {
    const pct = Math.round((score / qs.length) * 100);
    return (
      <Shell docs={docs} doc={doc} onDoc={setDoc}>
        <Stack sx={{ alignItems: "center", justifyContent: "center", py: 6, gap: 2.5 }}>
          <Box sx={{ width: 96, height: 96, borderRadius: "50%", bgcolor: tokens.green, display: "grid", placeItems: "center" }}>
            <Trophy size={46} color={tokens.onAccent} weight="fill" />
          </Box>
          <Typography variant="h4">{pct >= 60 ? "Great work! 🌟" : "Keep practicing 💪"}</Typography>
          <Typography variant="body1" sx={{ color: tokens.text.secondary }}>You scored {score} out of {qs.length}</Typography>
          <Stack direction="row" spacing={2} sx={{ pt: 1 }}>
            {[["Correct", score, tokens.green], ["Missed", qs.length - score, tokens.danger], [`${pct}%`, "Score", tokens.accent]].map((s, i) => (
              <Stack key={i} spacing={0.5} sx={{ alignItems: "center", p: 3, width: 160, borderRadius: `${tokens.radius.xxl}px`, bgcolor: tokens.surface.primary }}>
                <Typography sx={{ fontFamily: "var(--font-data)", fontSize: 30, fontWeight: 600, color: (i === 2 ? s[2] : s[2]) as string }}>{i === 2 ? s[0] : s[1]}</Typography>
                <Typography variant="body2" sx={{ color: tokens.text.secondary }}>{i === 2 ? s[1] : s[0]}</Typography>
              </Stack>
            ))}
          </Stack>
          <Button variant="contained" startIcon={<ArrowsClockwise size={16} />} onClick={() => load(doc, true)}>Try again</Button>
        </Stack>
      </Shell>
    );
  }

  return (
    <Shell docs={docs} doc={doc} onDoc={setDoc}>
      <Stack spacing={1}>
        <Stack direction="row" sx={{ justifyContent: "space-between" }}>
          <Typography variant="subtitle2" sx={{ color: tokens.text.secondary }}>Question {idx + 1} of {qs.length}</Typography>
          <Typography variant="subtitle2" sx={{ color: tokens.accent }}>{Math.round(((idx) / qs.length) * 100)}%</Typography>
        </Stack>
        <Box sx={{ height: 10, borderRadius: `${tokens.radius.full}px`, bgcolor: tokens.surface.tile, overflow: "hidden" }}>
          <Box sx={{ height: "100%", width: `${(idx / qs.length) * 100}%`, bgcolor: tokens.accent, transition: "width .3s" }} />
        </Box>
      </Stack>

      <Stack spacing={2.25} sx={{ p: 4, borderRadius: `${tokens.radius.xxl}px`, bgcolor: tokens.surface.primary }}>
        <Typography variant="h5" sx={{ lineHeight: 1.3 }}>{q.question}</Typography>
        <Stack spacing={1.5}>
          {q.options.map((opt, i) => {
            const isCorrect = i === q.correct_index;
            const isPicked = i === picked;
            const reveal = picked !== null;
            const bg = reveal && isCorrect ? tokens.successTint : reveal && isPicked ? tokens.dangerTint : tokens.surface.ground;
            const border = reveal && isCorrect ? tokens.green : reveal && isPicked ? tokens.danger : "transparent";
            return (
              <Stack key={i} direction="row" spacing={1.75} onClick={() => pick(i)}
                sx={{ alignItems: "center", px: 2.25, py: 1.75, borderRadius: `${tokens.radius.xl}px`, bgcolor: bg, border: `2px solid ${border}`, cursor: reveal ? "default" : "pointer" }}>
                <Box sx={{ width: 30, height: 30, borderRadius: "50%", display: "grid", placeItems: "center", bgcolor: reveal && isCorrect ? tokens.green : reveal && isPicked ? tokens.danger : tokens.surface.primary, color: reveal && (isCorrect || isPicked) ? tokens.onAccent : tokens.text.secondary, fontFamily: "var(--font-data)", fontSize: 13, fontWeight: 600 }}>
                  {String.fromCharCode(65 + i)}
                </Box>
                <Typography variant="body1" sx={{ flex: 1 }}>{opt}</Typography>
                {reveal && isCorrect && <CheckCircle size={22} color={tokens.green} weight="fill" />}
                {reveal && isPicked && !isCorrect && <XCircle size={22} color={tokens.danger} weight="fill" />}
              </Stack>
            );
          })}
        </Stack>
        {picked !== null && (
          <Stack direction="row" spacing={1.25} sx={{ alignItems: "center", p: 1.75, borderRadius: `${tokens.radius.xl}px`, bgcolor: picked === q.correct_index ? tokens.successTint : tokens.dangerTint }}>
            <Lightbulb size={18} color={picked === q.correct_index ? tokens.green : tokens.amber} weight="fill" />
            <Typography variant="body2">{q.explanation}</Typography>
          </Stack>
        )}
      </Stack>

      {picked !== null && (
        <Stack direction="row" sx={{ justifyContent: "flex-end" }}>
          <Button variant="contained" endIcon={<ArrowRight size={18} />} onClick={next}>
            {idx === qs.length - 1 ? "See results" : "Next question"}
          </Button>
        </Stack>
      )}
    </Shell>
  );
}

function Shell({ docs, doc, onDoc, children }: { docs: DocItem[]; doc: string; onDoc: (v: string) => void; children: React.ReactNode }) {
  return (
    <Stack sx={{ p: { xs: "20px 16px", md: "36px 40px" }, gap: 3 }}>
      <Stack direction="row" spacing={1.5} sx={{ alignItems: "center" }}>
        <Stack spacing={0.5} sx={{ flex: 1 }}>
          <Typography variant="h4">Practice</Typography>
          <Typography variant="body2" sx={{ color: tokens.text.secondary }}>Test yourself on your notes</Typography>
        </Stack>
        <DocPicker docs={docs} value={doc} onChange={onDoc} />
      </Stack>
      {children}
    </Stack>
  );
}
