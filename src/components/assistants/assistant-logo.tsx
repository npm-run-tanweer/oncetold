import {
  ASSISTANT_LOGO_PATHS,
  ASSISTANT_LOGO_SIZE,
} from "@/configuration/assistant-logos";
import type { AssistantKey } from "@/configuration/assistants";

/**
 * An assistant's real logo in the colour of the text around
 * it. The name always stands next to it, so screen readers
 * skip the logo.
 */
export function AssistantLogo({
  assistantKey,
  className = "size-[1em] shrink-0",
}: {
  assistantKey: AssistantKey;
  className?: string;
}) {
  return (
    <svg
      aria-hidden
      viewBox={`0 0 ${ASSISTANT_LOGO_SIZE} ${ASSISTANT_LOGO_SIZE}`}
      fill="currentColor"
      fillRule="evenodd"
      className={className}
    >
      <path d={ASSISTANT_LOGO_PATHS[assistantKey]} />
    </svg>
  );
}
