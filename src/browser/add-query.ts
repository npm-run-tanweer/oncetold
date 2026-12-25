/** Adds the values that are set to an address. */
export function addQuery(
  path: string,
  values: Record<
    string,
    string | number | null | undefined
  >,
): string {
  const query = new URLSearchParams();
  for (const [name, value] of Object.entries(values)) {
    if (value || value === 0) {
      query.set(name, String(value));
    }
  }
  return query.size > 0
    ? `${path}?${query.toString()}`
    : path;
}
