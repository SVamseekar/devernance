"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { BillingCard } from "@/components/billing-card";
import { LegalCard } from "@/components/settings/legal-card";
import { ApiKeysCard } from "@/components/settings/api-keys-card";
import { DangerZoneCard } from "@/components/settings/danger-zone-card";
import { api } from "@/lib/api";

const ROLES = [
  "ADMIN",
  "AI_ENGINEERING_LEAD",
  "COMPLIANCE_OFFICER",
  "LEGAL_COUNSEL",
  "AUDITOR",
] as const;

export default function SettingsPage() {
  const qc = useQueryClient();
  const { data: me } = useQuery({ queryKey: ["me"], queryFn: api.me, retry: false });
  const admin = me?.role === "ADMIN";
  const canManageKeys = admin || me?.role === "AI_ENGINEERING_LEAD";
  const users = useQuery({ enabled: admin, queryKey: ["admin", "users"], queryFn: api.admin.users });
  const invites = useQuery({ enabled: admin, queryKey: ["admin", "invites"], queryFn: api.admin.invites });
  const ops = useQuery({ enabled: admin, queryKey: ["ops", "readiness"], queryFn: api.ops.readiness });
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<(typeof ROLES)[number]>("COMPLIANCE_OFFICER");
  const [invitedEmail, setInvitedEmail] = useState<string | null>(null);

  const invite = useMutation({
    mutationFn: () => api.admin.inviteUser({ email, role }),
    onSuccess: (created) => {
      setInvitedEmail(created.email);
      setEmail("");
      void qc.invalidateQueries({ queryKey: ["admin"] });
    },
  });

  return (
    <div className="desk-surface">
      <nav className="settings-index" aria-label="Workspace settings">
        <a href="#members">Members</a>
        <a href="#billing">Billing</a>
        {canManageKeys && <a href="#api-keys">API keys</a>}
        {!me?.demo && <a href="#legal">Legal</a>}
        {admin && !me?.demo && <a href="#data">Export and delete</a>}
        {admin && <a href="#operations">Operations</a>}
      </nav>
      <Card id="members">
        <CardHeader>
          <CardTitle>Workspace members</CardTitle>
          <CardDescription>
            {admin ? "Invite colleagues by email. Auditors and legal counsel are free viewers." : "Ask a workspace admin to invite a colleague or view the member list."}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {admin && <>
          <form
            className="flex flex-wrap items-end gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              invite.mutate();
            }}
          >
            <label className="text-xs">
              Email
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1 block w-56 rounded-lg border border-border bg-background px-3 py-2 text-sm"
              />
            </label>
            <label className="text-xs">
              Role
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as (typeof ROLES)[number])}
                className="mt-1 block rounded-lg border border-border bg-background px-3 py-2 text-sm"
              >
                {ROLES.map((r) => (
                  <option key={r} value={r}>
                    {r.replaceAll("_", " ")}
                  </option>
                ))}
              </select>
            </label>
            <Button type="submit" size="sm" disabled={invite.isPending || !email}>
              Invite
            </Button>
          </form>
          {invite.isError && (
            <p className="text-xs text-destructive">
              Could not send the invitation. Check the email address and try again.
            </p>
          )}
          {invitedEmail && (
            <p className="rounded-lg bg-muted px-3 py-2 text-xs">
              If {invitedEmail} can be invited, an invitation link is on its way to that inbox.
            </p>
          )}
          <ul className="text-sm">
            {(users.data ?? []).map((user) => (
              <li key={user.id} className="member-row">
                {user.email} <span>{user.role.replaceAll("_", " ")}</span>
              </li>
            ))}
          </ul>
          {(invites.data ?? []).length > 0 && (
            <p className="text-xs text-muted-foreground">
              Open invites: {invites.data?.map((i) => i.email).join(", ")}
            </p>
          )}
          </>}
        </CardContent>
      </Card>

      <BillingCard />
      {canManageKeys && <ApiKeysCard />}
      <LegalCard />

      <DangerZoneCard />

      {admin && <Card id="operations">
        <CardHeader>
          <CardTitle>Operator checklist</CardTitle>
          <CardDescription>
            Admin checks for deployment readiness. These checks do not establish an SLA or SOC 2 compliance.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {ops.isError && (
            <p className="text-xs text-muted-foreground">Could not load the operator checklist.</p>
          )}
          {ops.data && (
            <div className="space-y-2 text-sm">
              <p>
                Production-ready (this checklist):{" "}
                <strong>{ops.data.productionReady ? "yes" : "not yet"}</strong>
              </p>
              <ul className="list-disc pl-5 text-xs text-muted-foreground">
                {Object.entries(ops.data.checks).map(([k, v]) => (
                  <li key={k}>
                    {k}: {v ? "ok" : "missing"}
                  </li>
                ))}
              </ul>
              {ops.data.blockers.length > 0 && (
                <ul className="list-disc pl-5 text-xs text-destructive">
                  {ops.data.blockers.map((b) => (
                    <li key={b}>{b}</li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </CardContent>
      </Card>}
    </div>
  );
}
