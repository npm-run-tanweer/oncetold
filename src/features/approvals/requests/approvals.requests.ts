import { sendRequest } from "@/browser/send-request";
import type { ApprovalRequest } from "@/modules/approvals/types/approvals.types";
import type { SpaceAccess } from "@/modules/connections/types/connections.types";

interface ReturnAnswer {
  /** Takes the person back to the assistant. */
  returnAddress: string;
}

/** The signed request is the query of the page's address. */
export const approvalsRequests = {
  describe: (signedRequest: string) =>
    sendRequest<ApprovalRequest>("/approvals/description", {
      method: "POST",
      body: { signedRequest },
    }),

  approve: (approval: {
    signedRequest: string;
    spaces: SpaceAccess[];
    connectionId: string | null;
  }) =>
    sendRequest<ReturnAnswer>("/approvals", {
      method: "POST",
      body: approval,
    }),

  refuse: (signedRequest: string) =>
    sendRequest<ReturnAnswer>("/approvals/refusal", {
      method: "POST",
      body: { signedRequest },
    }),
};
