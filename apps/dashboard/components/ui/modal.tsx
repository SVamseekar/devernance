"use client";

import { useEffect, useId, useRef } from "react";
import { X } from "lucide-react";

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  step?: string | number;
  children: React.ReactNode;
}

/** The browser owns focus containment, Escape, and restoring focus to the opener. */
export function Modal({ isOpen, onClose, title, description, step, children }: ModalProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const titleId = useId();
  useEffect(() => {
    const element = dialog.current;
    if (!element || !isOpen) return;
    element.showModal();
    return () => element.close();
  }, [isOpen]);
  useEffect(() => {
    if (step !== undefined && isOpen) {
      body.current?.scrollTo(0, 0);
      body.current?.focus({ preventScroll: true });
    }
  }, [isOpen, step]);

  if (!isOpen) return null;
  return (
    <dialog ref={dialog} aria-labelledby={titleId} className="dashboard-dialog m-auto bg-card text-card-foreground"
      onCancel={event => {event.preventDefault(); onClose();}}
      onClick={event => {if (event.target === event.currentTarget) onClose();}}>
      <div className="flex flex-col max-h-[92dvh]">
        <header className="flex justify-between items-start gap-4 px-5 py-4 border-b">
          <div className="min-w-0">
            <h2 id={titleId}>{title}</h2>
            {description && <p className="text-sm text-muted-foreground mt-1">{description}</p>}
          </div>
          <button onClick={onClose} aria-label="Close dialog" className="grid place-items-center shrink-0 w-10 rounded-lg hover:bg-muted">
            <X size={19}/>
          </button>
        </header>
        <div ref={body} tabIndex={-1} className="overflow-y-auto px-5 py-5 focus:outline-none">{children}</div>
      </div>
    </dialog>
  );
}
