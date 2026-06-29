"use client";
import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Box, Stack, Typography, IconButton, Skeleton } from "@mui/material";
import {
  House,
  ChatCircleDots,
  ListBullets,
  Cards,
  Exam,
  Folder,
  GraduationCap,
  SignOut,
} from "@phosphor-icons/react";
import { tokens } from "@/tokens";
import { api, type IndexStats } from "@/lib/api";
import { useAuth } from "@/lib/auth";

const NAV = [
  { href: "/", label: "Home", Icon: House },
  { href: "/ask", label: "Ask", Icon: ChatCircleDots },
  { href: "/summary", label: "Summary", Icon: ListBullets },
  { href: "/flashcards", label: "Flashcards", Icon: Cards },
  { href: "/practice", label: "Practice", Icon: Exam },
  { href: "/documents", label: "Documents", Icon: Folder },
];

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();
  const [stats, setStats] = React.useState<IndexStats | null>(null);

  React.useEffect(() => {
    api.documents().then((d) => setStats(d.stats)).catch(() => setStats(null));
  }, [pathname]);

  return (
    <Stack
      sx={{
        display: { xs: "none", md: "flex" },
        width: 264,
        flexShrink: 0,
        height: "100vh",
        bgcolor: tokens.surface.primary,
        p: "28px 16px",
        gap: 3,
        position: "sticky",
        top: 0,
      }}
    >
      <Stack direction="row" spacing={1.25} sx={{ alignItems: "center", px: 1 }}>
        <Box
          sx={{
            width: 36,
            height: 36,
            borderRadius: `${tokens.radius.xl}px`,
            bgcolor: tokens.accent,
            display: "grid",
            placeItems: "center",
          }}
        >
          <GraduationCap size={20} color={tokens.text.inverse} weight="fill" />
        </Box>
        <Typography variant="h6">
          StudyMate
        </Typography>
      </Stack>

      <Stack spacing={0.5}>
        {NAV.map(({ href, label, Icon }) => {
          const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
          return (
            <Stack
              key={href}
              component={Link}
              href={href}
              direction="row"
              spacing={1.5}
              sx={{
                alignItems: "center",
                px: 2,
                py: 1.25,
                borderRadius: `${tokens.radius.full}px`,
                textDecoration: "none",
                color: active ? tokens.text.inverse : tokens.text.secondary,
                bgcolor: active ? tokens.accent : "transparent",
                transition: "background-color .15s",
                "&:hover": { bgcolor: active ? tokens.accent : tokens.accentSoft },
              }}
            >
              <Icon size={20} weight={active ? "fill" : "regular"} />
              <Typography variant="body1">
                {label}
              </Typography>
            </Stack>
          );
        })}
      </Stack>

      <Box sx={{ flex: 1 }} />

      <Stack
        sx={{ p: 2, borderRadius: `${tokens.radius.xxl}px`, bgcolor: tokens.accentSoft }}
        spacing={0.75}
      >
        {stats === null ? (
          <>
            <Skeleton variant="rounded" width={92} height={13} animation="wave" />
            <Skeleton variant="rounded" width={140} height={10} animation="wave" />
          </>
        ) : (
          <>
            <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
              <Box sx={{ width: 8, height: 8, borderRadius: "50%", bgcolor: stats.ready ? tokens.green : tokens.text.muted }} />
              <Typography variant="subtitle2">{stats.ready ? "Index ready" : "No index yet"}</Typography>
            </Stack>
            <Typography variant="caption" sx={{ color: tokens.text.secondary }}>
              {stats.documents > 0
                ? `${stats.documents} document${stats.documents > 1 ? "s" : ""} · ${stats.chunks} chunks`
                : "Upload a PDF to get started"}
            </Typography>
          </>
        )}
      </Stack>

      <Stack direction="row" spacing={1.25} sx={{ alignItems: "center", px: 1 }}>
        <Box sx={{ width: 34, height: 34, borderRadius: "50%", bgcolor: tokens.pink, display: "grid", placeItems: "center", color: tokens.onAccent, fontWeight: 700, fontSize: 14 }}>
          {(user?.name?.[0] ?? "?").toUpperCase()}
        </Box>
        <Stack sx={{ flex: 1, minWidth: 0 }}>
          <Typography noWrap variant="subtitle2">{user?.name ?? "Account"}</Typography>
          <Typography noWrap variant="overline" sx={{ color: tokens.text.muted }}>{user?.email ?? ""}</Typography>
        </Stack>
        <IconButton onClick={() => { logout(); router.replace("/login"); }} title="Sign out">
          <SignOut size={18} color={tokens.text.secondary} />
        </IconButton>
      </Stack>
    </Stack>
  );
}
