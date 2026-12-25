/** One nickname on each line, so it can have a comma. */
export function readNicknames(text: string): string[] {
  return text
    .split("\n")
    .map((nickname) => nickname.trim())
    .filter(Boolean);
}
