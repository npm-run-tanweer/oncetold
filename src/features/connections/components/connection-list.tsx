"use client";

import { ListSkeleton } from "@/components/page/list-skeleton";
import { LoadProblem } from "@/components/page/load-problem";
import { useSpaces } from "@/features/spaces/hooks/use-spaces";

import { useConnections } from "../hooks/use-connections";
import { ConnectionRow } from "./connection-row";

/** Every assistant and key, or nothing if there is none. */
export function ConnectionList() {
  const connections = useConnections();
  const spaces = useSpaces();
  if (connections.data && spaces.data) {
    const allSpaces = spaces.data;
    return connections.data.length > 0 ? (
      <ul className="border-b">
        {connections.data.map((connection) => (
          <ConnectionRow
            key={connection.id}
            connection={connection}
            spaces={allSpaces}
          />
        ))}
      </ul>
    ) : null;
  }

  const error = connections.error ?? spaces.error;
  return error ? (
    <LoadProblem
      message={error.message}
      onRetry={() => {
        void connections.refetch();
        void spaces.refetch();
      }}
    />
  ) : (
    <ListSkeleton />
  );
}
