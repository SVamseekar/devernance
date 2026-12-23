"use client";

import { useState } from "react";
import { useTheme } from "./theme-provider";
import { useQueryClient } from "@tanstack/react-query";
import {
  ArrowDownToLine, Menu, Moon, RefreshCw, Sun,
} from "lucide-react";

interface HeaderProps {
  title: string;
  online: boolean;
  busy: boolean;
  isError: boolean;
  hasSystems: boolean;
  onMenu: () => void;
  onExport: () => void;
}

export function Header({ title, online, busy, isError, hasSystems, onMenu, onExport }: HeaderProps) {
  const { resolvedTheme, setTheme } = useTheme();
  const [refreshing, setRefreshing] = useState(false);
  const client = useQueryClient();
  async function refresh() {
    setRefreshing(true);
    try {
      await client.invalidateQueries({ type: "active" });
    } finally {
      setRefreshing(false);
    }
  }
  return (
    <header className="cc-head">
      <button className="cc-menu" aria-label="Open navigation" onClick={onMenu}><Menu size={22}/></button>
      <h1>{title}</h1>
      <span className="cc-live" data-online={online}>{online ? "API connected" : isError ? "API offline" : hasSystems ? "Sample data" : "Connecting"}</span>
      <div className="cc-actions">
        <button className="cc-btn" title="Toggle theme" aria-label="Toggle theme" onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}>
          <Moon size={17} className="dark:hidden"/><Sun size={17} className="hidden dark:block"/>
        </button>
        <button className="cc-btn" title="Refresh" aria-label="Refresh" disabled={refreshing} onClick={refresh}>
          <RefreshCw size={16} className={refreshing ? "motion-safe:animate-spin" : ""}/>
        </button>
        <button className="cc-btn cc-primary" aria-label="Export evidence" disabled={busy || !online || !hasSystems}
          onClick={onExport}>
          <ArrowDownToLine size={17}/><span>{busy ? "Exporting…" : "Export evidence"}</span>
        </button>
      </div>
    </header>
  );
}
