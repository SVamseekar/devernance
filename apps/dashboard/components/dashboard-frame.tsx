"use client";

import { createContext, Suspense, useContext, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { Header } from "./header";
import { EvidencePicker } from "./evidence-picker";
import { Navigation } from "./sidebar";
import { useDashboard } from "@/context/dashboard-context";
import { useSystems } from "@/hooks/use-systems";
import { isLiveEntityId } from "@/lib/ids";
import "./dashboard.css";
import "./workspace.css";
import "./desk.css";

// The authenticated records are loaded by the browser. Keep the initial server and
// client snapshots identical even when an outer query resolves during hydration.
const subscribe = () => () => {};
const clientSnapshot = () => true;
const serverSnapshot = () => false;

const ExportSelection = createContext<(id: string) => void>(() => {});

export function useExportSelection(id: string) {
  const select = useContext(ExportSelection);
  useEffect(() => {
    select(id);
    return () => select("");
  }, [id, select]);
}

interface DashboardFrameProps {
  children: ReactNode;
  title: string;
  busy: boolean;
  onJson: (id: string) => void;
  onPdf: (id: string) => void;
}

export function DashboardFrame({ title, children, busy, onJson, onPdf }: DashboardFrameProps) {
  const ready = useSyncExternalStore(subscribe, clientSnapshot, serverSnapshot);
  const drawer = useRef<HTMLDialogElement>(null);
  const picker = useRef<HTMLDialogElement>(null);
  const { allSystems } = useDashboard();
  const { isSuccess, isPlaceholderData, isError, data } = useSystems();
  const online = isSuccess && !isPlaceholderData && data.every(s => isLiveEntityId(s.id));
  const [selection, setSelection] = useState("");
  const [target, setTarget] = useState("");
  return (
    <div className="cc">
      <aside><Navigation /></aside>
      <dialog ref={drawer} aria-label="Navigation" className="cc-drawer" onClick={e => {
        if (e.target === e.currentTarget) drawer.current?.close();
      }}>
        <Navigation close={() => drawer.current?.close()} />
      </dialog>
      <main>
        <div className="cc-body">
          <Header title={title} online={online} isError={isError} busy={busy}
            hasSystems={online ? !!data.length : !!allSystems.length}
            onMenu={() => drawer.current?.showModal()}
            onExport={() => {setTarget(selection); picker.current?.showModal();}}/>
          <ExportSelection.Provider value={setSelection}>
            {ready ? <Suspense fallback="Loading workspace…">{children}</Suspense> : <p role="status">Loading workspace…</p>}
          </ExportSelection.Provider>
        </div>
      </main>
      <EvidencePicker picker={picker} systems={data ?? []} target={target} setTarget={setTarget}
        busy={busy || !online} onJson={onJson} onPdf={onPdf}/>
    </div>
  );
}
