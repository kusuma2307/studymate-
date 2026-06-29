"use client";
import * as React from "react";
import { Box, Stack, Typography, Button, CircularProgress } from "@mui/material";
import { ArrowClockwise, ListBullets, WarningCircle } from "@phosphor-icons/react";
import { tokens } from "@/theme";
import { api, ApiError, type Summary, type DocItem } from "@/lib/api";
import { SummarySkeleton } from "@/components/skeletons";
import DocPicker from "@/components/DocPicker";

const BAR_COLORS = [tokens.accent, tokens.cyan, tokens.pink, tokens.amber, tokens.green];

export default function SummaryPage() {
  const [docs, setDocs] = React.useState<DocItem[]>([]);
  const [doc, setDoc] = React.useState("");
  const [data, setData] = React.useState<Summary | null>(null);
  const [status, setStatus] = React.useState<"loading" | "ready" | "empty" | "error">("loading");
  const [error, setError] = React.useState("");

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
    try {
      setData(await api.summary(name, force));
      setStatus("ready");
    } catch (e) {
      if (e instanceof ApiError && e.status === 400) { setStatus("empty"); return; }
      setError(e instanceof ApiError ? String(e.detail) : "Failed to generate summary.");
      setStatus("error");
    }
  }, []);

  React.useEffect(() => { if (doc) load(doc); }, [doc, load]);

  return (
    <Stack sx={{ p: { xs: "20px 16px", md: "36px 40px" }, gap: 3 }}>
      <Stack direction="row" spacing={1.5} sx={{ alignItems: "center" }}>
        <Stack spacing={0.5} sx={{ flex: 1 }}>
          <Typography variant="h4">Summary</Typography>
          <Typography variant="body2" sx={{ color: tokens.text.secondary }}>Key points pulled from your notes</Typography>
        </Stack>
        <DocPicker docs={docs} value={doc} onChange={setDoc} />
        {status === "ready" && (
          <Button variant="contained" startIcon={<ArrowClockwise size={16} />} onClick={() => load(doc, true)}>Regenerate</Button>
        )}
      </Stack>

      {status === "loading" && <SummarySkeleton />}
      {status === "empty" && <EmptyState />}
      {status === "error" && <ErrorState message={error} onRetry={() => load(doc)} />}

      {status === "ready" && data && (
        <Stack direction={{ xs: "column", md: "row" }} spacing={2.5} sx={{ alignItems: { xs: "stretch", md: "flex-start" } }}>
          <Stack spacing={1.5} sx={{ width: { xs: "100%", md: 360 }, p: 3, borderRadius: `${tokens.radius.xxl}px`, bgcolor: tokens.surface.inverse }}>
            <Typography variant="caption" sx={{ color: tokens.accent }}>IN A NUTSHELL</Typography>
            <Typography variant="h6" sx={{ color: tokens.onAccent, lineHeight: 1.4 }}>{data.overview}</Typography>
          </Stack>
          <Stack spacing={1.5} sx={{ flex: 1 }}>
            {data.points.map((p, i) => (
              <Stack key={i} direction="row" spacing={1.75} sx={{ p: 2.25, borderRadius: `${tokens.radius.xl}px`, bgcolor: tokens.surface.primary }}>
                <Box sx={{ width: 4, borderRadius: `${tokens.radius.full}px`, bgcolor: BAR_COLORS[i % BAR_COLORS.length], alignSelf: "stretch" }} />
                <Stack spacing={0.5}>
                  <Typography variant="h6">{p.title}</Typography>
                  <Typography variant="body2" sx={{ color: tokens.text.secondary, lineHeight: 1.45 }}>{p.detail}</Typography>
                </Stack>
              </Stack>
            ))}
          </Stack>
        </Stack>
      )}
    </Stack>
  );
}

export function CenterLoad({ label }: { label: string }) {
  return (
    <Stack sx={{ alignItems: "center", justifyContent: "center", py: 10, gap: 2 }}>
      <CircularProgress />
      <Typography variant="subtitle2">{label}</Typography>
    </Stack>
  );
}

export function EmptyState() {
  return (
    <Stack sx={{ alignItems: "center", justifyContent: "center", py: 10, gap: 1.5 }}>
      <Box sx={{ width: 84, height: 84, borderRadius: "50%", bgcolor: tokens.accentSoft, display: "grid", placeItems: "center" }}>
        <ListBullets size={40} color={tokens.accent} />
      </Box>
      <Typography variant="h6">Nothing to study yet</Typography>
      <Typography variant="body2" sx={{ color: tokens.text.secondary }}>Upload a PDF on the Home page first.</Typography>
    </Stack>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <Stack sx={{ alignItems: "center", justifyContent: "center", py: 10, gap: 1.5 }}>
      <Box sx={{ width: 84, height: 84, borderRadius: "50%", bgcolor: tokens.dangerBg, display: "grid", placeItems: "center" }}>
        <WarningCircle size={40} color={tokens.danger} />
      </Box>
      <Typography variant="h6">Something went wrong</Typography>
      <Typography variant="body2" sx={{ color: tokens.text.secondary, maxWidth: 420, textAlign: "center" }}>{message}</Typography>
      <Button variant="contained" startIcon={<ArrowClockwise size={16} />} onClick={onRetry}>Try again</Button>
    </Stack>
  );
}
