import { SourceName } from "@/components/assistants/source-name";
import { DateText } from "@/components/dates/date-text";
import type { Connection } from "@/modules/connections/types/connections.types";
import type { Space } from "@/modules/spaces/types/spaces.types";

import { describeAccess } from "../helpers/space-access";
import { ConnectionMenu } from "./connection-menu";

/** An assistant or a key, and what it may open. */
export function ConnectionRow({
  connection,
  spaces,
}: {
  connection: Connection;
  spaces: Space[];
}) {
  return (
    <li className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-x-6 gap-y-2 border-t py-5">
      <div className="grid justify-items-start gap-2.5">
        <h3 className="max-w-full text-xl leading-snug wrap-anywhere">
          <SourceName label={connection.label} />
        </h3>
        <p className="leading-relaxed">
          {connection.kind === "session_key"
            ? "Key for the add-on. "
            : null}
          {describeAccess(connection.spaces, spaces)}
        </p>
        <p className="text-sm text-muted-foreground">
          {connection.lastUsedAt ? (
            <>
              Last used{" "}
              <DateText
                moment={connection.lastUsedAt}
                isTimeAgo
              />
            </>
          ) : (
            "Not used yet"
          )}
        </p>
      </div>
      <ConnectionMenu
        connection={connection}
        spaces={spaces}
      />
    </li>
  );
}
