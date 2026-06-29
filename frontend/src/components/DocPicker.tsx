"use client";
import * as React from "react";
import { MenuItem, Select } from "@mui/material";
import { FilePdf } from "@phosphor-icons/react";
import { tokens } from "@/tokens";

/** Compact document selector used by Summary / Flashcards / Practice (per-PDF). */
export default function DocPicker({
  docs, value, onChange,
}: {
  docs: { name: string }[];
  value: string;
  onChange: (v: string) => void;
}) {
  if (docs.length === 0) return null;
  return (
    <Select
      size="small"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      startAdornment={<FilePdf size={16} color={tokens.accent} style={{ marginRight: 8 }} />}
      sx={{
        bgcolor: tokens.surface.primary,
        borderRadius: `${tokens.radius.full}px`,
        fontWeight: 600,
        fontSize: 13,
        "& .MuiOutlinedInput-notchedOutline": { border: "none" },
        "& .MuiSelect-select": { py: 1, pl: 1.75 },
      }}
    >
      {docs.map((d) => (
        <MenuItem key={d.name} value={d.name} sx={{ fontSize: 13 }}>{d.name}</MenuItem>
      ))}
    </Select>
  );
}
