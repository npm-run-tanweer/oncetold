import {
  sendChange,
  sendRequest,
} from "@/browser/send-request";
import type { Space } from "@/modules/spaces/types/spaces.types";

export const spacesRequests = {
  list: () => sendRequest<Space[]>("/spaces"),

  create: (name: string) =>
    sendRequest<Space>("/spaces", {
      method: "POST",
      body: { name },
    }),

  rename: (spaceId: string, name: string) =>
    sendChange(`/spaces/${spaceId}`, {
      method: "PATCH",
      body: { name },
    }),

  remove: (spaceId: string) =>
    sendChange(`/spaces/${spaceId}`, { method: "DELETE" }),
};
