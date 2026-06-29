"use client";
import * as React from "react";
import { Box, Stack, Typography } from "@mui/material";
import { tokens } from "@/tokens";

type Props = {
  label: string;
  type?: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  placeholder?: string;
  required?: boolean;
  helper?: string;
};

/** Clean label-above input — avoids MUI's notched-outline quirks, renders consistently. */
export default function Field({ label, type = "text", value, onChange, placeholder, required, helper }: Props) {
  return (
    <Stack spacing={0.75}>
      <Typography variant="subtitle2" sx={{ color: tokens.text.primary }}>{label}</Typography>
      <Box
        component="input"
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        required={required}
        sx={{
          width: "100%",
          px: 1.5,
          py: 1,
          fontSize: 14,
          fontFamily: "var(--font-body)",
          color: tokens.text.primary,
          border: `1px solid ${tokens.border}`,
          borderRadius: `${tokens.radius.xl}px`,
          outline: "none",
          bgcolor: tokens.surface.primary,
          transition: "border-color .15s, box-shadow .15s",
          "&:focus": { borderColor: tokens.accent, boxShadow: `0 0 0 3px ${tokens.accentSoft}` },
          "&::placeholder": { color: tokens.text.muted },
        }}
      />
      {helper && <Typography variant="caption" sx={{ color: tokens.text.muted }}>{helper}</Typography>}
    </Stack>
  );
}
