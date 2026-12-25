import { addQuery } from "@/browser/add-query";
import {
  sendChange,
  sendRequest,
} from "@/browser/send-request";
import type {
  FactPage,
  FactState,
} from "@/modules/facts/types/fact-filters.types";
import type {
  EditOutcome,
  FinishFactsOutcome,
  RestoreOutcome,
  UndoOutcome,
} from "@/modules/facts/types/fact-history.types";
import type { SaveFactsOutcome } from "@/modules/facts/types/fact-saving.types";
import type {
  Fact,
  FactKind,
  FinishReason,
} from "@/modules/facts/types/facts.types";

export interface FactListFilters {
  spaceId?: string | undefined;
  projectId?: string | undefined;
  about?: "person" | "projects" | undefined;
  kind?: FactKind | undefined;
  sourceLabel?: string | undefined;
  /** The earliest and the latest moment of saving. */
  savedFrom?: string | undefined;
  savedUntil?: string | undefined;
  state?: FactState | undefined;
  search?: string | undefined;
}

export interface NewFacts {
  projectId?: string | undefined;
  spaceId?: string | undefined;
  importedFrom?: string | undefined;
  facts: {
    text: string;
    kind: FactKind;
    isAboutPerson?: boolean;
  }[];
}

export const factsRequests = {
  list: (filters: FactListFilters, offset: number) =>
    sendRequest<FactPage>(
      addQuery("/facts", { ...filters, offset }),
    ),

  listSourceLabels: () =>
    sendRequest<string[]>("/facts/source-labels"),

  read: (factId: string) =>
    sendRequest<Fact>(`/facts/${factId}`),

  listEarlierVersions: (factId: string) =>
    sendRequest<Fact[]>(
      `/facts/${factId}/earlier-versions`,
    ),

  save: (newFacts: NewFacts) =>
    sendRequest<SaveFactsOutcome>("/facts", {
      method: "POST",
      body: newFacts,
    }),

  edit: (factId: string, text: string, kind: FactKind) =>
    sendRequest<EditOutcome>(`/facts/${factId}`, {
      method: "PUT",
      body: { text, kind },
    }),

  setPinned: (factId: string, isPinned: boolean) =>
    sendChange(`/facts/${factId}/pin`, {
      method: "PUT",
      body: { isPinned },
    }),

  move: (factId: string, projectId: string) =>
    sendChange(`/facts/${factId}/project`, {
      method: "PUT",
      body: { projectId },
    }),

  finish: (factIds: string[], reason: FinishReason) =>
    sendRequest<FinishFactsOutcome>("/facts/finishing", {
      method: "POST",
      body: { factIds, reason },
    }),

  undo: (factIds: string[]) =>
    sendRequest<UndoOutcome>("/facts/undo", {
      method: "POST",
      body: { factIds },
    }),

  restore: (factIds: string[]) =>
    sendRequest<RestoreOutcome>("/facts/restoring", {
      method: "POST",
      body: { factIds },
    }),

  previewDeletion: (factIds: string[]) =>
    sendRequest<Fact[]>("/facts/deletion-preview", {
      method: "POST",
      body: { factIds },
    }),

  remove: (factIds: string[]) =>
    sendRequest<unknown>("/facts/deletion", {
      method: "POST",
      body: { factIds },
    }),
};
