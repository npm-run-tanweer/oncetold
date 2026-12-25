import type { CSSProperties, ReactNode } from "react";

/**
 * Text that is marked like with a highlighter. On every
 * line, the mark keeps its full shape.
 */
export function HighlightedText({
  colour,
  children,
}: {
  colour: string;
  children: ReactNode;
}) {
  return (
    <mark
      className="tinted rounded-[0.18em] box-decoration-clone px-[0.16em] py-[0.02em] text-foreground transition-colors duration-300"
      style={{ "--own-colour": colour } as CSSProperties}
    >
      {children}
    </mark>
  );
}
