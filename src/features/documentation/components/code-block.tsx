import { CodeWindow } from "@/components/code/code-window";
import { HighlightedCode } from "@/components/code/highlighted-code";
import { combineClassNames } from "@/components/helpers/combine-class-names";

import { documentationTexts } from "../content/documentation-texts";
import type { CodeSample } from "../types/documentation.types";

/** Code or an answer, with its name and a copy button. */
export function CodeBlock({
  label,
  ...sample
}: CodeSample) {
  return (
    <CodeWindow
      title={label}
      copyText={sample.code}
      copyLabel={`${documentationTexts.copyCode}: ${label}`}
    >
      <CodeText {...sample} />
    </CodeWindow>
  );
}

export function CodeText({
  code,
  language,
}: Omit<CodeSample, "label">) {
  return (
    <pre
      // Long lines scroll, also with the arrow keys.
      tabIndex={0}
      className={combineClassNames(
        "flex-1 overflow-x-auto p-5 font-mono text-[0.8125rem] leading-[1.75] focus-visible:-outline-offset-2",
        language === "text" && "whitespace-pre-wrap",
      )}
    >
      <code>
        <HighlightedCode code={code} language={language} />
      </code>
    </pre>
  );
}
