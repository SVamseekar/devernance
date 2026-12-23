import { FileJson, FileText, X } from "lucide-react";
import type { RefObject } from "react";
import type { AiSystem } from "@/lib/types";

interface EvidencePickerProps {
  picker: RefObject<HTMLDialogElement | null>;
  systems: AiSystem[];
  target: string;
  setTarget: (value: string) => void;
  busy: boolean;
  onJson: (id: string) => void;
  onPdf: (id: string) => void;
}

export function EvidencePicker({ picker, systems, target, setTarget, busy, onJson, onPdf }: EvidencePickerProps) {
  return (
      <dialog ref={picker} aria-label="Export evidence" className="cc-picker">
        <div className="flex items-center justify-between">
          <h2>Export evidence</h2>
          <button aria-label="Close" onClick={() => picker.current?.close()}><X size={18}/></button>
        </div>
        <label className="block my-5">Export target
          <select className="block w-full mt-2 p-2 rounded-lg bg-card border" value={target} onChange={e => setTarget(e.target.value)}>
            <option value="" disabled>Choose a system</option>
            {systems.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
        </label>
        <div className="flex flex-wrap gap-2">
          {([["JSON", FileJson, onJson], ["PDF", FileText, onPdf]] as const).map(([format, Icon, download]) => (
            <button key={format} className="cc-btn" disabled={!systems.some(s => s.id === target) || busy}
              onClick={() => {picker.current?.close(); download(target);}}>
              <Icon size={16}/>Export {format}
            </button>
          ))}
        </div>
      </dialog>
  );
}
