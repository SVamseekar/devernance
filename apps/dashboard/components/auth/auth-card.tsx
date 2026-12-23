import Link from "next/link";
import type { ReactNode } from "react";
import "./account.css";

import { DevernanceMark } from "@/components/marketing/brand-icons";
import { PLANS } from "@/lib/pricing";
import { siteConfig } from "@/lib/site-config";
import { cn } from "@/lib/utils";

export const authInputClassName = cn(
  "w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm",
  "placeholder:text-muted-foreground",
  "outline-none transition-colors",
  "focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50",
  "disabled:cursor-not-allowed disabled:opacity-50",
);

export type AuthVariant = "signin" | "signup" | "account";

const FREE = PLANS.find((p) => p.code === "FREE");

export function AuthCard({
  title,
  description,
  children,
  footer,
  variant = "account",
}: {
  title: string;
  description?: string;
  children: ReactNode;
  footer?: ReactNode;
  variant?: AuthVariant;
}) {
  const switchLink =
    variant === "signup"
      ? { prompt: "Have an account?", href: "/login", label: "Sign in" }
      : variant === "signin"
        ? { prompt: "New here?", href: "/signup", label: "Start free" }
        : { prompt: "", href: "/login", label: "Sign in" };

  return (
    <div className="account mk-light flex min-h-screen bg-white font-sans text-ink [&_.font-heading]:font-sans [&_.font-heading]:font-bold">
      <aside>
        <Link href="/" className="inline-flex items-center gap-2 text-xl font-semibold">
          <DevernanceMark className="size-9" />{siteConfig.shortName}
        </Link>
        <div className="account-art" aria-hidden="true"/>
        <div>
          <p>{variant === "signup" ? "Start with one AI system." : "Evidence for every AI release."}</p>
          {variant === "signup" && FREE && <span>The free plan includes {FREE.editors} editors and {FREE.gateRunsPerMonth} release checks each month.</span>}
        </div>
      </aside>

      <div className="flex flex-1 flex-col">
        <header className="flex h-16 items-center justify-between border-b border-line px-4 sm:px-6 lg:border-0 lg:px-10">
          <Link href="/" className="inline-flex items-center gap-2 text-[15px] font-bold lg:invisible">
            <DevernanceMark className="size-7" />
            {siteConfig.shortName}
          </Link>
          <p className="text-sm text-ink-muted">
            <span className="hidden sm:inline">{switchLink.prompt}</span>{" "}
            <Link
              href={switchLink.href}
              className="ml-1 inline-flex h-9 items-center rounded-lg border border-line px-3 font-semibold text-ink hover:bg-mist"
            >
              {switchLink.label}
            </Link>
          </p>
        </header>
        <main className="flex flex-1 items-center justify-center px-4 py-10 sm:px-6">
          <div className="w-full max-w-[400px]">
            <h1 className="text-3xl font-bold tracking-tight text-ink">{title}</h1>
            {description ? <p className="mt-2 text-sm text-ink-muted">{description}</p> : null}
            <div className="mt-8">{children}</div>
            {footer ? <div className="mt-8 text-center text-sm text-ink-muted">{footer}</div> : null}
          </div>
        </main>
        <footer className="flex justify-center gap-4 border-t border-line px-4 py-4 text-xs text-ink-muted">
          <Link href="/" className="hover:text-ink">
            ← Back to {siteConfig.shortName}
          </Link>
          <a href={`mailto:${siteConfig.supportEmail}`} className="hover:text-ink">
            Support
          </a>
        </footer>
      </div>
    </div>
  );
}

export function FormError({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <p role="alert" className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2.5 text-sm text-destructive">
      {message}
    </p>
  );
}
