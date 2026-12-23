"use client";

import { useEffect, useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AuthCard } from "@/components/auth/auth-card";
import { PasswordField } from "@/components/auth/password-field";
import { Button } from "@/components/ui/button";
import { siteConfig } from "@/lib/site-config";

type Preview = {
  email: string;
  role: string;
  tenantName: string;
  expiresAt: string;
  expired: boolean;
  accepted: boolean;
};

function InviteForm() {
  const params = useSearchParams();
  const token = params.get("token") ?? "";
  const router = useRouter();
  const [preview, setPreview] = useState<Preview | null>(null);
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!token) return;
    fetch(`/api/auth/invites/${encodeURIComponent(token)}`)
      .then(async (res) => {
        if (!res.ok) throw new Error("Invite not found");
        return res.json();
      })
      .then(setPreview)
      .catch(() => setError("This invite is invalid or has expired."));
  }, [token]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const res = await fetch("/api/auth/accept-invite", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token, password }),
    });
    setBusy(false);
    if (!res.ok) {
      setError("Could not accept invite. Use a password of at least 12 characters.");
      return;
    }
    router.replace("/command");
  }

  return (
    <AuthCard title="Accept workspace invite" description={siteConfig.name}>
      {token && !preview && !error && <p role="status">Checking your invitation…</p>}
      {preview?.accepted && <p>This invitation has already been accepted. Sign in to open your workspace.</p>}
      {preview?.expired && !preview.accepted && <p>This invitation has expired. Ask your workspace admin for a new link.</p>}
      {error && <p role="alert" className="mt-4 text-sm text-destructive">{error}</p>}
      {preview && !preview.expired && !preview.accepted && (
        <form onSubmit={onSubmit} className="mt-6 space-y-4">
          <p className="text-sm">
            {preview.email} · {preview.role} · {preview.tenantName}
          </p>
          <div className="space-y-1.5">
            <label htmlFor="password" className="block text-sm font-medium">Password (12+ characters)</label>
            <PasswordField
              id="password"
              disabled={busy}
              autoComplete="new-password"
              minLength={12}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          <Button type="submit" disabled={busy || password.length < 12}>
            {busy ? "Saving…" : "Join workspace"}
          </Button>
        </form>
      )}
      {!token && <p className="mt-4 text-sm">Open the link in your invitation email to join a workspace.</p>}
    </AuthCard>
  );
}

export default function InvitePage() {
  return (
    <Suspense fallback={<p className="p-8 text-sm">Loading invite…</p>}>
      <InviteForm />
    </Suspense>
  );
}
