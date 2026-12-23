"use client";

import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Overview } from "./overview";
import Link from "next/link";
import { useContracts } from "@/hooks/use-contracts";
import { useOpenWorkflows } from "@/hooks/use-open-workflows";
import { useSystems } from "@/hooks/use-systems";
import { api, ApiError } from "@/lib/api";
import { firstPendingStage } from "@/lib/workflow-helpers";
import { allowMockFallback } from "@/lib/live-mode";
import { MOCK_CONTRACTS } from "@/lib/mock-data";
import { normaliseDecision, cn, formatDate } from "@/lib/utils";
import {
  ShieldAlert, AlertTriangle, CheckCircle2, Clock,
  ShieldCheck, FileText, GitBranch
} from "lucide-react";
import { DecisionBadge } from "@/components/decision-badge";
import { useDashboard } from "@/context/dashboard-context";
import { Modal } from "@/components/ui/modal";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { CertificationReadinessCard } from "@/components/certification-readiness-card";

const ACTOR_NAMES: Record<string, string> = {
  "actor-priya": "Priya Nair",
  "actor-marco": "Marco Bianchi",
  "actor-leo":   "Leo Hartmann",
  "actor-sofia": "Sofia Andersen",
};

const EVENT_ICON: Record<string, React.ElementType> = {
  RELEASE_GATE_CALCULATED: ShieldCheck,
  EVIDENCE_INDEXED:        FileText,
  EVIDENCE_QUERIED:        FileText,
  DRIFT_EVENT_CREATED:     AlertTriangle,
};

const EVENT_COLOR: Record<string, string> = {
  RELEASE_GATE_CALCULATED: "text-indigo-500",
  EVIDENCE_INDEXED:        "text-sky-500",
  EVIDENCE_QUERIED:        "text-sky-500",
  DRIFT_EVENT_CREATED:     "text-amber-500",
};

function toTitle(s: string) {
  return s.replace(/[._]/g, " ").toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase());
}

