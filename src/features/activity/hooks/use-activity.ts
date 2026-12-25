import {
  useInfiniteQuery,
  useQuery,
} from "@tanstack/react-query";

import {
  type ActivityFilters,
  activityRequests,
} from "../requests/activity.requests";

const TIME_BETWEEN_LOOKS = 15_000;
/** During setup, the person waits for the tick. */
const TIME_BETWEEN_SETUP_CHECKS = 4000;

export function useActivity(filters: ActivityFilters) {
  return useInfiniteQuery({
    queryKey: ["activity", filters],
    queryFn: ({ pageParam }) =>
      activityRequests.list(filters, pageParam),
    initialPageParam: null as string | null,
    getNextPageParam: (page) => page.nextBeforeId,
    refetchInterval: TIME_BETWEEN_LOOKS,
  });
}

export function useDailyActivity(days: number) {
  return useQuery({
    queryKey: ["activity", "days", days],
    queryFn: () => activityRequests.listDays(days),
  });
}

/** Keeps looking until two assistants share a project. */
export function useSetupProgress() {
  return useQuery({
    queryKey: ["activity", "setup-progress"],
    queryFn: activityRequests.readSetupProgress,
    refetchInterval: ({ state }) =>
      state.data?.hasSharedProject
        ? false
        : TIME_BETWEEN_SETUP_CHECKS,
  });
}
