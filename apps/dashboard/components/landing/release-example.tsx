"use client";

import { useState } from "react";
import { CircleCheck, CirclePause, CircleX } from "lucide-react";
import { exitCodes } from "@/lib/gate-snippets";

const scenarios = [
  { name: "Failed evaluation", score: 78, approvals: 2, result: "BLOCKED", note: "The score is below the 85% minimum. Run the evaluation again after fixing the model." },
  { name: "Awaiting approval", score: 92, approvals: 1, result: "REVIEW", note: "The evaluation passed. A compliance reviewer still needs to sign off." },
  { name: "Ready to ship", score: 92, approvals: 2, result: "PASS", note: "All required checks passed. The pipeline can continue and the team can export a signed record." },
] as const;

export function ReleaseExample() {
  const [active, select] = useState(0);
  const sample = scenarios[active];
  const Result = sample.result === "PASS" ? CircleCheck : sample.result === "REVIEW" ? CirclePause : CircleX;
  return (
    <div className="example">
      <div>
        <h2>What’s holding up the release?</h2>
        <p>Follow a claims triage model through three runs. Switch between them to see which check changes the decision.</p>
        <div role="group" aria-label="Example release runs">
          {scenarios.map(({name}, i) => (
            <button key={name} aria-pressed={active === i} onClick={() => select(i)}>
              <span>Run {i + 1}</span>{name}
            </button>
          ))}
        </div>
      </div>
      <section aria-label="Sample gate result" aria-live="polite" data-result={sample.result}>
        <div className="result-title"><h3>Claims Triage AI</h3><span>Sample run {active + 1}</span></div>
        <dl>
          <div><dt>Required documents</dt><dd>5 of 5</dd></div>
          <div><dt>Evaluation score</dt><dd><span className="score"><i style={{width: sample.score + "%"}} /></span>{sample.score}%</dd></div>
          <div><dt>Data contract</dt><dd>Healthy</dd></div>
          <div><dt>Approvals</dt><dd>{sample.approvals} of 2</dd></div>
        </dl>
        <div className="result-title"><strong><Result aria-hidden="true"/>{sample.result}</strong>
          <code>Exit {exitCodes.find(x => x.decision === sample.result)?.code}</code></div>
        <p>{sample.note}</p>
      </section>
    </div>
  );
}
