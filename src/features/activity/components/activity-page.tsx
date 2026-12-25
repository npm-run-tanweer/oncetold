"use client";

import { useState } from "react";

import { PageBody } from "@/components/page/page-body";
import { PageHeader } from "@/components/page/page-header";

import type { ActivityFilters } from "../requests/activity.requests";
import { ActivityList } from "./activity-list";
import { ActivityOverview } from "./activity-overview";

/** Who read or saved something, and when. */
export function ActivityPage() {
  const [filters, setFilters] = useState<ActivityFilters>(
    {},
  );
  return (
    <PageBody>
      <PageHeader
        title="Activity"
        text="Who read or saved something in the last 90 days. The facts themselves aren't repeated here."
      />
      <ActivityOverview />
      <ActivityList
        filters={filters}
        onFiltersChange={setFilters}
      />
    </PageBody>
  );
}
