import { combineClassNames } from "@/components/helpers/combine-class-names";

import { CopyButton } from "./copy-button";

/** A command, an address or a sentence, ready to copy. */
export function CopyField({
  text,
  label,
  isProse = false,
}: {
  text: string;
  /** Names the button, for example "Copy the command". */
  label: string;
  /** A sentence, which reads better in the usual font. */
  isProse?: boolean;
}) {
  return (
    <div className="flex items-center gap-2 self-start rounded-lg bg-panel-strong/70 p-1.5 pl-4">
      <p
        className={combineClassNames(
          "min-w-0 flex-1 py-1.5 leading-relaxed wrap-anywhere",
          isProse
            ? "text-[0.9375rem]"
            : "font-mono text-sm",
        )}
      >
        {isProse ? text : <UnbrokenWords text={text} />}
      </p>
      <CopyButton
        text={text}
        label={label}
        isIconOnly
        variant="ghost"
        size="icon"
        className="self-start"
      />
    </div>
  );
}

/** Browsers would break a command at every hyphen. */
function UnbrokenWords({ text }: { text: string }) {
  return text.split(" ").map((word, index) => (
    <span key={index}>
      {index > 0 ? " " : ""}
      <span className="inline-block max-w-full">
        {word}
      </span>
    </span>
  ));
}
