import type { CSSProperties, ReactNode } from "react";

import {
  type AssistantKey,
  assistants,
} from "@/configuration/assistants";

/** One layer with a light tint of the assistant's colour. */
export function StatusBand({
  assistantKey,
  icon,
  title,
  children,
}: {
  assistantKey: AssistantKey;
  icon: ReactNode;
  title: string;
  children: ReactNode;
}) {
  return (
    <div
      role="status"
      className="tinted flex gap-4 rounded-lg p-6 sm:gap-6 sm:p-8"
      style={
        {
          "--own-colour": assistants[assistantKey].colour,
        } as CSSProperties
      }
    >
      <span className="mt-0.5 shrink-0 text-(--own-colour)">
        {icon}
      </span>
      <div className="grid gap-2">
        <p className="text-2xl leading-tight tracking-[-0.03em] sm:text-3xl">
          {title}
        </p>
        <p className="max-w-[56ch] leading-relaxed">
          {children}
        </p>
      </div>
    </div>
  );
}
