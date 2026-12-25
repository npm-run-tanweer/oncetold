import { factKinds } from "@/configuration/fact-kinds";
import type {
  Fact,
  FactKind,
} from "@/modules/facts/types/facts.types";

import { FactRow } from "./fact-row";

/** Current facts under the same headings as the summary. */
export function FactsByKind({
  facts,
  kinds,
  headingLevel: Heading = "h2",
}: {
  facts: Fact[];
  kinds: readonly FactKind[];
  headingLevel?: "h2" | "h3";
}) {
  const factsByKind = Map.groupBy(
    facts,
    (fact) => fact.kind,
  );
  return (
    <div className="grid gap-12">
      {kinds.map((kind) => {
        const factsOfKind = factsByKind.get(kind);
        return factsOfKind ? (
          <section key={kind}>
            <Heading className="pb-3 text-lg">
              {factKinds[kind].heading}
            </Heading>
            <ul className="border-b">
              {factsOfKind.map((fact) => (
                <FactRow key={fact.id} fact={fact} />
              ))}
            </ul>
          </section>
        ) : null;
      })}
    </div>
  );
}
