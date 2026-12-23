import Link from "next/link";
import { useState } from "react";
import { ArrowUpRight, Box, ChevronRight, CircleCheck, CircleSlash, Clock3, Filter, Layers, Workflow, Shield } from "lucide-react";
import { useDashboard } from "@/context/dashboard-context";
import { normaliseDecision } from "@/lib/utils";
import type { AiSystem } from "@/lib/types";

const risks = [
  ["high", "High", "#465af5"],
  ["limited", "Limited", "#a795ff"],
  ["minimal", "Minimal", "#46c5c2"],
  ["prohibited", "Prohibited", "#ee516c"],
] as const;

const gates = [
  ["Blocked", CircleSlash, "#ff9ea9"],
  ["Review", Clock3, "#ffdc83"],
  ["Pass", CircleCheck, "#73f5d2"],
] as const;

function RiskChart({ systems }: { systems: AiSystem[] }) {
  const segments = risks.map(([key, label, color]) => ({
    key, label, color, count: systems.filter(s => s.riskClass.toLowerCase() === key).length,
  })).filter(r => r.key !== "prohibited" || r.count);
  const total = systems.length;
  const gap = segments.filter(r => r.count).length > 1 ? 1.2 : 0;
  return (
    <section className="cc-panel cc-risk">
      <div className="cc-title">
        <h2>Risk distribution</h2>
        <Link href="/systems" aria-label="View AI systems"><ArrowUpRight size={18}/></Link>
      </div>
      <div className="cc-chart">
        <div className="cc-ring">
          <svg viewBox="0 0 120 120" aria-hidden="true">
            <circle cx="60" cy="60" r="51" fill="none" stroke="var(--muted)" strokeWidth="14"/>
            {segments.map(({key, color, count}, i) => {
              if (!count) return null;
              const start = segments.slice(0,i).reduce((n,r) => n+r.count, 0) * 100 / total;
              const size = count * 100 / total;
              return <circle key={key} cx="60" cy="60" r="51" pathLength="100" fill="none"
                stroke={color} strokeWidth="14" transform="rotate(-90 60 60)"
                strokeDasharray={Math.max(size-gap, size*.7) + " 100"} strokeDashoffset={-start-gap/2}/>;
            })}
          </svg>
          <div><strong>{total}</strong>AI systems</div>
        </div>
        <ul>{segments.map(({key, color, label, count}) => (
          <li key={key}><i style={{background: color}}/>{label}<small>{total ? Math.round(count * 100 / total) : 0}%</small><b>{count}</b></li>
        ))}</ul>
      </div>
    </section>
  );
}

export function Overview({ systems, pending }: { systems: AiSystem[]; pending?: number }) {
  const { openSystemDetails } = useDashboard();
  const [risk, setRisk] = useState("all");
  const [gate, setGate] = useState("all");
  const filtered = systems.filter(s => (risk === "all" || risk === s.riskClass.toLowerCase())
    && (gate === "all" || gate === normaliseDecision(s.releaseDecision)));
  return (
    <>
      <div className="cc-overview">
        <section className="cc-gates">
          <h2><Layers size={19}/>Release gates</h2>
          <div className="cc-counts">
            {gates.map(([label, Icon, color]) => (
              <button key={label} title={"Filter by " + label} aria-pressed={gate === label}
                onClick={() => setGate(gate === label ? "all" : label)}>
                <strong>{systems.filter(s => normaliseDecision(s.releaseDecision) === label).length}</strong>
                <span><Icon size={15} color={color} strokeWidth={2.5}/>{label}</span>
              </button>
            ))}
          </div>
          <Link href="/approvals"><Workflow size={16}/>
            {pending == null ? "View approval workflows" : pending + (pending === 1 ? " open approval workflow" : " open approval workflows")}
            <ChevronRight size={15}/>
          </Link>
        </section>
        <RiskChart systems={systems}/>
      </div>
      <section className="cc-panel">
        <div className="cc-title">
          <h2>Release readiness</h2>
          <div className="cc-filter">
            <Filter size={14}/>
            <select aria-label="Risk class filter" value={risk} onChange={e => setRisk(e.target.value)}>
              <option value="all">All risks</option>
              {risks.map(([key,label]) => <option key={key} value={key}>{label}</option>)}
            </select>
          </div>
        </div>
        {gate !== "all" && <button className="cc-btn ml-5 mb-3" onClick={() => setGate("all")}>{gate} ×</button>}
        <div className="cc-row cc-labels" aria-hidden="true">
          <span>AI system</span><span>Risk class</span><span>Evidence coverage</span><span>Eval score</span><span>Release gate</span>
        </div>
        {filtered.map(s => {
          const decision = normaliseDecision(s.releaseDecision);
          const Icon = gates.find(([label]) => label === decision)![1];
          const riskClass = s.riskClass.toLowerCase();
          const Mark = riskClass === "high" ? Shield : riskClass === "limited" ? Box : Layers;
          return (
            <button key={s.id} className="cc-row cc-system" onClick={() => openSystemDetails(s.id)}>
              <span className="cc-name"><i data-risk={riskClass}><Mark size={19}/></i>
                <span>{s.name}<small>{s.owner}</small></span>
              </span>
              <span className="cc-class"><i style={{ background: risks.find(([key]) => key === riskClass)?.[2] }}/>{riskClass}</span>
              <span className="cc-evidence"><small>Evidence</small>
                <span><i style={{width: s.evidenceCoverage + "%"}}/></span>{s.evidenceCoverage}%
              </span>
              <span className="cc-score"><small>Eval </small>{s.evalScore}%</span>
              <span className="cc-status" data-gate={decision}><Icon size={14}/>{decision}</span>
              <ChevronRight size={16} className="cc-more"/>
            </button>
          );
        })}
        {!filtered.length && <div className="p-6 text-muted-foreground">
          {systems.length ? <button onClick={() => {setRisk("all"); setGate("all");}}>No matching systems. <u>Clear filters</u></button>
            : <Link href="/systems" className="underline">Register your first system</Link>}
        </div>}
      </section>
    </>
  );
}
