import Link from "next/link";

/** Cuts a text at its `code` and its [links](/address). */
const PARTS = /(`[^`]+`|\[[^\]]+\]\([^)]+\))/;
const LINK = /^\[(?<label>[^\]]+)\]\((?<address>[^)]+)\)$/;

export function RichText({ text }: { text: string }) {
  return text
    .split(PARTS)
    .map((part, index) => <Part key={index} text={part} />);
}

function Part({ text }: { text: string }) {
  const link = LINK.exec(text)?.groups;
  if (link?.label && link.address) {
    return (
      <Link
        href={link.address}
        className="rounded-sm text-foreground underline decoration-border-strong underline-offset-4 hover:decoration-foreground"
      >
        {link.label}
      </Link>
    );
  }
  if (text.startsWith("`") && text.length > 2) {
    return (
      <code className="rounded-md bg-panel-strong px-1.5 py-0.5 font-mono text-[0.86em] wrap-break-word text-foreground">
        {text.slice(1, -1)}
      </code>
    );
  }
  return text;
}
