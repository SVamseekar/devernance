"use client";

import { FilterField } from "@/components/workspace-controls";

import { ChevronDown } from "lucide-react";
import { useState } from "react";
import { AUDIT_PAGE_SIZE } from "@/lib/api";
import { formatDate } from "@/lib/utils";
import { useDashboard } from "@/context/dashboard-context";

const ACTOR_NAMES: Record<string, string> = {
  "actor-priya": "Priya Nair",
  "actor-marco": "Marco Bianchi",
  "actor-leo":   "Leo Hartmann",
  "actor-sofia": "Sofia Andersen",
};

function toTitle(s: string) {
  return s.replace(/[._]/g, " ").toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase());
}

function PayloadSummary({ eventType, payload }: { eventType: string; payload: Record<string, unknown> }) {
  if (eventType === "RELEASE_GATE_CALCULATED") {
    const decision = String(payload.decision ?? "");
    const color = decision === "PASS"
      ? "text-emerald-700 dark:text-emerald-400"
      : decision === "BLOCKED"
      ? "text-red-700 dark:text-red-400"
      : "text-amber-700 dark:text-amber-400";
    return (
      <p className="text-xs text-muted-foreground mt-0.5">
        Decision: <span className={`font-semibold ${color}`}>{decision}</span>
        {payload.reason != null && <span> · {String(payload.reason)}</span>}
      </p>
    );
  }
  if (eventType === "DRIFT_EVENT_CREATED") {
    const sev = String(payload.severity ?? "");
    const sevColor = sev === "BREACH" ? "text-red-700 dark:text-red-400" : "text-amber-700 dark:text-amber-400";
    return (
      <p className="text-xs text-muted-foreground mt-0.5">
        <span className={`font-semibold ${sevColor}`}>{sev}</span>
        {" on "}
        <span className="font-mono text-[11px]">{String(payload.field ?? "")}</span>
        {payload.contractName != null && <span> · {String(payload.contractName)}</span>}
      </p>
    );
  }
  if (eventType === "EVIDENCE_INDEXED") {
    return (
      <p className="text-xs text-muted-foreground mt-0.5">
        {String(payload.title ?? "")}
        {payload.type != null && <span> · {String(payload.type)}</span>}
        {payload.chunks !== undefined && <span> · {String(payload.chunks)} chunks</span>}
      </p>
    );
  }
  if (eventType === "EVIDENCE_QUERIED") {
    return (
      <p className="text-xs text-muted-foreground mt-0.5 italic truncate max-w-sm">
        &ldquo;{String(payload.question ?? "")}&rdquo;
      </p>
    );
  }
  return null;
}

export default function AuditPage() {
  const { allAudits: events, allSystems } = useDashboard();
  const [query, setQuery] = useState("");
  const [type, setType] = useState("");
  const systems = new Map(allSystems.map(s => [s.id, s.name]));
  const types = Array.from(new Set(events.map(event => event.eventType))).sort();
  const rows = events.filter(event => (!type || type === event.eventType) &&
    [event.eventType, toTitle(event.eventType), event.actorId, event.id, event.systemId,
      systems.get(event.systemId ?? ""), ACTOR_NAMES[event.actorId ?? ""]]
      .some(text => text?.toLowerCase().includes(query.trim().toLowerCase())));

  return (
    <section className="desk-surface">
      <div className="desk-tools">
        <FilterField label="Search events, systems or actors" value={query} onChange={setQuery}/>
        <select className="workspace-select" aria-label="Event type" value={type} onChange={e => setType(e.target.value)}>
          <option value="">All event types</option>
          {types.map(t => <option key={t} value={t}>{toTitle(t)}</option>)}
        </select>
      </div>
      <p className="desk-note" role="status">
        {rows.length} of {events.length} events · Times in UTC
        {events.length >= AUDIT_PAGE_SIZE && " · Export the workspace for the complete history."}
      </p>
      {!rows.length && <p className="desk-note">No matching events.</p>}
      {rows.map(event => (
        <details key={event.id} className="audit-entry">
          <summary>
            <time dateTime={event.createdAt}>{formatDate(event.createdAt)}</time>
            <strong>{toTitle(event.eventType)}</strong>
            <span>{systems.get(event.systemId ?? "") ?? "Workspace"}</span>
            <ChevronDown size={17}/>
          </summary>
          <div>
            <p>Actor · {event.actorId ? ACTOR_NAMES[event.actorId] ?? event.actorId : "Unspecified"}</p>
            <p>Event ID · {event.id}</p>
            {event.systemId && <p>System ID · {event.systemId}</p>}
            <PayloadSummary eventType={event.eventType} payload={event.payload as Record<string, unknown>}/>
            <pre>{JSON.stringify(event.payload, null, 2)}</pre>
          </div>
        </details>
      ))}
    </section>
  );
}
