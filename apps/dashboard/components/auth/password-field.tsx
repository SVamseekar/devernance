"use client";

import { useState, type ComponentProps } from "react";
import { authInputClassName } from "./auth-card";

type PasswordProps = Omit<ComponentProps<"input">, "type" | "className"> & { id: string };

export function PasswordField({ id, disabled, ...props }: PasswordProps) {
  const [visible, setVisible] = useState(false);
  return (
    <div className="relative">
      <input
        {...props}
        id={id}
        disabled={disabled}
        type={visible ? "text" : "password"}
        spellCheck={false}
        autoCapitalize="none"
        className={`${authInputClassName} pr-20`}
      />
      <button
        type="button"
        aria-controls={id}
        onClick={() => setVisible((current) => !current)}
        disabled={disabled}
        className="absolute inset-y-0 right-1 min-w-16 rounded-lg text-xs font-medium text-primary hover:underline"
      >
        {visible ? "Hide" : "Show"}
        <span className="sr-only">{id === "confirm" ? " confirmation password" : " password"}</span>
      </button>
    </div>
  );
}
