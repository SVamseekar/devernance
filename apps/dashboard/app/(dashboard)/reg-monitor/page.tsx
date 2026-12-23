"use client";

import { SectionNav, SystemPicker } from "@/components/workspace-controls";

import { useMemo, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useExportSelection } from "@/components/dashboard-frame";
import { Button } from "@/components/ui/button";
import { useDashboard } from "@/context/dashboard-context";
import {
  useMarkRegItemReviewed,
  useRegMonitorItems,
  useRegMonitorRelevant,
} from "@/hooks/use-reg-monitor";
import { formatIsoStamp } from "@/lib/utils";
import type { RegItem } from "@/lib/types";
import {
  CheckCircle2,
  ExternalLink,
} from "lucide-react";

type ViewMode = "all" | "relevant" | "unreviewed";

export default function RegMonitorPage() {
  const { allSystems } = useDashboard();
  const [picked, setSystemId] = useState("");
  const systemId = picked || allSystems[0]?.id || "";
  const [view, setView] = useState<ViewMode>("all");
  useExportSelection(view === "relevant" ? systemId : "");
  const [notes, setNotes] = useState<Record<string, string>>({});

  const feedQuery = useRegMonitorItems();
  const relevantQuery = useRegMonitorRelevant(systemId || null);
  const markReviewed = useMarkRegItemReviewed();

  const feed = view === "relevant" ? relevantQuery.data : feedQuery.data;
  const isFetching = view === "relevant" ? relevantQuery.isFetching : feedQuery.isFetching;

  const items = useMemo(() => {
    const list = feed?.items ?? [];
    if (view === "unreviewed") {
      return list.filter((i) => !i.reviewed);
    }
    return list;
  }, [feed, view]);

  function handleReview(item: RegItem) {
    markReviewed.mutate({ itemId: item.id, notes: notes[item.id] });
  }

  return (
    <div className="desk-surface">
      <SectionNav label="Regulatory updates" options={[["all","All updates"],["unreviewed","Unreviewed"],["relevant","By system"]]} value={view} onChange={setView}/>
      <div className="desk-tools">
        <span aria-live="polite">{isFetching ? "Checking for updates…" : `${items.length} updates`}</span>
        {view === "relevant" && <SystemPicker systems={allSystems} value={systemId} onChange={setSystemId}/>}
      </div>
      <details className="desk-note">
        <summary>How monitoring works</summary>
        <p>Sources are polled periodically. Check the original bulletin before acting. Keyword matches suggest possible impacts and never change risk classes or control status. This feed does not provide legal advice.</p>
        <p>Regulatory changes are an interim Article 72 measure until 2 Sep 2027. The Commission template is not included.</p>
        {feed?.latencyNote && <p>{feed.latencyNote}</p>}
      </details>
      {(view === "relevant" ? relevantQuery : feedQuery).isError
        ? <p className="desk-note" role="alert">Could not load updates.</p>
        : !isFetching && !items.length && <p className="desk-note">No updates in this view.</p>}
        {items.map((item) => (
          <Card key={item.id} className="overflow-hidden">
            <CardHeader className="pb-2">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <CardTitle className="text-sm leading-snug">{item.title}</CardTitle>
                  <CardDescription className="text-[11px] mt-1 flex flex-wrap gap-x-3 gap-y-0.5">
                    <span className="font-mono">{item.sourceCode}</span>
                    {item.publishedAt && (
                      <span>Published {item.publishedAt.slice(0, 10)}</span>
                    )}
                    <span suppressHydrationWarning>
                      Fetched {formatIsoStamp(item.fetchedAt)}
                    </span>
                  </CardDescription>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  {item.reviewed ? (
                    <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 rounded-full px-2 py-0.5">
                      <CheckCircle2 className="w-3 h-3" />
                      Reviewed
                    </span>
                  ) : (
                    <span className="inline-flex items-center text-[10px] font-semibold text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900 rounded-full px-2 py-0.5">
                      Needs review
                    </span>
                  )}
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noreferrer"
                    className="text-muted-foreground hover:text-primary"
                    title="Open source URL"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-xs text-muted-foreground leading-relaxed">{item.summary}</p>

              {item.relevanceReason && (
                <p className="text-[11px] rounded-lg border border-border bg-muted/30 px-2.5 py-1.5">
                  <span className="font-semibold text-foreground">Relevance: </span>
                  {item.relevanceReason}
                </p>
              )}

              {item.impactHints.length > 0 && (
                <details className="impact-details">
                  <summary>Possible impacts ({item.impactHints.length})</summary>
                  {item.impactHints.map(h => (
                    <div key={h.id}>
                      <strong>{h.impactLevel}</strong>
                      {h.controlCode && <p>Control · {h.controlCode}</p>}
                      {h.obligationCode && <p>Obligation · {h.obligationCode}</p>}
                      <p>{h.impactNote}</p>
                    </div>
                  ))}
                </details>
              )}

              {markReviewed.isError && markReviewed.variables?.itemId === item.id &&
                <p role="alert">Could not save the review. Your note is still here.</p>}
              {!item.reviewed && (
                <div className="flex flex-wrap items-end gap-2 pt-1 border-t border-border">
                  <div className="flex-1 min-w-[200px] space-y-1">
                    <label className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                      Review notes
                    </label>
                    <input
                      aria-label="Review notes"
                      className="w-full h-9 text-xs rounded-lg border border-border bg-background px-2.5"
                      placeholder="Add an optional note"
                      value={notes[item.id] ?? ""}
                      onChange={(e) =>
                        setNotes((prev) => ({ ...prev, [item.id]: e.target.value }))
                      }
                    />
                  </div>
                  <Button
                    size="sm"
                    className="h-9 text-[11px]"
                    disabled={markReviewed.isPending}
                    onClick={() => void handleReview(item)}
                  >
                    Mark reviewed
                  </Button>
                </div>
              )}
              {item.reviewed && item.reviewNotes && (
                <p className="text-[11px] text-muted-foreground">
                  Review notes: {item.reviewNotes}
                </p>
              )}
            </CardContent>
          </Card>
        ))}
    </div>
  );
}
