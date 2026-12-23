"use client";

import { FilterField, SectionNav } from "@/components/workspace-controls";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useState } from "react";
import { useCorpus } from "@/hooks/use-corpus";

export default function CorpusPage() {
  const query = useCorpus();
  const corpus = query.data;
  const [view, setView] = useState<"provisions" | "instruments" | "guidance">("provisions");
  const [search, setSearch] = useState("");
  const [force, setForce] = useState("");
  const provisions = (corpus?.provisions ?? []).filter(p =>
    (!force || p.forceStatus === force) &&
    [p.provisionKey, p.scopeNote, p.textExcerpt].some(text => text?.toLowerCase().includes(search.trim().toLowerCase())));

  return (
    <div className="desk-surface">
      <SectionNav label="Legal sources" options={[["provisions","Provisions"],["instruments","Instruments"],["guidance","Guidance"]]} value={view} onChange={setView}/>
      {query.isLoading && <p className="desk-note">Loading corpus…</p>}
      {query.isError && <p className="desk-note" role="alert">Could not load the corpus. Refresh to retry.</p>}
      {view === "instruments" && corpus && <Card>
        <CardHeader>
          <CardTitle>Pinned corpus</CardTitle>
          <CardDescription>
            Each provision carries its own force date. A future date is not a current duty.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          {corpus && (
            <>
              <p>
                <span className="text-muted-foreground">corpus_version </span>
                <span className="font-mono text-xs break-all">{corpus.corpusVersion ?? "none"}</span>
              </p>
              <div tabIndex={0} role="region" aria-label="Legal records" className="desk-table"><table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-border text-muted-foreground">
                    <th className="py-2 pr-3 font-medium">Instrument</th>
                    <th className="py-2 pr-3 font-medium">Consolidation</th>
                    <th className="py-2 font-medium">Application from</th>
                  </tr>
                </thead>
                <tbody>
                  {corpus.instruments.map((instrument) => (
                    <tr key={instrument.seedCelex} className="border-b border-border/60">
                      <td className="py-2 pr-3">
                        <div className="font-medium">{instrument.title}</div>
                        <div className="font-mono text-[10px] text-muted-foreground">{instrument.seedCelex}</div>
                      </td>
                      <td data-label="Consolidation" className="py-2 pr-3 font-mono">{instrument.consolidationCelex ?? "—"}</td>
                      <td data-label="Application from" className="py-2">{instrument.applicationFrom ?? "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table></div>
            </>
          )}
        </CardContent>
      </Card>}

      {view === "provisions" && corpus && <Card>
        <CardHeader>
          <div className="desk-tools">
            <FilterField label="Search provisions" value={search} onChange={setSearch}/>
            <select aria-label="Force status" className="workspace-select" value={force} onChange={e => setForce(e.target.value)}>
              <option value="">All dates</option>
              {Array.from(new Set(corpus.provisions.map(p => p.forceStatus))).map(v =>
                <option key={v} value={v}>{v.replaceAll("_"," ").toLowerCase()}</option>)}
            </select>
          </div>
          <CardDescription>{provisions.length} provisions · Check the force date before applying a duty.</CardDescription>
        </CardHeader>
        <CardContent>
          <div tabIndex={0} role="region" aria-label="Legal records" className="desk-table"><table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-border text-muted-foreground">
                <th className="py-2 pr-3 font-medium">Key</th>
                <th className="py-2 pr-3 font-medium">Force</th>
                <th className="py-2 font-medium">Scope</th>
              </tr>
            </thead>
            <tbody>
              {provisions.map((provision) => (
                <tr key={provision.provisionKey} className="border-b border-border/60 align-top">
                  <td data-label="Key" className="py-2 pr-3 font-mono">{provision.provisionKey}</td>
                  <td data-label="Force" className="py-2 pr-3">
                    <div>{provision.forceStatus.replaceAll("_", " ")}</div>
                    <div className="text-muted-foreground">{provision.forceFrom}</div>
                    {provision.forceStatus === "FUTURE" && (
                      <div className="mt-1 text-amber-700 dark:text-amber-400">Not currently enforceable</div>
                    )}
                  </td>
                  <td data-label="Scope" className="py-2">{provision.scopeNote ?? provision.textExcerpt}</td>
                </tr>
              ))}
            </tbody>
          </table></div>
        </CardContent>
      </Card>}

      {view === "guidance" && corpus && <Card>
        <CardHeader>
          <CardTitle>Guidance</CardTitle>
          <CardDescription>Supporting interpretations of the provisions in this corpus.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          {(corpus?.guidance ?? []).map((document) => (
            <div key={document.sourceKey} className="rounded-lg border border-border p-3">
              <p className="font-medium">{document.title}</p>
              <p className="text-xs text-muted-foreground">
                {document.authorityRank} · {document.relation} · {document.interpretsProvisionKey}
              </p>
              <p className="mt-2 text-xs leading-relaxed">{document.body}</p>
            </div>
          ))}
          {corpus?.attribution && (
            <p className="text-[11px] text-muted-foreground">{corpus.attribution}</p>
          )}
        </CardContent>
      </Card>}
    </div>
  );
}
