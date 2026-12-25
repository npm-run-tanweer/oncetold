import type { ToolParameter } from "@/modules/connector/types/tool-description.types";

import { documentationTexts } from "../content/documentation-texts";
import { RichText } from "./rich-text";

/** The values that a tool or an address takes. */
export function ParameterList({
  title,
  parameters,
}: {
  title: string;
  parameters: ToolParameter[];
}) {
  return (
    <div className="grid gap-2">
      <h3 className="text-lg tracking-[-0.02em]">
        {title}
      </h3>
      {parameters.length > 0 ? (
        <Parameters parameters={parameters} />
      ) : (
        <p className="text-muted-foreground">
          {documentationTexts.noParameters}
        </p>
      )}
    </div>
  );
}

function Parameters({
  parameters,
}: {
  parameters: ToolParameter[];
}) {
  return (
    <dl className="border-b">
      {parameters.map(
        ({ name, type, isRequired, text, parts }) => (
          <div
            key={name}
            className="grid gap-x-8 gap-y-1.5 border-t py-4 sm:grid-cols-[13rem_1fr]"
          >
            <dt className="grid content-start gap-1">
              <code className="font-mono text-[0.9375rem]">
                {name}
              </code>
              <span className="text-sm text-muted-foreground">
                {isRequired
                  ? documentationTexts.required
                  : documentationTexts.optional}
              </span>
            </dt>
            <dd className="grid min-w-0 gap-1.5 leading-relaxed">
              <span className="text-sm text-muted-foreground">
                {type}
              </span>
              {text ? (
                <span>
                  <RichText text={text} />
                </span>
              ) : null}
              {parts ? (
                <Parameters parameters={parts} />
              ) : null}
            </dd>
          </div>
        ),
      )}
    </dl>
  );
}
