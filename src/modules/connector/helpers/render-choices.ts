import type { Choice, NeedsChoice } from "@/common/choices";

/** The list from which the person picks. */
export function renderChoices(choices: Choice[]): string {
  return choices
    .map((choice) => {
      const { id, name, spaceName, description } = choice;
      const place = spaceName
        ? `, in space ${spaceName}`
        : "";
      const state = choice.isArchived ? ", archived" : "";
      return `- ${id} ${name}${place}${state}${description ? `. ${description}` : ""}`;
    })
    .join("\n");
}

export function renderNeedsChoice(
  { question, choices }: NeedsChoice,
  { isSaving }: { isSaving: boolean },
): string {
  const lines = [
    isSaving ? `Nothing was saved. ${question}` : question,
  ];
  if (choices.length > 0) {
    lines.push(
      "If you aren't sure, ask the person. Then call again with the id:",
      renderChoices(choices),
    );
  }
  if (isSaving) {
    lines.push(
      "If it is a new project and the person agrees, call create_project.",
    );
  }
  return lines.join("\n");
}
