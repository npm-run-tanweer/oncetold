import { CopyField } from "@/components/copy/copy-field";

import { documentationTexts } from "../content/documentation-texts";
import type { DocumentationStep } from "../types/documentation.types";
import { RichText } from "./rich-text";

/** Numbered steps on one line that leads downwards. */
export function Steps({
  steps,
}: {
  steps: DocumentationStep[];
}) {
  return (
    <ol>
      {steps.map(({ title, text, code }, index) => (
        <li
          key={title}
          className="group relative grid grid-cols-[2rem_minmax(0,1fr)] gap-x-5 pb-9 last:pb-0"
        >
          <span
            aria-hidden
            className="absolute top-8 bottom-0 left-4 w-px bg-border group-last:hidden"
          />
          <span
            aria-hidden
            className="flex size-8 items-center justify-center rounded-md border bg-panel font-mono text-sm text-accent transition-colors duration-200 group-hover:border-accent-border group-hover:bg-accent-panel"
          >
            {index + 1}
          </span>
          <div className="grid gap-1.5 pt-0.5">
            <h3 className="text-lg leading-snug tracking-[-0.02em]">
              {title}
            </h3>
            <p className="max-w-[60ch] leading-relaxed text-muted-foreground">
              <RichText text={text} />
            </p>
            {code ? (
              <div className="mt-2 grid">
                <CopyField
                  text={code}
                  label={documentationTexts.copyCode}
                />
              </div>
            ) : null}
          </div>
        </li>
      ))}
    </ol>
  );
}
