import Link from "next/link";
import {
  Activity,
  BookOpen,
  CalendarClock,
  ClipboardList,
  ExternalLink,
  FileStack,
  Info,
  Eye,
  FileText,
  ListChecks,
  ShieldAlert,
  UserCheck,
} from "lucide-react";

import { DeadlineStrip } from "@/components/marketing/deadline-strip";
import { MarketingPageShell } from "@/components/landing/marketing-page-shell";
import { EuFlag } from "@/components/marketing/brand-icons";
import {
  Band,
  Container,
  IconTile,
  PageHeader,
  PhotoSlot,
  SectionHeading,
  TextLink,
} from "@/components/marketing/primitives";
import { CtaBand, FrameworkList } from "@/components/marketing/sections";
import { DEADLINES, formatDeadlineDate } from "@/lib/deadlines";
import { PROVISIONS } from "@/lib/eu-ai-act-provisions";
import { marketingMedia } from "@/lib/marketing-media";
import { marketingMetadata, webPageJsonLd } from "@/lib/seo";
import { siteConfig } from "@/lib/site-config";

const title = "EU AI Act";
const description =
  "From obligations to operational controls. Devernance helps you put the EU AI Act into practice with evidence, not paperwork — risk classification, obligation mapping, human oversight and Article 50 transparency.";
const path = "/eu-ai-act";

// Deadline status ("applies now" / "in N days") is computed at build time; rebuild daily.
export const revalidate = 86400;

export const metadata = marketingMetadata({
  title: "EU AI Act readiness software",
  description,
  path,
  keywords: ["EU AI Act", "Article 50", "Annex III", "Digital Omnibus on AI", "EU AI Act deadlines"],
});

const capabilities = [
  { icon: ShieldAlert, title: "Risk classification", body: "Map to prohibited, high, limited and minimal risk tiers, with rationale." },
  { icon: ListChecks, title: "Obligations mapping", body: "Identify applicable articles and requirements from a pinned corpus." },
  { icon: ClipboardList, title: "Controls implementation", body: "Turn legal text into technical and organisational controls you can gate on." },
  { icon: FileText, title: "Evidence and documentation", body: "Maintain records with citations, attached to each system." },
  { icon: UserCheck, title: "Human oversight", body: "Support accountability with documented, meaningful human review." },
  { icon: Eye, title: "Transparency (Article 50)", body: "Track disclosure and content-marking duties that already apply." },
  { icon: Activity, title: "Ongoing monitoring", body: "Re-check every release in CI, so the record stays current as systems change." },
];

const sourceLinks = [
  { icon: BookOpen, label: "Official EU text", href: "https://eur-lex.europa.eu/eli/reg/2024/1689/oj", external: true },
  { icon: FileStack, label: "Digital Omnibus on AI", href: "https://eur-lex.europa.eu/eli/reg/2026/1744/oj", external: true },
  { icon: CalendarClock, label: "Key deadlines", href: "#deadlines", external: false },
  { icon: ListChecks, label: "Our methodology", href: "/method", external: false },
];


