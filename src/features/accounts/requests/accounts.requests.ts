import {
  fetchAnswer,
  sendChange,
} from "@/browser/send-request";

export type ExportFormat = "json" | "markdown";

export const accountsRequests = {
  setTimeZone: (timeZone: string) =>
    sendChange("/account", {
      method: "PATCH",
      body: { timeZone },
    }),

  download: async (format: ExportFormat): Promise<Blob> => {
    const answer = await fetchAnswer(
      `/account/export?format=${format}`,
    );
    return answer.blob();
  },

  remove: () =>
    sendChange("/account", { method: "DELETE" }),
};
