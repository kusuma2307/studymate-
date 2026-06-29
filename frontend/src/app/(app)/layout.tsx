"use client";
import * as React from "react";
import { useRouter } from "next/navigation";
import { Box, CircularProgress } from "@mui/material";
import Sidebar from "@/components/Sidebar";
import { MobileTopBar, MobileBottomNav } from "@/components/MobileChrome";
import { tokens } from "@/tokens";
import { useAuth } from "@/lib/auth";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const router = useRouter();

  React.useEffect(() => {
    if (!loading && !user) router.replace("/login");
  }, [loading, user, router]);

  if (loading || !user) {
    return (
      <Box sx={{ height: "100vh", display: "grid", placeItems: "center", bgcolor: tokens.surface.ground }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ display: "flex", minHeight: "100vh", bgcolor: tokens.surface.ground }}>
      <Sidebar />
      <MobileTopBar />
      <Box
        component="main"
        sx={{ flex: 1, minWidth: 0, pt: { xs: "56px", md: 0 }, pb: { xs: "64px", md: 0 } }}
      >
        {children}
      </Box>
      <MobileBottomNav />
    </Box>
  );
}
