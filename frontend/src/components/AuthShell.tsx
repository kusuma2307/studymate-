"use client";
import * as React from "react";
import { Box, Stack, Typography } from "@mui/material";
import { GraduationCap, CheckCircle } from "@phosphor-icons/react";
import { tokens } from "@/tokens";

const FEATURES = [
  "Cited answers from your own material",
  "Auto summaries & flashcards",
  "Practice quizzes that adapt",
];

export default function AuthShell({ children }: { children: React.ReactNode }) {
  return (
    <Box sx={{ display: "flex", minHeight: "100vh", bgcolor: tokens.surface.primary }}>
      {/* Brand panel */}
      <Stack
        sx={{
          width: 560, flexShrink: 0, bgcolor: tokens.accent, color: tokens.onAccent,
          p: 7, gap: 3, justifyContent: "center", display: { xs: "none", md: "flex" },
        }}
      >
        <Stack direction="row" spacing={1.25} sx={{ alignItems: "center" }}>
          <Box sx={{ width: 40, height: 40, borderRadius: `${tokens.radius.xl}px`, bgcolor: tokens.onAccentOverlayStrong, display: "grid", placeItems: "center" }}>
            <GraduationCap size={22} color={tokens.onAccent} weight="fill" />
          </Box>
          <Typography variant="h6">StudyMate</Typography>
        </Stack>
        <Typography variant="h3" sx={{ maxWidth: 420, lineHeight: 1.2 }}>
          Turn your notes into answers, flashcards and quizzes.
        </Typography>
        <Stack spacing={1.5} sx={{ pt: 1 }}>
          {FEATURES.map((f) => (
            <Stack key={f} direction="row" spacing={1.25} sx={{ alignItems: "center" }}>
              <CheckCircle size={18} color={tokens.onAccent} weight="fill" />
              <Typography sx={{ opacity: 0.92 }}>{f}</Typography>
            </Stack>
          ))}
        </Stack>
      </Stack>

      {/* Form panel */}
      <Box sx={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", p: { xs: 3, md: 5 } }}>
        <Box sx={{ width: { xs: "100%", sm: 380 } }}>{children}</Box>
      </Box>
    </Box>
  );
}
