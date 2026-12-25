import { useSearchParams } from "next/navigation";

import { addQuery } from "@/browser/add-query";
import { websitePages } from "@/configuration/website-pages";

import {
  readSearchFilters,
  type SearchFilters,
} from "../helpers/search-filters";

/**
 * Keeps the filters in the page's address, so that a search
 * can be bookmarked and survives going back.
 */
export function useSearchFilters() {
  return {
    filters: readSearchFilters(useSearchParams()),
    changeFilters,
  };
}

function changeFilters(changes: SearchFilters): void {
  const currentFilters = readSearchFilters(
    new URLSearchParams(location.search),
  );
  // Next.js follows this without asking the server.
  history.replaceState(
    null,
    "",
    addQuery(websitePages.search, {
      ...currentFilters,
      ...changes,
    }),
  );
}
