"use client";
import * as React from "react";
import Link from "next/link";
import { Box, Stack, Typography, Button, CircularProgress, Alert } from "@mui/material";
import {
  UploadSimple,
  Plus,
  ChatCircleDots,
  ListBullets,
  Cards,
  Exam,
  CheckCircle,
} from "@phosphor-icons/react";
import { tokens } from "@/tokens";
import { api, ApiError } from "@/lib/api";
import { useAuth } from "@/lib/auth";

const TILES = [
  { href: "/ask", label: "Ask a question", desc: "Get cited answers", Icon: ChatCircleDots, color: tokens.accent },
  { href: "/summary", label: "Summarize", desc: "Key points fast", Icon: ListBullets, color: tokens.cyan },
  { href: "/flashcards", label: "Flashcards", desc: "Revise actively", Icon: Cards, color: tokens.pink },
  { href: "/practice", label: "Practice", desc: "Quiz yourself", Icon: Exam, color: tokens.amber },
];

type State =
  | { kind: "idle" }
  | { kind: "uploading" }
  | { kind: "success"; files: string[]; chunks: number }
  | { kind: "error"; message: string };

export default function HomePage() {
  const { user } = useAuth();
  const firstName = user?.name?.split(" ")[0] ?? "there";
  const [state, setState] = React.useState<State>({ kind: "idle" });
  const [drag, setDrag] = React.useState(false);
  const inputRef = React.useRef<HTMLInputElement>(null);

  async function handleFiles(fileList: FileList | null) {
    const files = Array.from(fileList ?? []).filter((f) => f.name.toLowerCase().endsWith(".pdf"));
    if (!files.length) {
      setState({ kind: "error", message: "Please choose PDF files." });
      return;
    }
    setState({ kind: "uploading" });
    try {
      const res = await api.uploadPdfs(files);
      setState({ kind: "success", files: res.indexed_files, chunks: res.new_chunks });
    } catch (e) {
      const msg =
        e instanceof ApiError
          ? typeof e.detail === "object" && e.detail && "message" in e.detail
            ? String((e.detail as { message: string }).message)
            : String(e.detail)
          : "Upload failed. Is the backend running?";
      setState({ kind: "error", message: msg });
    }
  }

  return (
    <Stack sx={{ p: { xs: "20px 16px", md: "36px 40px" }, gap: 3.5 }}>
      <Stack direction="row" sx={{ alignItems: "center" }}>
        <Stack spacing={0.5} sx={{ flex: 1 }}>
          <Typography variant="h4">
            Hi {firstName} 👋
          </Typography>
          <Typography sx={{ color: tokens.text.secondary }}>
            Upload your notes and turn them into answers, summaries and flashcards.
          </Typography>
        </Stack>
        <Box
          sx={{
            width: 44, height: 44, borderRadius: "50%", bgcolor: tokens.pink,
            display: { xs: "none", md: "grid" }, placeItems: "center", color: tokens.text.inverse, fontWeight: 700,
          }}
        >
          {(firstName[0] ?? "?").toUpperCase()}
        </Box>
      </Stack>

      {state.kind === "success" && (
        <Alert
          icon={<CheckCircle size={22} weight="fill" />}
          severity="success"
          sx={{ borderRadius: `${tokens.radius.xl}px`, alignItems: "center" }}
          action={
            <Button component={Link} href="/ask" variant="contained">
              Ask a question
            </Button>
          }
        >
          Indexed {state.files.join(", ")} · {state.chunks} chunks embedded.
        </Alert>
      )}
      {state.kind === "error" && (
        <Alert severity="error" sx={{ borderRadius: `${tokens.radius.xl}px` }}>
          {state.message}
        </Alert>
      )}

      <Box
        onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => { e.preventDefault(); setDrag(false); handleFiles(e.dataTransfer.files); }}
        onClick={() => inputRef.current?.click()}
        sx={{
          cursor: "pointer",
          borderRadius: `${tokens.radius.xxl}px`,
          bgcolor: tokens.surface.tile,
          border: `2px dashed ${drag ? tokens.text.primary : tokens.accent}`,
          p: 6,
          display: "flex", flexDirection: "column", alignItems: "center", gap: 1.75, textAlign: "center",
        }}
      >
        <Box sx={{ width: 64, height: 64, borderRadius: "50%", bgcolor: tokens.surface.primary, display: "grid", placeItems: "center" }}>
          {state.kind === "uploading" ? <CircularProgress size={28} /> : <UploadSimple size={30} color={tokens.accent} />}
        </Box>
        <Typography variant="h6">
          {state.kind === "uploading" ? "Indexing your notes…" : "Drop your PDF notes here"}
        </Typography>
        <Typography variant="body2" sx={{ color: tokens.text.secondary }}>
          {state.kind === "uploading" ? "Embedding chunks — this takes a moment" : "or click to browse · PDF up to 20 MB"}
        </Typography>
        {state.kind !== "uploading" && (
          <Button variant="contained" startIcon={<Plus size={16} weight="bold" />}>
            Choose files
          </Button>
        )}
        <input
          ref={inputRef}
          type="file"
          accept="application/pdf"
          multiple
          hidden
          onChange={(e) => handleFiles(e.target.files)}
        />
      </Box>

      <Typography variant="h6">
        What do you want to do?
      </Typography>
      <Stack direction="row" sx={{ flexWrap: "wrap", gap: 2 }}>
        {TILES.map(({ href, label, desc, Icon, color }) => (
          <Stack
            key={href}
            component={Link}
            href={href}
            spacing={1.5}
            sx={{
              flex: { xs: "1 1 45%", md: 1 }, p: 2.5, borderRadius: `${tokens.radius.xxl}px`,
              bgcolor: tokens.surface.primary, textDecoration: "none",
              transition: "transform .12s", "&:hover": { transform: "translateY(-2px)" },
            }}
          >
            <Box sx={{ width: 44, height: 44, borderRadius: `${tokens.radius.xl}px`, bgcolor: color, display: "grid", placeItems: "center" }}>
              <Icon size={22} color={tokens.text.inverse} weight="fill" />
            </Box>
            <Typography sx={{ fontWeight: 700, color: tokens.text.primary }}>{label}</Typography>
            <Typography variant="body2" sx={{ color: tokens.text.secondary }}>{desc}</Typography>
          </Stack>
        ))}
      </Stack>
    </Stack>
  );
}
