/** 1 fact, 12 facts, 1,204 facts. */
export function countNouns(
  count: number,
  singular: string,
  plural = `${singular}s`,
): string {
  return `${count.toLocaleString("en")} ${count === 1 ? singular : plural}`;
}