export default function EuAiActPage() {
  const today = new Date();
  return (
    <MarketingPageShell
      jsonLd={webPageJsonLd({
        name: `${title} — ${siteConfig.shortName}`,
        description,
        path,
        crumbs: [
          { name: "Home", path: "/" },
          { name: title, path },
        ],
      })}
    >
      <Band tone="light" muted>
        <Container className="pt-10 pb-20 sm:pt-12">
          <PageHeader
            tone="light"
            eyebrow="EU AI Act"
            title="Built for the EU AI Act."
            description="From obligations to operational controls. Devernance helps you put the EU AI Act into practice with evidence, not paperwork."
          />
          <div className="mt-12 grid gap-10 lg:grid-cols-[minmax(0,0.7fr)_minmax(0,1.3fr)] lg:gap-14">
            <div className="space-y-6">
              <PhotoSlot
                slot={marketingMedia.euFlag}
                className="aspect-video rounded-xl"
                sizes="(min-width: 1024px) 30vw, 100vw"
                fallback={
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 flex items-center justify-center bg-gradient-to-b from-[#3d6be0] via-[#1d3fbf] to-navy-900"
                  >
                    <EuFlag className="w-3/5 drop-shadow-2xl" />
                  </div>
                }
              />
              <div className="border-t border-line pt-6">
                <p className="font-semibold text-ink">EU AI Act</p>
                <p className="mt-1 text-sm text-ink-muted">
                  Regulation (EU) 2024/1689
                  <br />
                  Amended by Regulation (EU) 2026/1744
                </p>
                <ul className="mt-4 space-y-2.5">
                  {sourceLinks.map((l) => (
                    <li key={l.label}>
                      <a
                        href={l.href}
                        {...(l.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                        className="inline-flex items-center gap-2.5 text-sm font-medium text-brand hover:underline"
                      >
                        <l.icon className="h-4 w-4" aria-hidden="true" />
                        {l.label}
                        {l.external ? <ExternalLink className="h-3 w-3 opacity-60" aria-label="(opens in a new tab)" /> : null}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            <div>
              <ul className="grid content-start gap-7">
                {capabilities.map((c) => (
                  <li key={c.title} className="flex gap-4">
                    <IconTile icon={c.icon} className="text-brand" />
                    <div>
                      <h2 className="font-semibold text-ink">{c.title}</h2>
                      <p className="mt-1 text-sm text-ink-muted">{c.body}</p>
                    </div>
                  </li>
                ))}
              </ul>
              <div className="mt-10 flex gap-3 border-t border-line pt-6">
                <Info className="mt-0.5 h-5 w-5 shrink-0 text-brand" aria-hidden="true" />
                <div className="text-sm">
                  <p className="font-semibold text-ink">We do not provide legal advice or certification.</p>
                  <p className="mt-1 text-ink-muted">
                    Devernance helps you put obligations into practice through evidence, workflows and release gates.
                    Your counsel makes the legal determination.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </Container>
      </Band>

      <Band tone="light" id="deadlines" className="scroll-mt-24">
        <Container className="py-20 sm:py-24">
          <SectionHeading
            tone="light"
            eyebrow="Key deadlines"
            title="Dates that matter for AI features."
            description="Each date links to its source. Dates reflect the Digital Omnibus on AI."
          />
          <div className="mt-10">
            <DeadlineStrip deadlines={DEADLINES.filter((d) => d.region === "EU")} today={today} />
          </div>
        </Container>
      </Band>

      <Band tone="light" muted id="articles" className="scroll-mt-24">
        <Container className="py-20 sm:py-24">
          <SectionHeading
            tone="light"
            eyebrow="Article guides"
            title="The provisions AI teams ask about most."
            description="Each guide quotes the official text, says when it applies, and lists the evidence that usually supports it."
          />
          <ul className="mt-10 divide-y divide-line border-y border-line">
            {PROVISIONS.map((p) => (
              <li key={p.slug}>
                <Link
                  href={`/eu-ai-act/${p.slug}`}
                  className="group grid items-baseline gap-1 py-5 md:grid-cols-[10rem_1fr_12rem] md:gap-6"
                >
                  <span className="text-sm font-semibold text-brand">{p.label}</span>
                  <span className="text-lg font-medium tracking-tight text-ink group-hover:text-brand group-hover:underline">{p.title}</span>
                  <span className="text-sm text-ink-muted md:text-right">
                    {p.forceStatus === "IN_FORCE" ? "Applies now" : `From ${formatDeadlineDate(p.forceFrom)}`}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </Container>
      </Band>

      <Band tone="light" id="sources" className="scroll-mt-24">
        <Container className="py-20 sm:py-24">
          <div className="grid gap-10 lg:grid-cols-[1fr_1.2fr]">
            <div>
              <SectionHeading
                tone="light"
                eyebrow="Regulatory sources"
                title="What is live, and what is coming."
                description="Framework coverage only says live when the feature ships. We provide evidence and readiness tooling, not legal advice or certification."
              />
              <div className="mt-8">
                <TextLink href="/method" tone="light">
                  View methodology
                </TextLink>
              </div>
            </div>
            <div className="border-t border-line pt-6">
              <h3 className="font-semibold text-ink">Regulatory sources</h3>
              <div className="mt-2">
                <FrameworkList />
              </div>
            </div>
          </div>
        </Container>
      </Band>

      <CtaBand />
    </MarketingPageShell>
  );
}
