import type { ReactNode } from "react";

import { AssistantLogo } from "@/components/assistants/assistant-logo";
import { ProductMark } from "@/components/layout/product-mark";
import {
  type AssistantKey,
  assistants,
} from "@/configuration/assistants";
import { product } from "@/configuration/product";

/**
 * A chat with one of the assistants, drawn in our own way:
 * what you say, what happens here, and the answer.
 */
export function ChatExample({
  assistantKey,
  note,
  question,
  activity,
  children,
}: {
  assistantKey: AssistantKey;
  /** For example, on which day this happens. */
  note?: string;
  question: string;
  /** What the assistant did in our service. */
  activity: string;
  /** The assistant's answer. */
  children: ReactNode;
}) {
  return (
    <figure className="grid gap-5 rounded-lg border bg-background p-5 sm:p-7">
      <figcaption className="flex items-center gap-2.5 border-b pb-4">
        <AssistantLogo
          assistantKey={assistantKey}
          className="size-5"
        />
        {assistants[assistantKey].name}
        {note ? (
          <span className="ml-auto text-sm text-muted-foreground">
            {note}
          </span>
        ) : null}
      </figcaption>
      <p className="ml-auto max-w-[85%] rounded-lg rounded-br-none bg-panel-strong px-4 py-3 leading-snug">
        {question}
      </p>
      <p className="flex w-fit items-center gap-2.5 rounded-md border py-1.5 pr-3 pl-2.5 font-mono text-xs">
        <ProductMark size={16} />
        {product.name}
        <span className="text-muted-foreground">
          {activity}
        </span>
      </p>
      <p className="max-w-[92%] text-lg leading-snug">
        {children}
      </p>
    </figure>
  );
}
