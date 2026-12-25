import { addQuery } from "@/browser/add-query";
import {
  sendChange,
  sendRequest,
} from "@/browser/send-request";
import type {
  LookAlikePair,
  LookAlikeSettlement,
} from "@/modules/facts/types/look-alikes.types";

export const lookAlikesRequests = {
  list: (projectId?: string) =>
    sendRequest<LookAlikePair[]>(
      addQuery("/look-alikes", { projectId }),
    ),

  settle: (settlement: LookAlikeSettlement) =>
    sendChange("/look-alikes/settlement", {
      method: "POST",
      body: settlement,
    }),
};
