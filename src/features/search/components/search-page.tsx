"use client";

import { useTimeZone } from "@/components/dates/time-zone";
import { PageBody } from "@/components/page/page-body";
import { PageHeader } from "@/components/page/page-header";

import { createFactListFilters } from "../helpers/search-filters";
import { useSearchFilters } from "../hooks/use-search-filters";
import { FilterBar } from "./filter-bar";
import { SearchField } from "./search-field";
import { SearchResults } from "./search-results";

/** Every fact in one list, to find and sort out. */
export function SearchPage() {
  const timeZone = useTimeZone();
  const { filters, changeFilters } = useSearchFilters();
  return (
    <PageBody>
      <PageHeader title="Search" />
      <div className="grid gap-4">
        <SearchField
          search={filters.search ?? ""}
          onSearch={(search) => changeFilters({ search })}
        />
        <FilterBar
          filters={filters}
          onChange={changeFilters}
        />
      </div>
      <SearchResults
        listFilters={createFactListFilters(
          filters,
          timeZone,
        )}
        state={filters.state}
      />
    </PageBody>
  );
}
