import { useQuery } from "@tanstack/react-query";

import type { Connection } from "@/modules/connections/types/connections.types";

import { connectionsRequests } from "../requests/connections.requests";

const TIME_BETWEEN_CHECKS = 4000;

export function useConnections({
  checkUntil,
}: {
  /** Keeps asking until this is true. */
  checkUntil?: (connections: Connection[]) => boolean;
} = {}) {
  return useQuery({
    queryKey: ["connections"],
    queryFn: connectionsRequests.list,
    refetchInterval: ({ state: { data } }) =>
      checkUntil && !(data && checkUntil(data))
        ? TIME_BETWEEN_CHECKS
        : false,
  });
}
