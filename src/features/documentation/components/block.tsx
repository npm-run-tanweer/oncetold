import { CodeWindow } from "@/components/code/code-window";
import { TerminalSession } from "@/components/code/terminal-session";
import { CopyButton } from "@/components/copy/copy-button";

import { documentationTexts } from "../content/documentation-texts";
import type { DocumentationBlock } from "../types/documentation.types";
import { CodeBlock } from "./code-block";
import { Exchange } from "./exchange";
import { PageCards } from "./page-cards";
import { ParameterList } from "./parameter-list";
import { Paths } from "./paths";
import { PracticeTerminal } from "./practice-terminal";
import { RichText } from "./rich-text";
import { Steps } from "./steps";

type BlockOf<Kind extends DocumentationBlock["kind"]> =
  Extract<DocumentationBlock, { kind: Kind }>;

/** Draws one piece of a documentation page. */
export function Block({
  block,
}: {
  block: DocumentationBlock;
}) {
  switch (block.kind) {
    case "text": {
      return (
        <p className="max-w-[68ch] leading-relaxed text-muted-foreground">
          <RichText text={block.text} />
        </p>
      );
    }
    case "note": {
      return (
        <p className="rounded-lg border border-accent-border bg-accent-panel px-5 py-4 leading-relaxed">
          <RichText text={block.text} />
        </p>
      );
    }
    case "code": {
      return <CodeBlock {...block} />;
    }
    case "exchange": {
      return <Exchange {...block} />;
    }
    case "terminal": {
      return (
        <CodeWindow
          title={documentationTexts.terminal}
          copyText={findCommands(block)}
          copyLabel={documentationTexts.copyCommands}
        >
          <TerminalSession
            lines={block.lines}
            className="p-5"
          />
        </CodeWindow>
      );
    }
    case "practice": {
      return <PracticeTerminal />;
    }
    case "steps": {
      return <Steps steps={block.steps} />;
    }
    case "paths": {
      return <Paths {...block} />;
    }
    case "terms": {
      return <Terms block={block} />;
    }
    case "table": {
      return <Table block={block} />;
    }
    case "endpoint": {
      return <Endpoint block={block} />;
    }
    case "parameters": {
      return (
        <ParameterList
          title={block.title}
          parameters={block.parameters}
        />
      );
    }
    case "pages": {
      return <PageCards />;
    }
  }
}

/** Without the answers, so that they can be pasted. */
function findCommands({
  lines,
}: BlockOf<"terminal">): string {
  return lines
    .filter(({ kind }) => kind === "command")
    .map(({ text }) => text)
    .join("\n");
}

function Terms({
  block: { terms },
}: {
  block: BlockOf<"terms">;
}) {
  return (
    <dl className="border-b">
      {terms.map(({ name, text }) => (
        <div
          key={name}
          className="grid gap-x-8 gap-y-1 border-t py-4 sm:grid-cols-[13rem_1fr]"
        >
          <dt className="text-foreground">{name}</dt>
          <dd className="leading-relaxed text-muted-foreground">
            <RichText text={text} />
          </dd>
        </div>
      ))}
    </dl>
  );
}

function Table({
  block: { columns, rows },
}: {
  block: BlockOf<"table">;
}) {
  return (
    <div className="overflow-x-auto" tabIndex={0}>
      <table className="w-full text-left">
        <thead>
          <tr className="border-y text-sm text-muted-foreground">
            {columns.map((column) => (
              <th
                key={column}
                scope="col"
                className="py-2.5 pr-6 font-normal"
              >
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((cells) => (
            <tr
              key={cells.join("|")}
              className="border-b align-top"
            >
              {cells.map((cell, index) => (
                <td
                  key={columns[index]}
                  className="py-3 pr-6 leading-relaxed last:pr-0"
                >
                  <RichText text={cell} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Endpoint({
  block: { method, address },
}: {
  block: BlockOf<"endpoint">;
}) {
  return (
    <div className="flex items-center gap-4 rounded-lg border border-accent-border bg-accent-panel p-2 pl-5 font-mono text-sm">
      <span className="text-accent">{method}</span>
      <span className="min-w-0 flex-1 py-1 wrap-anywhere">
        {address}
      </span>
      <CopyButton
        text={address}
        label={documentationTexts.copyCode}
        isIconOnly
        variant="ghost"
        size="icon"
      />
    </div>
  );
}
