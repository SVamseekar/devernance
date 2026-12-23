import { ExternalLink } from "lucide-react";

import { DEADLINES, daysUntil, deadlineStatus, formatDeadlineDate, type Deadline } from "@/lib/deadlines";

type Props = {
  deadlines?: Deadline[];
  today?: Date;
  showCheckedDate?: boolean;
};

/** Server rendered. Pages showing relative dates revalidate daily. */
export function DeadlineStrip({ deadlines = DEADLINES, today = new Date(), showCheckedDate }: Props) {
  return (
    <table aria-label="Regulatory deadlines" className="deadline-calendar w-full text-left text-ink">
      <thead>
        <tr>
          <th scope="col">Date</th>
          <th scope="col">What applies</th>
          <th scope="col">Official source</th>
        </tr>
      </thead>
      <tbody>
        {deadlines.map((d) => {
          const active = deadlineStatus(d, today) === "applies-now";
          const days = daysUntil(d, today);
          return (
            <tr key={d.id}>
              <th scope="row">
                <time dateTime={d.date} className="text-xl font-medium tracking-tight tabular-nums">
                  {formatDeadlineDate(d.date)}
                </time>
                <span className={active ? "block text-xs text-ink-muted" : "block text-xs font-medium text-brand"}>
                  {active ? "Applies now" : `In ${days} ${days === 1 ? "day" : "days"}`}
                </span>
              </th>
              <td>
                <strong className="font-medium">{d.law}</strong>
                <span className="mt-1 block max-w-prose leading-relaxed text-ink-muted">{d.label}</span>
              </td>
              <td>
                <a
                  href={d.source.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-baseline gap-2 text-xs font-medium text-brand hover:underline"
                >
                  {d.source.title}
                  <ExternalLink className="size-3.5 shrink-0" aria-label="(opens in a new tab)" />
                </a>
                {showCheckedDate && <p className="mt-1 text-xs text-ink-muted">Checked {formatDeadlineDate(d.source.retrieved)}</p>}
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
