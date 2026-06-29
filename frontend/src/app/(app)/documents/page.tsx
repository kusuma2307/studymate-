"use client";
import * as React from "react";
import {
  Box, Stack, Typography, Button, CircularProgress, Dialog, DialogContent,
} from "@mui/material";
import { Plus, FilePdf, Trash, FolderOpen } from "@phosphor-icons/react";
import { tokens } from "@/theme";
import { api, type DocItem, type IndexStats } from "@/lib/api";
import { DocumentsSkeleton } from "@/components/skeletons";

export default function DocumentsPage() {
  const [docs, setDocs] = React.useState<DocItem[]>([]);
  const [stats, setStats] = React.useState<IndexStats | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [busy, setBusy] = React.useState(false);
  const [toDelete, setToDelete] = React.useState<DocItem | null>(null);
  const inputRef = React.useRef<HTMLInputElement>(null);

  const refresh = React.useCallback(async () => {
    try {
      const d = await api.documents();
      setDocs(d.documents);
      setStats(d.stats);
    } catch {
      setDocs([]);
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => { refresh(); }, [refresh]);

  async function onUpload(files: FileList | null) {
    const list = Array.from(files ?? []).filter((f) => f.name.toLowerCase().endsWith(".pdf"));
    if (!list.length) return;
    setBusy(true);
    try { await api.uploadPdfs(list); await refresh(); } finally { setBusy(false); }
  }

  async function confirmDelete() {
    if (!toDelete) return;
    setBusy(true);
    try { await api.deleteDoc(toDelete.name); setToDelete(null); await refresh(); } finally { setBusy(false); }
  }

  const STAT_CARDS = [
    { n: stats?.documents ?? 0, l: "Documents", c: tokens.accent },
    { n: stats?.chunks ?? 0, l: "Chunks embedded", c: tokens.cyan },
    { n: `${stats?.size_mb ?? 0} MB`, l: "Total size", c: tokens.pink },
  ];

  return (
    <Stack sx={{ p: { xs: "20px 16px", md: "36px 40px" }, gap: 3 }}>
      <Stack direction="row" sx={{ alignItems: "center" }}>
        <Stack spacing={0.5} sx={{ flex: 1 }}>
          <Typography variant="h4">Documents</Typography>
          <Typography variant="body2" sx={{ color: tokens.text.secondary }}>
            Choose which materials power your answers.
          </Typography>
        </Stack>
        <Button variant="contained" startIcon={busy ? <CircularProgress size={16} color="inherit" /> : <Plus size={16} weight="bold" />}
          disabled={busy} onClick={() => inputRef.current?.click()}>
          Upload PDF
        </Button>
        <input ref={inputRef} type="file" accept="application/pdf" multiple hidden onChange={(e) => onUpload(e.target.files)} />
      </Stack>

      {!loading && (
        <Stack direction="row" spacing={2}>
          {STAT_CARDS.map((s) => (
            <Stack key={s.l} spacing={0.5} sx={{ flex: 1, p: 2.5, borderRadius: `${tokens.radius.xxl}px`, bgcolor: tokens.surface.primary }}>
              <Typography sx={{ fontFamily: "var(--font-data)", fontSize: 26, fontWeight: 600, color: s.c }}>{s.n}</Typography>
              <Typography variant="body2" sx={{ color: tokens.text.secondary }}>{s.l}</Typography>
            </Stack>
          ))}
        </Stack>
      )}

      {loading ? (
        <DocumentsSkeleton />
      ) : docs.length === 0 ? (
        <Stack sx={{ alignItems: "center", justifyContent: "center", py: 10, gap: 2 }}>
          <Box sx={{ width: 84, height: 84, borderRadius: "50%", bgcolor: tokens.accentSoft, display: "grid", placeItems: "center" }}>
            <FolderOpen size={40} color={tokens.accent} />
          </Box>
          <Typography variant="h6">Your library is empty</Typography>
          <Typography variant="body2" sx={{ color: tokens.text.secondary }}>Upload PDF notes to build your searchable study index.</Typography>
          <Button variant="contained" startIcon={<Plus size={16} weight="bold" />} onClick={() => inputRef.current?.click()}>
            Upload your first PDF
          </Button>
        </Stack>
      ) : (
        <Box sx={{ overflowX: "auto" }}>
        <Stack sx={{ minWidth: 520, borderRadius: `${tokens.radius.xxl}px`, bgcolor: tokens.surface.primary, overflow: "hidden" }}>
          <Stack direction="row" sx={{ px: 2.5, py: 1.75, bgcolor: tokens.surface.ground }}>
            {["Document", "Pages", "Chunks", "Status", ""].map((h, i) => (
              <Typography key={h} variant="caption" sx={{ flex: i === 0 ? 2 : 1, color: tokens.text.muted }}>
                {h.toUpperCase()}
              </Typography>
            ))}
          </Stack>
          {docs.map((d) => (
            <Stack key={d.name} direction="row" sx={{ alignItems: "center", px: 2.5, py: 2, borderTop: `1px solid ${tokens.surface.ground}` }}>
              <Stack direction="row" spacing={1.5} sx={{ flex: 2, alignItems: "center" }}>
                <Box sx={{ width: 36, height: 36, borderRadius: `${tokens.radius.lg}px`, bgcolor: tokens.accentSoft, display: "grid", placeItems: "center" }}>
                  <FilePdf size={18} color={tokens.accent} />
                </Box>
                <Typography variant="subtitle2">{d.name}</Typography>
              </Stack>
              <Typography sx={{ flex: 1, fontFamily: "var(--font-data)", fontSize: 14, color: tokens.text.secondary }}>{d.pages}</Typography>
              <Typography sx={{ flex: 1, fontFamily: "var(--font-data)", fontSize: 14, color: tokens.text.secondary }}>{d.chunks}</Typography>
              <Box sx={{ flex: 1 }}>
                <Stack direction="row" spacing={0.75} sx={{ alignItems: "center", px: 1.5, py: 0.5, borderRadius: `${tokens.radius.full}px`, bgcolor: tokens.surface.ground, width: "fit-content" }}>
                  <Box sx={{ width: 8, height: 8, borderRadius: "50%", bgcolor: d.status === "ready" ? tokens.green : tokens.amber }} />
                  <Typography variant="caption" sx={{ textTransform: "capitalize" }}>{d.status}</Typography>
                </Stack>
              </Box>
              <Box sx={{ flex: 1, display: "flex", justifyContent: "flex-end" }}>
                <Box component="button" onClick={() => setToDelete(d)} sx={{ border: "none", bgcolor: "transparent", cursor: "pointer", color: tokens.text.muted, "&:hover": { color: tokens.danger } }}>
                  <Trash size={18} />
                </Box>
              </Box>
            </Stack>
          ))}
        </Stack>
        </Box>
      )}

      <Dialog open={!!toDelete} onClose={() => setToDelete(null)} slotProps={{ paper: { sx: { borderRadius: `${tokens.radius.xxl}px`, width: 420 } } }}>
        <DialogContent sx={{ p: 4, textAlign: "center" }}>
          <Box sx={{ width: 64, height: 64, mx: "auto", mb: 2, borderRadius: "50%", bgcolor: tokens.dangerBg, display: "grid", placeItems: "center" }}>
            <Trash size={30} color={tokens.danger} />
          </Box>
          <Typography variant="h6" sx={{ mb: 1 }}>Delete {toDelete?.name}?</Typography>
          <Typography variant="body2" sx={{ color: tokens.text.secondary, mb: 3 }}>
            This removes the document and its {toDelete?.chunks} chunks from your index. This can&apos;t be undone.
          </Typography>
          <Stack direction="row" spacing={1.5}>
            <Button fullWidth variant="text" onClick={() => setToDelete(null)} sx={{ bgcolor: tokens.surface.ground, color: tokens.text.secondary }}>Cancel</Button>
            <Button fullWidth variant="contained" color="error" onClick={confirmDelete} disabled={busy}
              startIcon={busy ? <CircularProgress size={16} color="inherit" /> : <Trash size={15} />}>
              Delete
            </Button>
          </Stack>
        </DialogContent>
      </Dialog>
    </Stack>
  );
}
