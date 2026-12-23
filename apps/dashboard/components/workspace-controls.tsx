import { Search } from "lucide-react";
import type { AiSystem } from "@/lib/types";

export function ViewSwitch<T extends string>({ label, options, value, onChange }: {
  label: string;
  options: readonly (readonly [T, string])[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <div className="view-switch" role="group" aria-label={label}>
      {options.map(([key, name]) => (
        <button key={key} type="button" aria-pressed={key === value} onClick={() => onChange(key)}>
          {name}
        </button>
      ))}
    </div>
  );
}

export function SystemPicker({ systems, value, onChange }: {
  systems: AiSystem[];
  value: string;
  onChange: (id: string) => void;
}) {
  return (
    <select className="workspace-select" aria-label="AI system" value={value}
      onChange={event => onChange(event.target.value)}>
      {!value && <option value="" disabled>Choose a system</option>}
      {systems.map(system => <option key={system.id} value={system.id}>{system.name}</option>)}
    </select>
  );
}

export function SectionNav<T extends string>({ label, options, value, onChange }: {
  label: string;
  options: readonly (readonly [T, string])[];
  value: T;
  onChange: (key: T) => void;
}) {
  return <div className="section-nav"><ViewSwitch label={label} options={options} value={value} onChange={onChange}/></div>;
}

export function FilterField({ label, value, onChange }: {
  label: string;
  value: string;
  onChange: (query: string) => void;
}) {
  return (
    <label className="filter-field">
      <Search size={18} aria-hidden="true"/>
      <input type="search" aria-label={label} placeholder={label} value={value} onChange={event => onChange(event.target.value)}/>
    </label>
  );
}

export function StepPath({ labels, step }: { labels: string[]; step: number }) {
  return (
    <ol className="step-path" aria-label="Progress">
      {labels.map((name, i) => (
        <li key={name} aria-current={step === i+1 ? "step" : undefined} data-reached={step >= i+1}>
          {i+1}. {name}
        </li>
      ))}
    </ol>
  );
}
