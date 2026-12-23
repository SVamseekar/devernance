"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Check, Plus, Search } from "lucide-react";
import { SystemWorkspace } from "@/components/details-sheets";
import { ReleaseGateTable } from "@/components/release-gate-table";
import { useDashboard } from "@/context/dashboard-context";
import { RegisterSystemModal } from "@/components/register-system-modal";
import { ObligationMapWizard } from "@/components/obligation-map-wizard";
import { isPublicClaimsSystem } from "@/lib/public-claims";
import { useSystems } from "@/hooks/use-systems";
import { useExportSelection } from "@/components/dashboard-frame";
import { SystemPicker, ViewSwitch } from "@/components/workspace-controls";

export default function SystemsPage() {
  return <Suspense fallback="Loading systems…"><Registry/></Suspense>;
}

function Registry() {
  const { allSystems: systems, allAudits } = useDashboard();
  const registry = useSystems();
  const [register, setRegister] = useState(false);
  const [wizard, setWizard] = useState("");
  const [query, setQuery] = useState("");
  const [view, setView] = useState<"registry" | "gates">("registry");
  const picked = useSearchParams().get("systemId");
  const matches = systems.filter(s => [s.name, s.owner, s.vendorName, s.modelName]
    .some(text => text?.toLowerCase().includes(query.trim().toLowerCase())));
  const current = matches.find(s => s.id === picked) ?? matches[0];
  const created = systems.find(s => s.id === wizard);
  useExportSelection(view === "registry" ? current?.id ?? "" : "");

  function select(id: string) {
    window.history.replaceState(null, "", "/systems?systemId=" + encodeURIComponent(id));
  }

  return (
    <div className="cc-content registry">
      <div className="workspace-bar registry-tools">
        <ViewSwitch label="Registry view" options={[["registry","Registry"],["gates","Release gates"]]}
          value={view} onChange={setView}/>
        {!register && <button className="cc-btn cc-primary" onClick={() => setRegister(true)}>
          <Plus size={18}/>Register System
        </button>}
      </div>
      {systems.some(isPublicClaimsSystem) && (
        <p>Named EU firms are <Link href="/public-claims" className="underline">public examples</Link> and have no customer relationship with Devernance.</p>
      )}
      <div className={view === "registry" ? "registry-layout" : "grid gap-4 min-w-0"}>
        <div className="registry-index cc-panel">
          <label className="registry-search">
            <Search size={18}/>
            <input type="search" aria-label="Search systems" value={query} placeholder="Search systems or owners"
              onChange={e => setQuery(e.target.value)}/>
          </label>
          {view === "registry" && !!current && <>
            <div className="registry-list" role="group" aria-label="Registered systems">
              {matches.map(s => (
                <h3 key={s.id} aria-label={s.name}>
                  <button aria-pressed={current.id === s.id} onClick={() => select(s.id)}>
                    <strong>{s.name}</strong>
                    <span>{s.owner}</span>
                    {current.id === s.id && <Check aria-hidden="true" size={18} strokeWidth={2.2}/>}
                  </button>
                </h3>
              ))}
            </div>
            <SystemPicker systems={matches} value={current.id} onChange={select}/>
          </>}
        </div>
        {!current ? (
          <div className="cc-panel p-6" role="status">
            {registry.isPending ? "Loading systems…" : registry.isError ? "Could not load systems. Refresh to try again." :
              systems.length ? <button onClick={() => setQuery("")}>No matches. <u>Clear search</u></button>
              : "Register your first AI system to assess its risk and track release decisions."}
          </div>
        ) : view === "registry" ? (
          <article aria-label={current.name} className="cc-panel">
            <SystemWorkspace key={current.id} system={current} auditEvents={allAudits}/>
          </article>
        ) : (
          <section className="cc-panel p-5"><ReleaseGateTable systems={matches}/></section>
        )}
      </div>
      {register && <RegisterSystemModal isOpen onClose={() => setRegister(false)}
        onRegistered={id => {setQuery(""); setView("registry"); select(id); setWizard(id);}}/>}
      {created && <ObligationMapWizard isOpen onClose={() => setWizard("")} systemId={created.id} systemName={created.name}/>}
    </div>
  );
}
