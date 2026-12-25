import { addQuery } from "@/browser/add-query";
import { sendRequest } from "@/browser/send-request";
import type {
  ActivityPage,
  DailyActivity,
} from "@/modules/activity/types/activity.types";

export interface ActivityFilters {
  sourceLabel?: string | undefined;
  show?: "reads" | "changes" | undefined;
}

export const activityRequests = {
  list: (
    filters: ActivityFilters,
    beforeId: string | null,
  ) =>
    sendRequest<ActivityPage>(
      addQuery("/activity", { ...filters, beforeId }),
    ),

  listDays: (days: number) =>
    sendRequest<DailyActivity[]>(
      addQuery("/activity/days", { days }),
    ),

  readSetupProgress: () =>
    sendRequest<{ hasSharedProject: boolean }>(
      "/activity/setup-progress",
    ),
};
