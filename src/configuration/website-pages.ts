/** The addresses of our own pages. */
export const websitePages = {
  landing: "/",
  signIn: "/sign-in",
  /** Where an assistant's request for access is decided. */
  approval: "/approve",
  /** Where a failed connection attempt is explained. */
  connectionProblem: "/connection-problem",
  home: "/home",
  aboutYou: "/about-you",
  search: "/search",
  connections: "/connections",
  import: "/import",
  activity: "/activity",
  settings: "/settings",
  project: (projectId: string) => `/projects/${projectId}`,
  /** The same guide, for people without an account. */
  publicGuide: (assistantKey: string) =>
    `/assistants/${assistantKey}`,
  connectionGuide: (assistantKey: string) =>
    `/connections/${assistantKey}`,
} as const;
