import {
  keepPreviousData,
  useInfiniteQuery,
  useQuery,
} from "@tanstack/react-query";

import {
  type FactListFilters,
  factsRequests,
} from "../requests/facts.requests";
import { lookAlikesRequests } from "../requests/look-alikes.requests";

/**
 * How often an open page looks for facts that assistants
 * have saved in the meantime.
 */
// ponytail: asks again on a timer. A stream from the server
// would be lighter once many people keep the page open.
const TIME_BETWEEN_LOOKS = 15_000;

export function useFacts(filters: FactListFilters) {
  return useInfiniteQuery({
    queryKey: ["facts", filters],
    queryFn: ({ pageParam }) =>
      factsRequests.list(filters, pageParam),
    initialPageParam: 0,
    getNextPageParam: (page) => page.nextOffset,
    // The old list stays while other filters are loading.
    placeholderData: keepPreviousData,
    refetchInterval: TIME_BETWEEN_LOOKS,
  });
}

export function useSourceLabels() {
  return useQuery({
    queryKey: ["facts", "source-labels"],
    queryFn: factsRequests.listSourceLabels,
  });
}

export function useEarlierVersions(factId: string) {
  return useQuery({
    queryKey: ["facts", "earlier-versions", factId],
    queryFn: () =>
      factsRequests.listEarlierVersions(factId),
  });
}

export function useFact(factId: string) {
  return useQuery({
    queryKey: ["facts", "one", factId],
    queryFn: () => factsRequests.read(factId),
  });
}

export function useDeletionPreview(
  factIds: string[],
  isNeeded: boolean,
) {
  return useQuery({
    enabled: isNeeded,
    queryKey: ["facts", "deletion-preview", factIds],
    queryFn: () => factsRequests.previewDeletion(factIds),
  });
}

export function useLookAlikes(projectId?: string) {
  return useQuery({
    queryKey: ["look-alikes", projectId],
    queryFn: () => lookAlikesRequests.list(projectId),
    refetchInterval: TIME_BETWEEN_LOOKS,
  });
}
