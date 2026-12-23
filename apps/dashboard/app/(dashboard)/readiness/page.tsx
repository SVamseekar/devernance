"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ArrowUpRight, ChevronDown, FileJson, FileText } from "lucide-react";
import Link from "next/link";
import { AuAdmCard } from "@/components/au-adm-card";
import { SystemPicker } from "@/components/workspace-controls";
import { useExportSelection } from "@/components/dashboard-frame";
import { useCertificationReadiness } from "@/hooks/use-certification-readiness";
import { useSystems } from "@/hooks/use-systems";
import { useAssessment } from "@/hooks/use-assessment";
import { api } from "@/lib/api";
import { isLiveEntityId } from "@/lib/ids";
import type { CertificationReadiness, ReadinessGap } from "@/lib/types";

const destinations: Record<string, string> = {
  evidence: "/evidence", eval: "/evals", contracts: "/contracts", approvals: "/approvals",
  oversight: "/evidence", audit_chain: "/audit",
};

const labels = {
  GAPS: "Gaps remain", NOT_READY: "Not ready", READY_FOR_REVIEW: "Ready for review",
};

function Score({ report }: { report: CertificationReadiness }) {
  return (
    <section className="readiness-score">
      <h2>Readiness score</h2>
      <div className="readiness-dial">
        <svg viewBox="0 0 240 192" aria-hidden="true">
          {Array.from({length: 100}, (_, i) => (
            <line key={i} x1="120" x2="120" y1="6" y2={i % 10 ? 22 : 30}
              stroke={i < report.score ? "white" : "#ffffff40"} strokeWidth="3.5"
              transform={"rotate(" + (-125 + i * 250 / 99) + " 120 120)"}/>
          ))}
        </svg>
        <strong>{report.score}<small> / 100</small></strong>
      </div>
      <p>{labels[report.readinessStatus]}</p>
      <small>This score guides human review. It does not certify compliance.</small>
    </section>
  );
}

function Gaps({ gaps, id }: { gaps: ReadinessGap[]; id: string }) {
  const [severity, setSeverity] = useState("");
  const visible = gaps.filter(g => !severity || g.severity === severity);
  return (
    <section className="cc-panel">
      <div className="cc-title">
        <h2>Open gaps ({visible.length})</h2>
        {!!gaps.length && <select className="workspace-select" aria-label="Filter gaps by severity"
          value={severity} onChange={e => setSeverity(e.target.value)}>
          <option value="">All severities</option>
          {["CRITICAL", "HIGH", "MEDIUM", "LOW"].filter(s => gaps.some(g => g.severity === s))
            .map(s => <option value={s} key={s}>{s[0]+s.slice(1).toLowerCase()}</option>)}
        </select>}
      </div>
      {!visible.length && <p className="px-6 pb-5">No matching gaps. Human review is still required.</p>}
      {visible.map(g => {
        const path = destinations[g.dimension] ?? "/systems";
        return (
          <div key={g.code + g.message} className="gap-row">
            <span data-severity={g.severity}>{g.severity.toLowerCase()}</span>
            <div>
              <strong>{g.message}</strong>
              <p>{g.remediationHint}</p>
              <code>{g.code}</code>
            </div>
            <Link className="cc-btn" href={path + "?systemId=" + encodeURIComponent(id)}>
              {path.slice(1)}<ArrowUpRight size={16}/>
            </Link>
          </div>
        );
      })}
    </section>
  );
}

function Readiness() {
  const registry = useSystems();
  const systems = registry.data?.filter(s => isLiveEntityId(s.id)) ?? [];
  const picked = useSearchParams().get("systemId");
  const id = systems.find(s => s.id === (picked ?? systems[0]?.id))?.id ?? "";
  useExportSelection(id);
  const report = useCertificationReadiness(id);
  const data = report.isPlaceholderData ? undefined : report.data;
  const assessment = useAssessment(id);
  const [exporting, setExporting] = useState("");
  const [error, setError] = useState(false);

  async function download(format: "json" | "pdf") {
    if (!id || !data) return;
    setError(false);
    setExporting(format);
    try {
      await api.systems.certificationReadinessExport(id, format);
    } catch {
      setError(true);
    } finally {
      setExporting("");
    }
  }

  return (
    <div className="cc-content readiness">
      <div className="workspace-bar">
        <SystemPicker systems={systems} value={id} onChange={next => {
          setError(false);
          window.history.replaceState(null, "", "/readiness?systemId=" + encodeURIComponent(next));
        }}/>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Export readiness report">
          {([["json", FileJson], ["pdf", FileText]] as const).map(([format, Icon]) =>
            <button key={format} className="cc-btn" disabled={!data || !!exporting || report.isError}
              onClick={() => download(format)}>
              <Icon size={17}/>{exporting === format ? "Preparing…" : "Report " + format.toUpperCase()}
            </button>
          )}
        </div>
      </div>
      {error && <p role="alert">Could not export the readiness report. Try again.</p>}
      {registry.isError || report.isError ? <p role="alert">Readiness unavailable. Refresh to try again.</p>
        : registry.isPending || registry.isPlaceholderData || (id && !data) ? <p role="status">Loading readiness…</p>
        : !id && <p>{picked ? "Choose an available system." : <Link className="underline" href="/systems">Register a system to see its readiness.</Link>}</p>}
      {data && id && <>
        <div className="readiness-layout">
          <Score report={data}/>
          <section className="cc-panel dimensions">
            <h2>Score breakdown</h2>
            {data.dimensions.map(d => (
              <details key={d.code}>
                <summary>
                  <span>{d.label}</span>
                  <span className="dimension-bar"><i style={{width:d.score + "%"}}/></span>
                  <b>{d.score}%</b><ChevronDown size={16}/>
                </summary>
                <p>{d.summary}</p>
                <p>Weighted contribution · {d.weightedPoints} of {d.weight} points</p>
              </details>
            ))}
          </section>
        </div>
        <Gaps key={id} gaps={data.gaps} id={id}/>
      </>}
      {assessment.isError && <p role="alert">Evidence counts unavailable. Refresh to try again.</p>}
      {assessment.data && (
        <section className="cc-panel evidence-counts">
          <h2>Evidence counts</h2>
          <dl>
            {Object.entries(assessment.data.counts).map(([key,count]) => (
              <div key={key}><dt>{key.replace(/([A-Z])/g, " $1").toLowerCase()}</dt><dd>{count}</dd></div>
            ))}
          </dl>
          <details><summary>Corpus version</summary><code>{assessment.data.corpusVersion}</code></details>
        </section>
      )}
      <AuAdmCard/>
    </div>
  );
}

export default function ReadinessPage() {
  return <Suspense fallback="Loading readiness…"><Readiness/></Suspense>;
}
