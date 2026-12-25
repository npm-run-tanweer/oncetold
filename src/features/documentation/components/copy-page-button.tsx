"use client";

import { useCopy } from "@/components/copy/use-copy";

/** Copies the current documentation article text. */
export function CopyPageButton({
  title,
}: {
  title: string;
}) {
  const { isCopied, copy } = useCopy();

  function handleCopy(): void {
    const article = document.querySelector(
      "[data-documentation-article]",
    );
    const content = article?.textContent?.trim() ?? title;
    void copy(`# ${title}\n\n${content}`);
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      className="inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-md border bg-panel px-2.5 text-xs text-muted-foreground transition-colors duration-150 hover:border-border-strong hover:text-foreground"
    >
      <svg
        aria-hidden
        viewBox="0 0 16 16"
        fill="none"
        className="size-3.5"
      >
        {isCopied ? (
          <path
            d="M3.5 8.5L6.5 11.5L12.5 4.5"
            stroke="var(--accent)"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        ) : (
          <>
            <rect
              x="5.5"
              y="5.5"
              width="7"
              height="8"
              rx="1.25"
              stroke="currentColor"
              strokeWidth="1.25"
            />
            <path
              d="M3.5 10.5V3.5C3.5 2.95 3.95 2.5 4.5 2.5H10"
              stroke="currentColor"
              strokeWidth="1.25"
              strokeLinecap="round"
            />
          </>
        )}
      </svg>
      <span>{isCopied ? "Copied" : "Copy page"}</span>
    </button>
  );
}
