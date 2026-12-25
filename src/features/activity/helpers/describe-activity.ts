import { countNouns } from "@/common/text/count-nouns";
import type { ActivityEntry } from "@/modules/activity/types/activity.types";

/** A sentence with room for a link to the project. */
interface ActivitySentence {
  beforePlace: string;
  /** False when no project or space belongs in it. */
  hasPlace: boolean;
  afterPlace?: string;
}

const CHOICE_QUESTION: ActivitySentence = {
  beforePlace: "asked which project or space you meant",
  hasPlace: false,
};

/** "saved 3 facts in" [Court App] */
export function describeActivity({
  action,
  outcome,
  itemCount,
  projectId,
}: ActivityEntry): ActivitySentence {
  if (outcome === "needs_choice") return CHOICE_QUESTION;

  const isRefused = outcome === "refused";
  const facts = countNouns(itemCount, "fact");
  switch (action) {
    case "read": {
      return projectId
        ? { beforePlace: "read", hasPlace: true }
        : {
            beforePlace: "looked at your list of projects",
            hasPlace: false,
          };
    }
    case "searched": {
      return {
        beforePlace: "searched",
        hasPlace: true,
        afterPlace: `and found ${facts}`,
      };
    }
    case "saved": {
      if (isRefused) {
        return {
          beforePlace: "tried to save something in",
          hasPlace: true,
          afterPlace: "and was refused",
        };
      }
      return itemCount === 0
        ? {
            beforePlace: "repeated what was already in",
            hasPlace: true,
          }
        : {
            beforePlace: projectId
              ? `saved ${facts} in`
              : `saved ${facts} about you in`,
            hasPlace: true,
          };
    }
    case "finished": {
      return isRefused
        ? {
            beforePlace:
              "tried to finish facts, but nothing changed",
            hasPlace: false,
          }
        : {
            beforePlace: `moved ${facts} to the history of`,
            hasPlace: true,
          };
    }
    case "created_project": {
      return isRefused
        ? {
            beforePlace:
              "tried to add a project and was refused",
            hasPlace: false,
          }
        : {
            beforePlace: "added",
            hasPlace: true,
            ...(itemCount > 0 && {
              afterPlace: `with ${facts}`,
            }),
          };
    }
  }
}
