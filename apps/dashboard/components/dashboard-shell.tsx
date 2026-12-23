"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import { DemoBanner } from "@/components/demo-banner";
import { PlanLimitPrompt } from "@/components/plan-limit-prompt";
import { DashboardFrame } from "./dashboard-frame";
import { useDashboard } from "@/context/dashboard-context";
import { SystemDetailsSheet, ContractDetailsSheet } from "@/components/details-sheets";
import { api } from "@/lib/api";
import { useDriftEvents } from "@/hooks/use-drift-events";
import { isLiveEntityId } from "@/lib/ids";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";

const titles: Record<string, string> = {
  "/command": "Command Centre",
  "/systems": "AI Systems",
  "/governance": "Governance",
  "/approvals": "Approvals",
  "/evidence": "Evidence",
  "/evals": "Eval Gates",
  "/contracts": "Data Contracts",
  "/audit": "Audit Log",
  "/reg-monitor": "Regulatory monitor",
  "/corpus": "Law corpus",
  "/proposals": "Proposal queue",
  "/readiness": "Readiness",
  "/public-claims": "Public claims",
  "/onboarding": "Get started",
  "/settings": "Workspace",
};

function downloadJson(filename: string, payload: unknown) {
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

/** Client app chrome for authenticated dashboard routes. */
export function DashboardShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const {
    allSystems,
    allAudits,
    driftEvents,
    selectedSystem,
    setSelectedSystem,
    selectedContract,
    setSelectedContract,
  } = useDashboard();

  const [exportBusy, setExportBusy] = useState(false);
  const [sealModal, setSealModal] = useState<{
    format: "JSON" | "PDF";
    contentSha256: string;
    systemName: string;
    filename?: string;
    corpusVersion?: string;
  } | null>(null);
  const [exportError, setExportError] = useState<string | null>(null);

  const { data: liveContractDrift = [] } = useDriftEvents(selectedContract?.id ?? "");
  const sheetDriftEvents =
    selectedContract && isLiveEntityId(selectedContract.id) ? liveContractDrift : driftEvents;

  const overview = ["/command", "/systems", "/readiness"].includes(pathname);

  async function handleExportJson(systemId: string) {
    const target = allSystems.find((s) => s.id === systemId);
    if (!target) {
      setExportError("Register an AI system before exporting an evidence pack.");
      return;
    }
    setExportBusy(true);
    setExportError(null);
    try {
      const pack = await api.systems.evidencePack(target.id);
      const date = pack.generatedAt?.slice(0, 10) ?? new Date().toISOString().slice(0, 10);
      downloadJson(`evidence-pack-${target.id}-${date}.json`, pack);
      setSealModal({
        format: "JSON",
        contentSha256: pack.contentSha256,
        systemName: target.name,
        corpusVersion: pack.corpusVersion,
      });
    } catch (err) {
      setExportError(err instanceof Error ? err.message : "JSON export failed");
    } finally {
      setExportBusy(false);
    }
  }

  async function handleExportPdf(systemId: string) {
    const target = allSystems.find((s) => s.id === systemId);
    if (!target) {
      setExportError("Register an AI system before exporting an evidence pack.");
      return;
    }
    setExportBusy(true);
    setExportError(null);
    try {
      const result = await api.systems.evidencePackPdf(target.id);
      setSealModal({
        format: "PDF",
        contentSha256: result.contentSha256,
        systemName: target.name,
        filename: result.filename,
      });
    } catch (err) {
      setExportError(err instanceof Error ? err.message : "PDF export failed");
    } finally {
      setExportBusy(false);
    }
  }

  return (
    <div className="min-h-screen bg-background dashboard-root">
      <DashboardFrame
        title={titles[pathname] ?? "Devernance"}
        busy={exportBusy}
        onJson={handleExportJson}
        onPdf={handleExportPdf}
      >
        <DemoBanner />
        <PlanLimitPrompt />
        {overview ? children : <div className="desk" data-page={pathname.slice(1)}>{children}</div>}
      </DashboardFrame>

      <SystemDetailsSheet
        system={selectedSystem}
        isOpen={selectedSystem !== null}
        onClose={() => setSelectedSystem(null)}
        auditEvents={allAudits}
      />

      <ContractDetailsSheet
        contract={selectedContract}
        isOpen={selectedContract !== null}
        onClose={() => setSelectedContract(null)}
        driftEvents={sheetDriftEvents}
        systems={allSystems}
      />

      <Modal
        isOpen={sealModal !== null}
        onClose={() => setSealModal(null)}
        title={`Evidence pack exported (${sealModal?.format ?? ""})`}
        description={
          sealModal
            ? `Sealed pack for ${sealModal.systemName}. Review the file before sharing it.`
            : undefined
        }
      >
        <div className="space-y-3">
          <div>
            <p className="text-[10px] uppercase font-semibold text-muted-foreground tracking-wider mb-1">
              contentSha256
            </p>
            <code className="block text-[11px] break-all bg-muted/40 border border-border rounded-lg p-3 font-mono leading-relaxed">
              {sealModal?.contentSha256 || "(not returned)"}
            </code>
          </div>
          {sealModal?.corpusVersion && (
            <p className="text-xs text-muted-foreground">
              corpus_version:{" "}
              <span className="font-medium text-foreground break-all">{sealModal.corpusVersion}</span>
            </p>
          )}
          {sealModal?.filename && (
            <p className="text-xs text-muted-foreground">
              File: <span className="font-medium text-foreground">{sealModal.filename}</span>
            </p>
          )}
          <div className="flex justify-end pt-1">
            <Button size="sm" onClick={() => setSealModal(null)}>
              Close
            </Button>
          </div>
        </div>
      </Modal>

      <Modal
        isOpen={exportError !== null}
        onClose={() => setExportError(null)}
        title="Export failed"
        description="Could not download the evidence pack via the authenticated API proxy."
      >
        <div className="space-y-3">
          <p className="text-xs text-muted-foreground leading-relaxed">{exportError}</p>
          <div className="flex justify-end">
            <Button size="sm" variant="outline" onClick={() => setExportError(null)}>
              Dismiss
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
