import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { relatedByPath } from "@/lib/landing-content";

export function RelatedPages({ path }: { path: string }) {
  const items = relatedByPath[path];
  if (!items?.length) return null;

  return (
    <section aria-labelledby="keep-reading-heading" className="border-t border-line bg-white">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <h2
          id="keep-reading-heading"
          className="text-2xl font-bold tracking-tight text-ink"
        >
          Keep reading
        </h2>
        <ul className="mt-6 divide-y divide-line border-y border-line">
          {items.map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                className="group grid items-center gap-2 py-6 sm:grid-cols-[1fr_2fr_auto] sm:gap-8"
              >
                <span className="text-xl font-medium text-ink group-hover:text-brand">{item.title}</span>
                <span className="text-sm text-muted-foreground">
                  {item.description}
                </span>
                <ArrowRight className="hidden size-5 text-brand sm:block" aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
