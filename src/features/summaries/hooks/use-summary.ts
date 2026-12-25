import { useQuery } from "@tanstack/react-query";

import { summariesRequests } from "../requests/summaries.requests";

/** As often as the facts on the same page. */
const TIME_BETWEEN_LOOKS = 15_000;

export function useSummary(projectId: string) {
  return useQuery({
    queryKey: ["summaries", projectId],
    queryFn: () => summariesRequests.read(projectId),
    refetchInterval: TIME_BETWEEN_LOOKS,
  });
}
