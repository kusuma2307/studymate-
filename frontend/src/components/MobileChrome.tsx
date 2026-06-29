"use client";
import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Box, Stack, Typography } from "@mui/material";
import {
  House, ChatCircleDots, ListBullets, Cards, Exam, GraduationCap, Folder, SignOut,
} from "@phosphor-icons/react";
import { tokens } from "@/tokens";
import { useAuth } from "@/lib/auth";

const showXs = { display: { xs: "flex", md: "none" } } as const;
const Z = 1100;

const NAV = [
  { href: "/", label: "Home", Icon: House },
  { href: "/ask", label: "Ask", Icon: ChatCircleDots },
  { href: "/summary", label: "Summary", Icon: ListBullets },
  { href: "/flashcards", label: "Cards", Icon: Cards },
  { href: "/practice", label: "Practice", Icon: Exam },
];

export function MobileTopBar() {
  const { user, logout } = useAuth();
  const router = useRouter();
  return (
    <Stack
      direction="row"
      sx={{
        ...showXs, alignItems: "center", gap: 1, px: 2,
        position: "fixed", top: 0, left: 0, right: 0, height: 56, zIndex: Z,
        bgcolor: tokens.surface.primary, borderBottom: `1px solid rgba(0,0,0,0.06)`,
      }}
    >
      <Stack direction="row" sx={{ alignItems: "center", gap: 1, flex: 1 }}>
        <Box sx={{ width: 30, height: 30, borderRadius: `${tokens.radius.lg}px`, bgcolor: tokens.accent, display: "grid", placeItems: "center" }}>
          <GraduationCap size={17} color={tokens.onAccent} />
        </Box>
        <Typography variant="h6">StudyMate</Typography>
      </Stack>
      <Box component={Link} href="/documents" sx={{ width: 36, height: 36, borderRadius: "50%", bgcolor: tokens.surface.ground, display: "grid", placeItems: "center", color: tokens.text.secondary }}>
        <Folder size={18} />
      </Box>
      <Box onClick={() => { logout(); router.replace("/login"); }}
        sx={{ width: 34, height: 34, borderRadius: "50%", bgcolor: tokens.pink, display: "grid", placeItems: "center", color: tokens.onAccent, fontWeight: 700, fontSize: 14, cursor: "pointer" }}>
        {(user?.name?.[0] ?? "?").toUpperCase()}
      </Box>
    </Stack>
  );
}

export function MobileBottomNav() {
  const pathname = usePathname();
  return (
    <Stack
      direction="row"
      sx={{
        ...showXs, justifyContent: "space-between", alignItems: "center", px: 1,
        position: "fixed", bottom: 0, left: 0, right: 0, height: 64, zIndex: Z,
        bgcolor: tokens.surface.primary, borderTop: `1px solid rgba(0,0,0,0.06)`,
      }}
    >
      {NAV.map(({ href, label, Icon }) => {
        const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
        return (
          <Stack key={href} component={Link} href={href}
            sx={{ alignItems: "center", justifyContent: "center", gap: 0.4, flex: 1, py: 1, textDecoration: "none" }}>
            <Icon size={22} weight={active ? "fill" : "regular"} color={active ? tokens.accent : tokens.text.muted} />
            <Typography sx={{ fontSize: 10, fontWeight: active ? 700 : 500, color: active ? tokens.accent : tokens.text.muted }}>
              {label}
            </Typography>
          </Stack>
        );
      })}
    </Stack>
  );
}
