import { product } from "@/configuration/product";

/** What every assistant reads about the server itself. */
export const SERVER_INSTRUCTIONS = `${product.name} holds short facts that a person shares between their AI assistants: projects, status, decisions, open items and preferences. Use get_context when the person mentions one of their projects or something from an earlier chat. Use save_facts when they state or agree to something other assistants should know later. Never save chat transcripts, passwords, keys, payment details, ID numbers or health details.`;

interface ToolText {
  title: string;
  description: string;
}

/**
 * The tools' names and descriptions decide when assistants
 * call them. Run the test chats again after any change.
 */
export const TOOL_TEXTS = {
  get_context: {
    title: "Get project context",
    description:
      "Use this when the person mentions one of their projects, or when an answer depends on something they decided, planned or said they prefer in an earlier chat, including chats with other assistants. Returns the project's current facts and the person's preferences. Call it without a project to list the projects. Do not use it for general knowledge questions.",
  },
  search_facts: {
    title: "Search saved facts",
    description:
      "Use this when the project context does not hold the answer, or when the person asks about something they said before without naming a project. Give several different wordings, because the search matches words and not meaning. Leave out `queries` to read every current fact in a project.",
  },
  save_facts: {
    title: "Save facts",
    description:
      "Use this when the person states or agrees to something that other assistants should know later: what a project is, where it stands, a decision and its reason, something still open, or a lasting preference. Save only what the person said or agreed to. Write each fact as one statement that makes sense on its own, with full names and dates. Set `about_person` on facts about the person and not the project. When a fact changes one that was already saved, put the old fact's id in `replaces`. Do not save chat transcripts, small talk, passwords, keys, payment details, ID numbers or health details.",
  },
  close_facts: {
    title: "Mark facts as finished",
    description:
      "Use this when a saved fact is done or no longer true and nothing takes its place, for example when an open item is finished. The fact moves to history and can be restored on the website. To change a fact, use `save_facts` with `replaces`.",
  },
  create_project: {
    title: "Create a project",
    description:
      "Use this when the person starts or names a project that is not in the list from `get_context`, and they agree to add it. Put the first facts in the same call.",
  },
} as const satisfies Record<string, ToolText>;

export type ToolName = keyof typeof TOOL_TEXTS;

/** Comes before the reason when a call is refused. */
export const REFUSAL_STARTS: Record<ToolName, string> = {
  get_context: "",
  search_facts: "",
  save_facts: "Nothing was saved. ",
  close_facts: "Nothing was changed. ",
  create_project: "Nothing was saved. ",
};

export const SERVICE_UNAVAILABLE = `${product.name} isn't available right now. Nothing was saved.`;
