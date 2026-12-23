"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { api } from "@/lib/api";
import { useQuery } from "@tanstack/react-query";
import { siteConfig } from "@/lib/site-config";
import { useOpenWorkflows } from "@/hooks/use-open-workflows";
import {
  LogOut, X, LayoutDashboard,
  Server,
  FileSearch,
  FlaskConical,
  GitBranch,
  ScrollText,
  ShieldCheck,
  ClipboardCheck,
  BadgeCheck,
  Newspaper,
  Users,
  Landmark,
  BookOpen,
  ListChecks,
  Scale,
} from "lucide-react";

const showPublicClaims = process.env.NEXT_PUBLIC_SHOW_PUBLIC_CLAIMS === "true";
const NAV_ITEMS = [
  { href: "/command", label: "Command Centre", icon: LayoutDashboard },
  { href: "/systems", label: "AI Systems", icon: Server },
  ...(showPublicClaims ? [{ href: "/public-claims", label: "Public claims", icon: Landmark }] : []),
  { href: "/readiness", label: "Readiness", icon: BadgeCheck },
  { href: "/reg-monitor", label: "Reg Monitor", icon: Newspaper },
  { href: "/corpus", label: "Law corpus", icon: BookOpen },
  { href: "/proposals", label: "Proposal queue", icon: ListChecks },
  { href: "/governance", label: "Governance", icon: Scale },
  { href: "/approvals", label: "Approvals", icon: ClipboardCheck },
  { href: "/evidence", label: "Evidence", icon: FileSearch },
  { href: "/evals", label: "Eval Gates", icon: FlaskConical },
  { href: "/contracts", label: "Contracts", icon: GitBranch },
  { href: "/audit", label: "Audit Log", icon: ScrollText },
  { href: "/settings", label: "Workspace", icon: Users },
];

const groups = [
  ["Overview", "/command", "/systems", "/readiness", "/public-claims"],
  ["Operations", "/approvals", "/evidence", "/evals", "/contracts", "/audit"],
  ["Oversight", "/governance", "/reg-monitor", "/corpus", "/proposals", "/settings"],
];

export function Navigation({ close }: { close?: () => void }) {
  const pathname = usePathname();
  const { data: me } = useQuery({ queryKey: ["me"], queryFn: api.me, retry: false });
  const { data: workflows } = useOpenWorkflows();
  const role = me?.role.replaceAll("_", " ").toLowerCase();
  const [leaving, setLeaving] = useState(false);
  async function signOut() {
    setLeaving(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } finally {
      window.location.replace("/login");
    }
  }
  return (
    <div className="cc-nav">
      <div className="cc-brand">
        <svg width="34" height="34" viewBox="0 0 32 32" aria-hidden="true">
          <path d="M16 2 28.1 9v14L16 30 3.9 23V9Z" fill="#4f63ff"/>
          <path d="M16 9.5 21.6 12.75v6.5L16 22.5l-5.6-3.25v-6.5Z" fill="#0a1230"/>
        </svg>
        {siteConfig.shortName}
        {close && <button aria-label="Close navigation" className="ml-auto" onClick={close}><X size={20}/></button>}
      </div>
      <nav aria-label="Workspace navigation">
        {groups.map(([name, ...links]) => (
          <div key={name}>
            <p>{name}</p>
            {links.map(href => {
              const item = NAV_ITEMS.find(i => i.href === href);
              if (!item) return null;
              const active = href === pathname;
              return (
                <Link key={href} href={href} aria-current={active ? "page" : undefined} onClick={close}>
                  <item.icon size={17} strokeWidth={1.8}/>
                  {item.label}
                  {href === "/approvals" && !!workflows?.length && <span>{workflows.length}</span>}
                </Link>
              );
            })}
          </div>
        ))}
      </nav>
      <div className="cc-account">
        <span>{role?.split(" ").map(word => word[0]).join("").slice(0,2) || "D"}</span>
        <div className="min-w-0">
          <p className="capitalize font-semibold">{role || "Workspace"}</p>
          <p className="truncate text-xs text-muted-foreground" title={me?.email}>{me?.email}</p>
        </div>
        <button className="ml-auto p-1" aria-label="Sign out" title="Sign out" disabled={leaving} onClick={signOut}><LogOut size={17}/></button>
      </div>
    </div>
  );
}