export default function CommandPage() {
  const { allSystems: systems, openSystemDetails, allAudits: auditEvents } =
    useDashboard();
  const qc = useQueryClient();
  const [overrideError, setOverrideError] = useState<string | null>(null);
  const [overriding, setOverriding] = useState(false);
  const contractsQuery = useContracts();
  const contracts = contractsQuery.data ?? (allowMockFallback() ? MOCK_CONTRACTS : []);
  const workflows = useOpenWorkflows();
  const openWorkflows = workflows.data ?? [];
  const registry = useSystems();

  // Override Modal States
  const [overrideSystemId, setOverrideSystemId] = useState<string | null>(null);
  const [overrideSystemName, setOverrideSystemName] = useState("");
  const [justification, setJustification] = useState("");

  async function confirmOverride(systemId: string, rationale: string) {
    setOverriding(true);
    setOverrideError(null);
    try {
      const workflow = await api.workflows.active(systemId);
      const stage = workflow ? firstPendingStage(workflow) : null;
      if (!workflow || !stage) {
        setOverrideError("There is no open approval stage to override for this system.");
        return;
      }
      await api.workflows.override(systemId, workflow.id, stage.id, rationale);
      await Promise.all([
        qc.invalidateQueries({ queryKey: ["systems"] }),
        qc.invalidateQueries({ queryKey: ["workflows"] }),
        qc.invalidateQueries({ queryKey: ["audit-events"] }),
      ]);
      setOverrideSystemId(null);
      setJustification("");
    } catch (err) {
      setOverrideError(err instanceof ApiError ? err.message : "Override failed.");
    } finally {
      setOverriding(false);
    }
  }

  const avgEval   = systems.length
    ? Math.round(systems.reduce((sum, s) => sum + s.evalScore, 0) / systems.length)
    : 0;
  const avgEvidence = systems.length
    ? Math.round(systems.reduce((sum, s) => sum + s.evidenceCoverage, 0) / systems.length)
    : 0;
  const breaches  = contracts.filter((c) => c.status === "BREACH").length;
  const warnings  = contracts.filter((c) => c.status === "WARNING").length;

  // All open gaps across all systems, sorted worst-first
  const allGaps = systems
    .flatMap((s) => s.openGaps.map((g) => ({ system: s.name, systemId: s.id, riskClass: s.riskClass, gap: g, decision: normaliseDecision(s.releaseDecision) })))
    .sort((a, b) => (a.decision === "Blocked" ? -1 : b.decision === "Blocked" ? 1 : 0));

  const recentEvents = [...auditEvents]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 6);

  // Filter blocked or review systems for override actions
  const blockedOrReviewSystems = systems.filter(
    (s) => normaliseDecision(s.releaseDecision) === "Blocked" || normaliseDecision(s.releaseDecision) === "Review"
  );

  function handleTriggerOverride(id: string, name: string) {
    setOverrideError(null);
    setJustification("");
    setOverrideSystemId(id);
    setOverrideSystemName(name);
  }

  if (!systems.length && (registry.isError || registry.isPending)) {
    return <p role="status">{registry.isError ? "Systems unavailable. Refresh to try again." : "Loading systems…"}</p>;
  }

  return (
    <div className="cc-content">
      <Overview systems={systems} pending={workflows.isError || workflows.isPlaceholderData ? undefined : openWorkflows.length}/>
      <div className="cc-metrics">
        <Link href="/contracts"><GitBranch size={17}/>Contract health
          <b>{contractsQuery.isError ? "Unavailable" : !contracts.length ? "No contracts" :
            breaches || warnings ? breaches + " breaches, " + warnings + " warnings" : contracts.length + " healthy"}</b>
        </Link>
        <Link href="/evals">Average eval score<b>{systems.length ? avgEval + "%" : "—"}</b></Link>
        <Link href="/evidence">Average evidence coverage<b>{systems.length ? avgEvidence + "%" : "—"}</b></Link>
      </div>
      {/* Certification readiness (score + gaps — not legal certification) */}
      {systems.length > 0 && (
        <div className="cc-readiness grid md:grid-cols-2 gap-5">
          {systems.slice(0, 2).map((s) => (
            <CertificationReadinessCard
              key={s.id}
              systemId={s.id}
              systemName={s.name}
            />
          ))}
        </div>
      )}

      {/* Open workflows ops strip */}
      {openWorkflows.length > 0 && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-base">
              <GitBranch className="w-4 h-4 text-muted-foreground" />
              Open approval workflows
            </CardTitle>
            <CardDescription>
              Pending human oversight cycles that may block high-risk releases.
            </CardDescription>
          </CardHeader>
          <CardContent className="px-0 pb-0">
            <div tabIndex={0} role="region" aria-label="Open approval workflows" className="divide-y divide-border max-h-64 overflow-y-auto">
              {openWorkflows.slice(0, 8).map((wf) => {
                const system = systems.find((s) => s.id === wf.systemId);
                return (
                  <div
                    key={wf.id}
                    className="flex items-center justify-between gap-3 px-6 py-2.5 text-sm"
                  >
                    <div className="min-w-0">
                      <p className="font-medium truncate">
                        {system?.name ?? wf.systemId}
                      </p>
                      <p className="text-muted-foreground truncate">
                        {toTitle(wf.trigger)} · {toTitle(wf.stages?.find((st) => st.status === "PENDING")?.requiredRole
                          ?? "in progress")}
                      </p>
                    </div>
                    <span className="shrink-0 rounded-md bg-amber-50 px-2 py-0.5 font-semibold text-amber-800 dark:bg-amber-950/40 dark:text-amber-300">
                      OPEN
                    </span>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-5">
        {/* Release Overrides widget */}
        <Card className="min-w-0">
          <CardHeader className="pb-2">
            <CardTitle>Manual compliance overrides</CardTitle>
            <CardDescription>Authorize manual overrides to clear blocked release gates.</CardDescription>
          </CardHeader>
          <CardContent className="px-0 pb-0">
            <div className="divide-y divide-border overflow-y-auto min-h-28 max-h-64">
              {blockedOrReviewSystems.length === 0 ? (
                <div className="flex items-center justify-center gap-2 p-7 text-sm text-emerald-700 dark:text-emerald-400">
                  <CheckCircle2 className="w-4 h-4" />
                  All release gates are clear. No overrides needed.
                </div>
              ) : (
                blockedOrReviewSystems.map((s) => (
                  <div key={s.id} className="flex items-center justify-between gap-4 px-5 py-3 hover:bg-muted/10 transition-colors last:rounded-b-xl">
                    <div className="min-w-0 flex-1">
                      <p className="text-base font-semibold text-foreground leading-snug mb-1">{s.name}</p>
                      <p className="text-sm text-muted-foreground truncate leading-normal">
                        {s.openGaps[0] || "Evaluation threshold breach"}
                        {s.openGaps.length > 1 && ` (+${s.openGaps.length - 1} more)`}
                      </p>
                    </div>
                    <button
                      onClick={() => handleTriggerOverride(s.id, s.name)}
                      className="px-2.5 py-1 text-sm font-bold bg-primary hover:bg-primary/95 text-primary-foreground rounded-lg cursor-pointer transition-colors shadow-xs"
                    >
                      Authorize override
                    </button>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Row 3: Active blockers + Recent activity */}
      <div className="grid lg:grid-cols-[minmax(0,1fr)_340px] gap-5">
        {/* Active blockers & gaps */}
        <Card>
          <CardHeader>
            <CardTitle>Active control gaps</CardTitle>
            <CardDescription>Open gaps blocking or flagging systems for release review.</CardDescription>
          </CardHeader>
          <CardContent className="px-0 pb-0">
            <div tabIndex={0} role="region" aria-label="Active control gaps" className="divide-y divide-border max-h-[260px] overflow-y-auto">
              {allGaps.map((item, i) => (
                <button
                  key={i}
                  onClick={() => openSystemDetails(item.systemId)}
                  className="flex w-full text-left items-start gap-3 px-6 py-3.5 hover:bg-muted/30 transition-all border border-transparent hover:border-border cursor-pointer last:rounded-b-xl hover:shadow-xs"
                >
                  <div className="mt-0.5 shrink-0">
                    {item.decision === "Blocked"
                      ? <ShieldAlert className="w-4 h-4 text-red-500" />
                      : <AlertTriangle className="w-4 h-4 text-amber-500" />
                    }
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-base text-foreground leading-snug">{item.gap}</p>
                    <p className="text-sm text-muted-foreground mt-0.5">{item.system}</p>
                  </div>
                  <DecisionBadge decision={item.decision} className="shrink-0 mt-0.5" />
                </button>
              ))}
              {allGaps.length === 0 && (
                <div className="flex items-center gap-2 px-6 py-5 text-base text-emerald-700 dark:text-emerald-400">
                  <CheckCircle2 className="w-4 h-4" />
                  All control gaps resolved.
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Recent activity */}
        <Card>
          <CardHeader>
            <CardTitle>Recent activity</CardTitle>
            <CardDescription>Latest audit events across all systems.</CardDescription>
          </CardHeader>
          <CardContent className="px-0 pb-0">
            <div tabIndex={0} role="region" aria-label="Recent activity" className="divide-y divide-border max-h-[260px] overflow-y-auto">
              {recentEvents.map((event) => {
                const Icon = EVENT_ICON[event.eventType] ?? Clock;
                const color = EVENT_COLOR[event.eventType] ?? "text-muted-foreground";
                const actor = event.actorId ? ACTOR_NAMES[event.actorId] ?? event.actorId : null;
                return (
                  <div key={event.id} className="flex items-start gap-3 px-5 py-3 hover:bg-muted/20 transition-colors last:rounded-b-xl">
                    <Icon className={cn("w-3.5 h-3.5 mt-0.5 shrink-0", color)} />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium leading-snug">{toTitle(event.eventType)}</p>
                      <p className="text-sm text-muted-foreground mt-0.5 truncate" suppressHydrationWarning>
                        {actor ? `${actor} · ` : ""}{formatDate(event.createdAt)}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Override Justification Dialog Modal */}
      <Modal
        isOpen={overrideSystemId !== null}
        onClose={() => setOverrideSystemId(null)}
        title={`Authorize override — ${overrideSystemName}`}
        description="Only admins can override. The override, your name, and this justification are written to the hash-chained audit ledger."
      >
        <div className="space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="oversight-justification" className="text-base font-medium">Oversight Justification</label>
            <Textarea
              id="oversight-justification"
              rows={4}
              value={justification}
              onChange={(e) => setJustification(e.target.value)}
              placeholder="e.g. Reviewed manual safety fallback protocol. Biweekly bias audits scheduled; manual routing fallback verified under Art. 14 guidelines."
            />
          </div>
          {overrideError && <p role="alert" className="text-sm text-destructive">{overrideError}</p>}
          <div className="flex justify-end gap-2.5">
            <Button variant="outline" size="sm" onClick={() => setOverrideSystemId(null)}>
              Cancel
            </Button>
            <Button
              size="sm"
              disabled={overriding || justification.trim().length < 20}
              onClick={() => {
                if (overrideSystemId) {
                  void confirmOverride(overrideSystemId, justification);
                }
              }}
            >
              {overriding ? "Overriding…" : "Confirm Override Signature"}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
