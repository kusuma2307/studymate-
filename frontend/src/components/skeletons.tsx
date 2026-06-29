"use client";
import * as React from "react";
import { Box, Skeleton, Stack } from "@mui/material";
import { tokens } from "@/tokens";

/**
 * Layout-accurate skeleton loaders — each mirrors the real content of its
 * page/module so the transition to loaded content is seamless (no layout jump).
 */

const R = { lg: `${tokens.radius.lg}px`, xl: `${tokens.radius.xl}px`, xxl: `${tokens.radius.xxl}px`, full: `${tokens.radius.full}px` };
const card = { bgcolor: tokens.surface.primary } as const;

function Line({ w, h = 12 }: { w: number | string; h?: number }) {
  return <Skeleton variant="rounded" width={w} height={h} animation="wave" />;
}

/* ---------------- Documents: stat cards + table ---------------- */
export function DocumentsSkeleton() {
  return (
    <>
      <Stack direction="row" spacing={2}>
        {[0, 1, 2].map((i) => (
          <Stack key={i} spacing={1} sx={{ flex: 1, p: 2.5, borderRadius: R.xxl, ...card }}>
            <Skeleton variant="rounded" width={70} height={26} animation="wave" />
            <Line w={110} />
          </Stack>
        ))}
      </Stack>

      <Box sx={{ borderRadius: R.xxl, overflow: "hidden", ...card }}>
        <Box sx={{ px: 2.5, py: 1.75, bgcolor: tokens.surface.ground }}>
          <Line w={160} h={10} />
        </Box>
        {[0, 1, 2, 3].map((i) => (
          <Stack key={i} direction="row" spacing={0} sx={{ alignItems: "center", px: 2.5, py: 2, borderTop: `1px solid ${tokens.surface.ground}` }}>
            <Stack direction="row" spacing={1.5} sx={{ flex: 2, alignItems: "center" }}>
              <Skeleton variant="rounded" width={36} height={36} animation="wave" />
              <Line w={`${55 - i * 6}%`} />
            </Stack>
            <Box sx={{ flex: 1 }}><Line w={32} /></Box>
            <Box sx={{ flex: 1 }}><Line w={36} /></Box>
            <Box sx={{ flex: 1 }}><Skeleton variant="rounded" width={84} height={22} animation="wave" /></Box>
            <Box sx={{ flex: 1, display: "flex", justifyContent: "flex-end" }}><Skeleton variant="circular" width={20} height={20} animation="wave" /></Box>
          </Stack>
        ))}
      </Box>
    </>
  );
}

/* ---------------- Summary: overview tile + points list ---------------- */
export function SummarySkeleton() {
  return (
    <Stack direction="row" spacing={2.5} sx={{ alignItems: "flex-start" }}>
      <Stack spacing={1.5} sx={{ width: 360, p: 3, borderRadius: R.xxl, bgcolor: tokens.surface.inverse }}>
        <Skeleton variant="rounded" width={100} height={12} animation="wave" sx={{ bgcolor: "#ffffff22" }} />
        {[90, 80, 60].map((w, i) => (
          <Skeleton key={i} variant="rounded" width={`${w}%`} height={18} animation="wave" sx={{ bgcolor: "#ffffff1a" }} />
        ))}
      </Stack>
      <Stack spacing={1.5} sx={{ flex: 1 }}>
        {[0, 1, 2, 3].map((i) => (
          <Stack key={i} direction="row" spacing={1.75} sx={{ p: 2.25, borderRadius: R.xl, ...card }}>
            <Skeleton variant="rounded" width={4} height={44} animation="wave" />
            <Stack spacing={0.75} sx={{ flex: 1 }}>
              <Line w={`${40 - i * 4}%`} h={14} />
              <Line w="92%" />
              <Line w="70%" />
            </Stack>
          </Stack>
        ))}
      </Stack>
    </Stack>
  );
}

/* ---------------- Flashcards: big card + controls ---------------- */
export function FlashcardsSkeleton() {
  return (
    <Stack spacing={2} sx={{ flex: 1 }}>
      <Skeleton variant="rounded" animation="wave" sx={{ flex: 1, minHeight: 320, borderRadius: R.xxl }} />
      <Stack direction="row" spacing={1.5} sx={{ justifyContent: "center", alignItems: "center" }}>
        <Skeleton variant="circular" width={40} height={40} animation="wave" />
        <Skeleton variant="rounded" width={64} height={20} animation="wave" />
        <Skeleton variant="circular" width={40} height={40} animation="wave" />
      </Stack>
    </Stack>
  );
}

/* ---------------- Practice: progress + question card ---------------- */
export function PracticeSkeleton() {
  return (
    <>
      <Stack spacing={1}>
        <Stack direction="row" sx={{ justifyContent: "space-between" }}>
          <Line w={110} />
          <Line w={36} />
        </Stack>
        <Skeleton variant="rounded" width="100%" height={10} animation="wave" sx={{ borderRadius: R.full }} />
      </Stack>
      <Stack spacing={2.25} sx={{ p: 4, borderRadius: R.xxl, ...card }}>
        <Stack spacing={1}>
          <Line w="80%" h={18} />
          <Line w="55%" h={18} />
        </Stack>
        <Stack spacing={1.5}>
          {[0, 1, 2, 3].map((i) => (
            <Stack key={i} direction="row" spacing={1.75} sx={{ alignItems: "center", px: 2.25, py: 1.75, borderRadius: R.xl, bgcolor: tokens.surface.ground }}>
              <Skeleton variant="circular" width={30} height={30} animation="wave" />
              <Line w={`${60 - i * 8}%`} />
            </Stack>
          ))}
        </Stack>
      </Stack>
    </>
  );
}

/* ---------------- Ask: chat-history session list ---------------- */
export function ChatHistorySkeleton() {
  return (
    <Stack spacing={0.5}>
      {[0, 1, 2, 3, 4].map((i) => (
        <Stack key={i} spacing={0.5} sx={{ p: "10px 12px" }}>
          <Stack direction="row" spacing={0.75} sx={{ alignItems: "center" }}>
            <Skeleton variant="circular" width={14} height={14} animation="wave" />
            <Line w={`${70 - i * 6}%`} h={11} />
          </Stack>
          <Line w="85%" h={9} />
        </Stack>
      ))}
    </Stack>
  );
}
