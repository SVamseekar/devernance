import Link from "next/link";
import { ArrowUpRight, CircleCheck, CircleSlash, Clock3 } from "lucide-react";
import { useCertificationReadiness } from "@/hooks/use-certification-readiness";
import { normaliseDecision } from "@/lib/utils";
import type { AiSystem } from "@/lib/types";
import { SectorPackBadge } from "./sector-pack-badge";

export function GateStatus({ system }: { system: AiSystem }) {
  const gate = normaliseDecision(system.releaseDecision);
  const Icon = { Blocked: CircleSlash, Pass: CircleCheck, Review: Clock3 }[gate];
  return <span className="cc-status" data-gate={gate}><Icon size={15}/>{gate}</span>;
}

export function SystemSummary({ system, showGaps = true }: { system: AiSystem; showGaps?: boolean }) {
  const { data, isError, isPlaceholderData } = useCertificationReadiness(system.id);
  return (
    <div className="system-summary">
      <div className="system-identity">
        <div>
          <strong>{system.name}</strong>
          <p>{[system.owner, system.deploymentRegion].filter(Boolean).join(" · ")}</p>
        </div>
        <GateStatus system={system}/>
      </div>
      <div className="system-facts">
        <span className="capitalize">{system.riskClass.toLowerCase()} risk</span>
        <SectorPackBadge sector={system.sector} className="text-sm"/>
        {system.vendorName && <span>{system.vendorName}</span>}
        {system.modelName && <span>{system.modelName} {system.modelVersion}</span>}
      </div>
      <p>{system.purpose}</p>
      <div className="system-measures">
        <div>Evidence<strong>{system.evidenceCoverage}%</strong></div>
        <div>Eval score<strong>{system.evalScore}%</strong></div>
        <Link href={"/readiness?systemId=" + encodeURIComponent(system.id)}>
          Readiness <ArrowUpRight size={16}/>
          <strong>{data && !isPlaceholderData ? data.score : "—"}<small> / 100</small></strong>
        </Link>
      </div>
      {isError && <p role="status">Readiness unavailable. Refresh to try again.</p>}
      {showGaps && data && !isPlaceholderData && data.gaps.length > 0 && (
        <details>
          <summary>{data.gaps.length} readiness {data.gaps.length === 1 ? "gap" : "gaps"}</summary>
          <ul>{data.gaps.map(g => <li key={g.code + g.message}>{g.message}</li>)}</ul>
        </details>
      )}
    </div>
  );
}
