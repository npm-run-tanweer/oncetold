import {
  sendChange,
  sendRequest,
} from "@/browser/send-request";
import type {
  Connection,
  NewSessionKey,
  SpaceAccess,
} from "@/modules/connections/types/connections.types";

export const connectionsRequests = {
  list: () => sendRequest<Connection[]>("/connections"),

  rename: (connectionId: string, label: string) =>
    sendChange(`/connections/${connectionId}/label`, {
      method: "PUT",
      body: { label },
    }),

  changeAccess: (
    connectionId: string,
    spaces: SpaceAccess[],
  ) =>
    sendChange(`/connections/${connectionId}/spaces`, {
      method: "PUT",
      body: { spaces },
    }),

  disconnect: (connectionId: string) =>
    sendChange(`/connections/${connectionId}`, {
      method: "DELETE",
    }),

  createSessionKey: (label: string, spaceIds: string[]) =>
    sendRequest<NewSessionKey>(
      "/connections/session-keys",
      { method: "POST", body: { label, spaceIds } },
    ),
};
