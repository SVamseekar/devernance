import Link from "next/link";
import { ArrowUpRight, Blocks, FileCheck2, GitPullRequest } from "lucide-react";
import { MarketingPageShell } from "@/components/landing/marketing-page-shell";
import { ReleaseExample } from "@/components/landing/release-example";
import { CodeTabs } from "@/components/marketing/code-tabs";
import { DemoButton } from "@/components/marketing/demo-button";
import { ButtonLink, Container } from "@/components/marketing/primitives";
import { DeadlineStrip } from "@/components/marketing/deadline-strip";
import { FrameworkList } from "@/components/marketing/sections";
import { gateSnippets } from "@/lib/gate-snippets";
import { formatPrice, formatLimit, PLANS } from "@/lib/pricing";
import { marketingMetadata } from "@/lib/seo";
import { siteConfig } from "@/lib/site-config";
import "./home.css";

const description = "Check AI evaluations, evidence, data contracts and approvals before deployment. Export a signed evidence pack for buyers and auditors.";

export const revalidate = 86400;

export const metadata = marketingMetadata({
  title: "Release gates and signed evidence packs for AI",
  description,
  path: "/",
  absoluteTitle: `${siteConfig.shortName} — release gates and signed evidence packs for AI`,
  keywords: [
    "EU AI Act software",
    "AI release gate",
    "AI evidence pack",
    "AI system registry",
    "Article 50",
    "Annex III high-risk",
  ],
});

function jsonLd() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        name: siteConfig.shortName,
        alternateName: siteConfig.formerName,
        url: siteConfig.url,
        email: siteConfig.supportEmail,
      },
      {
        "@type": "SoftwareApplication",
        name: siteConfig.shortName,
        alternateName: siteConfig.formerName,
        applicationCategory: "BusinessApplication",
        operatingSystem: "Web",
        description,
        url: siteConfig.url,
        offers: PLANS.filter((p) => p.monthly !== null).map((p) => ({
          "@type": "Offer",
          name: p.name,
          price: p.monthly,
          priceCurrency: "USD",
        })),
      },
    ],
  };
}

const workflow = [
  ["Register the system", "Record who owns it, what it does and which data it uses. Review proposed EU AI Act controls before accepting them.", "/product#registry", Blocks],
  ["Check the release", "Your pipeline checks documents, evaluation scores, data contracts and sign-offs. An open data contract breach blocks the release.", "/product/release-gate", GitPullRequest],
  ["Share the evidence", "Export the decision and its supporting records as signed JSON or PDF. A buyer can verify the signature using your public keys.", "/product#packs", FileCheck2],
] as const;

export default function LandingPage() {
  return (
    <MarketingPageShell tone="dark" jsonLd={jsonLd()}>
      <div className="home">
        <section className="opening">
          <Container>
            <div className="lead">
              <div>
                <h1>Evidence for<br/>every AI release.</h1>
                <p>Devernance checks your AI systems before deployment. Catch failed evaluations, missing evidence and pending approvals in your pipeline.</p>
                <div className="actions">
                  <ButtonLink href="/signup" variant="primary">Start free</ButtonLink>
                  <DemoButton />
                </div>
                <small>No credit card required</small>
              </div>
              <div className="gate-art" aria-hidden="true"/>
            </div>
            <nav aria-label="Release workflow">
              {workflow.map(([title, , href, Icon]) => (
                <Link href={href} key={title}>
                  <Icon aria-hidden="true" strokeWidth={1.6} />
                  {title}
                  <ArrowUpRight aria-hidden="true" />
                </Link>
              ))}
            </nav>
          </Container>
        </section>
        <Container className="chapter"><ReleaseExample /></Container>
        <section className="process">
          <Container className="chapter">
            <div className="chapter-head">
              <h2>From the first commit to the audit.</h2>
              <Link href="/how-it-works">How it works</Link>
            </div>
            <div className="workflow">
              {workflow.map(([title,body,href]) => <div key={title}>
                <h3><Link href={href}>{title}</Link></h3><p>{body}</p>
              </div>)}
            </div>
            <div className="integration">
              <div>
                <h2>Add a check to CI.</h2>
                <p>Use the GitHub Action or call the API from GitLab CI or another pipeline. Each result includes an exit code and the reasons behind it.</p>
                <div className="actions"><ButtonLink href="/docs" variant="outlineOnDark">Read the setup guide</ButtonLink>
                  <a href={siteConfig.githubUrl}>View on GitHub</a></div>
                <details><summary>Run a local check with the open-source CLI</summary>
                  <pre tabIndex={0} aria-label="Evgraph CLI commands"><code>{`pip install evgraph-cli\nevgraph scan model_card.json approval.json deployment.json --gate --strict`}</code></pre>
                </details>
              </div>
              <CodeTabs tabs={gateSnippets}/>
            </div>
          </Container>
        </section>
        <Container className="chapter">
          <div className="chapter-head">
            <h2>Regulatory deadlines</h2>
            <Link href="/tools/ai-act-deadlines">Open the calendar</Link>
          </div>
          <DeadlineStrip />
          <div className="scope">
            <div>
              <h2>Which rules apply to your system?</h2>
              <p>Answer a few questions about how you build or use AI. Get a starting point for your team’s EU AI Act review.</p>
              <ButtonLink variant="outline" href="/tools/ai-act-check">Check my system</ButtonLink>
            </div>
            <div><h3>Framework coverage</h3><FrameworkList /></div>
          </div>
        </Container>
        <section className="people">
          <Container className="chapter">
            <h2>One record for the whole team.</h2>
            <div className="workflow">
              <div><h3><Link href="/who-its-for#engineering">Engineering</Link></h3><p>Connect model evaluations and data contracts to the build so engineers can see what failed.</p></div>
              <div><h3><Link href="/who-its-for#compliance">Compliance</Link></h3><p>Trace a signed decision back to the reviewer, control and source document behind it.</p></div>
              <div><h3><Link href="/security">Security</Link></h3><p>Review EU hosting, access controls and data handling. Devernance does not hold SOC 2 certification.</p></div>
            </div>
          </Container>
        </section>
        <Container className="chapter">
          <div className="chapter-head"><h2>Plans for your team</h2><Link href="/pricing">Compare all features</Link></div>
          {PLANS.map(plan => (
            <div className="price-line" key={plan.code}>
              <h3>{plan.name}</h3>
              <span>{formatLimit(plan.gatedSystems)} AI system{plan.gatedSystems === 1 ? "" : "s"}<br/>{formatLimit(plan.editors)} editors</span>
              <span>{formatLimit(plan.gateRunsPerMonth)} gate runs<br/>per month</span>
              <strong>{formatPrice(plan.monthly)}{!!plan.monthly && <small> / month</small>}</strong>
              <Link href={plan.code === "ENTERPRISE" ? "/request-demo" : plan.code === "FREE" ? "/signup" : `/signup?plan=${plan.code}&interval=monthly`}>
                {plan.code === "ENTERPRISE" ? "Contact us" : plan.code === "FREE" ? "Start free" : "Start free trial"}
              </Link>
            </div>
          ))}
        </Container>
        <section className="closing">
          <Container className="chapter">
            <h2>Check your first AI release.</h2>
            <div className="actions">
              <ButtonLink variant="primary" href="/signup">Start free</ButtonLink>
              <ButtonLink variant="outlineOnDark" href="/request-demo">Book an enterprise demo</ButtonLink>
            </div>
          </Container>
        </section>
      </div>
    </MarketingPageShell>
  );
}
