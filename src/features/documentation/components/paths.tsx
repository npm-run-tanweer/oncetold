"use client";

import { useState } from "react";

import { SegmentedChoice } from "@/components/user-interface/segmented-choice";

import type { DocumentationPath } from "../types/documentation.types";
import { Steps } from "./steps";

/** Several ways to the same place. The reader picks one. */
export function Paths({
  label,
  paths,
}: {
  label: string;
  paths: DocumentationPath[];
}) {
  const [chosenName, setChosenName] = useState(
    paths[0]?.name ?? "",
  );
  const steps =
    paths.find(({ name }) => name === chosenName)?.steps ??
    [];
  return (
    <div className="grid gap-8">
      <SegmentedChoice
        label={label}
        value={chosenName}
        onValueChange={setChosenName}
        options={paths.map(({ name }) => ({
          value: name,
          label: name,
        }))}
      />
      <div key={chosenName} className="landing-answer">
        <Steps steps={steps} />
      </div>
    </div>
  );
}
