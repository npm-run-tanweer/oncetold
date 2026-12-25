"use client";

import { useState } from "react";

import { PageBody } from "@/components/page/page-body";
import { PageHeader } from "@/components/page/page-header";
import { limits } from "@/configuration/limits";

import { importTexts } from "../content/import-texts";
import type { ImportedLine } from "../helpers/save-lines";
import { LinePicker } from "./line-picker";
import { PasteForm } from "./paste-form";

interface PastedMemory {
  assistantName: string;
  /** The page shows the first ones, and then the next. */
  lines: ImportedLine[];
}

/** Brings in what an assistant already remembers. */
export function ImportPage() {
  const [memory, setMemory] = useState<PastedMemory | null>(
    null,
  );
  return (
    <PageBody>
      <PageHeader
        title="Import"
        text={
          memory
            ? "Tick what is right and still true, choose where it belongs, and save. You can do this in several rounds."
            : `Bring in what an assistant already knows about you, so the others know it too. ${importTexts.privacy}`
        }
      />
      {memory ? (
        <LinePicker
          assistantName={memory.assistantName}
          lines={memory.lines.slice(0, limits.importLines)}
          waitingCount={Math.max(
            0,
            memory.lines.length - limits.importLines,
          )}
          onLinesChange={(lines) =>
            setMemory({
              ...memory,
              lines: [
                ...lines,
                ...memory.lines.slice(limits.importLines),
              ],
            })
          }
          onStartAgain={() => setMemory(null)}
        />
      ) : (
        <PasteForm
          onSplit={(assistantName, lines) =>
            setMemory({ assistantName, lines })
          }
        />
      )}
    </PageBody>
  );
}
