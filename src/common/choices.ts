/** One of several things a request could have meant. */
export interface Choice {
  id: string;
  name: string;
  /** The space of a project. Empty for a space. */
  spaceName: string | null;
  description: string;
  isArchived?: boolean;
}

/** The answer when a request isn't clear enough to act on. */
export interface NeedsChoice {
  status: "needs_choice";
  question: string;
  choices: Choice[];
}
