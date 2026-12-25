import { fetchAnswer } from "@/browser/send-request";

export const summariesRequests = {
  /** The same text that assistants get, without ids. */
  read: async (projectId: string): Promise<string> => {
    const answer = await fetchAnswer(
      `/summaries/${projectId}`,
    );
    return answer.text();
  },
};
