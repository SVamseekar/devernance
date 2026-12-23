import Link from "next/link";

import { DeadlineStrip } from "@/components/marketing/deadline-strip";
import { MarketingPageShell } from "@/components/landing/marketing-page-shell";
import { IcsDownload } from "@/components/marketing/ics-download";
import { Band, Container, PageHeader } from "@/components/marketing/primitives";
import { CtaBand } from "@/components/marketing/sections";
import { marketingMetadata, webPageJsonLd } from "@/lib/seo";
import { siteConfig } from "@/lib/site-config";

const title = "AI regulation deadline calendar";
const description =
  "Every EU AI Act date, plus Australia's automated-decision transparency duty and Colorado SB 26-189, with days remaining, official sources, and a calendar download.";
const path = "/tools/ai-act-deadlines";

// "Days until" is computed at build time; rebuild daily.
export const revalidate = 86400;

export const metadata = marketingMetadata({
  title,
  description,
  path,
  keywords: ["EU AI Act deadlines", "EU AI Act timeline", "Article 50 deadline", "Annex III date", "Colorado SB 26-189 date"],
});

export default function DeadlinesPage() {
  const today = new Date();
  return (
    <MarketingPageShell
      jsonLd={webPageJsonLd({
        name: `${title} — ${siteConfig.shortName}`,
        description,
        path,
        crumbs: [
          { name: "Home", path: "/" },
          { name: "Deadline calendar", path },
        ],
      })}
    >
      <Band tone="light" muted>
        <Container className="pt-10 pb-20 sm:pt-12">
          <PageHeader tone="light" eyebrow="Free tool" title="AI regulation deadlines." description={description}>
            <div className="mt-8">
              <IcsDownload />
            </div>
          </PageHeader>

          <div className="mt-10">
            <DeadlineStrip today={today} showCheckedDate />
          </div>
          <p className="mt-6 text-sm text-ink-muted">
            Not sure which dates apply to you?{" "}
            <Link href="/tools/ai-act-check" className="font-semibold text-brand hover:underline">
              Run the free applicability check
            </Link>
            . Dates are for planning, not legal advice.
          </p>
        </Container>
      </Band>
      <CtaBand />
    </MarketingPageShell>
  );
}
