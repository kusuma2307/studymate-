"use client";
import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Stack, Typography, Button, Alert, CircularProgress } from "@mui/material";
import { ArrowRight } from "@phosphor-icons/react";
import AuthShell from "@/components/AuthShell";
import Field from "@/components/Field";
import { useAuth } from "@/lib/auth";
import { ApiError } from "@/lib/api";
import { tokens } from "@/tokens";

export default function SignupPage() {
  const { signup, user } = useAuth();
  const router = useRouter();
  const [name, setName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [error, setError] = React.useState("");
  const [busy, setBusy] = React.useState(false);

  React.useEffect(() => { if (user) router.replace("/"); }, [user, router]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(""); setBusy(true);
    try {
      await signup(name, email, password);
      router.replace("/");
    } catch (err) {
      setError(err instanceof ApiError ? String(err.detail) : "Sign up failed.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthShell>
      <Stack component="form" onSubmit={submit} spacing={2}>
        <Typography variant="h5">Create your account</Typography>
        <Typography variant="body2" sx={{ color: tokens.text.secondary }}>Start turning notes into knowledge.</Typography>
        {error && <Alert severity="error" sx={{ borderRadius: `${tokens.radius.lg}px` }}>{error}</Alert>}
        <Field label="Full name" value={name} onChange={(e) => setName(e.target.value)} required placeholder="Your name" />
        <Field label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required placeholder="you@example.com" />
        <Field label="Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required placeholder="••••••••" helper="At least 6 characters" />
        <Button type="submit" variant="contained" disabled={busy}
          endIcon={busy ? <CircularProgress size={16} color="inherit" /> : <ArrowRight size={16} />}>
          Create account
        </Button>
        <Stack direction="row" spacing={0.5} sx={{ justifyContent: "center" }}>
          <Typography variant="body2" sx={{ color: tokens.text.secondary }}>Already have an account?</Typography>
          <Typography variant="subtitle2" component={Link} href="/login" sx={{ color: tokens.accent, textDecoration: "none" }}>
            Sign in
          </Typography>
        </Stack>
      </Stack>
    </AuthShell>
  );
}
